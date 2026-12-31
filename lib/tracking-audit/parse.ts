import { hostOf, unique } from "./hosts";
import type {
  ConsentDefault,
  GtmContainerInsight,
  HitRecord,
  HitVendor,
  HtmlSignals,
} from "./types";

const EMAIL_RE = /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/g;
const E164_RE = /\+\d{8,15}\b/g;
const PHONE_PARAM_RE = /^(phone|tel|mobile|phone_number|phonenumber|msisdn)$/i;
const EMAIL_PARAM_RE = /^(email|e-mail|em|mail|user_email|customer_email)$/i;

const CMP_SIGNATURES: { name: string; pattern: RegExp }[] = [
  { name: "OneTrust", pattern: /cdn\.cookielaw\.org|optanon|onetrust/i },
  { name: "Cookiebot", pattern: /consent\.cookiebot\.com|cookiebot/i },
  { name: "CookieYes", pattern: /cookieyes\.com|cookieyes/i },
  { name: "Osano", pattern: /osano\.com|osano/i },
  { name: "Termly", pattern: /termly\.io|termly/i },
  { name: "Didomi", pattern: /didomi|sdk\.privacy-center\.org/i },
  { name: "Usercentrics", pattern: /usercentrics/i },
  { name: "Quantcast Choice", pattern: /quantcast\.mgr\.consensu\.org|quantcast choice/i },
  { name: "TrustArc", pattern: /trustarc\.com|truste\.com/i },
  { name: "iubenda", pattern: /iubenda/i },
  { name: "Axeptio", pattern: /axept\.io|axeptio/i },
  { name: "CookieScript", pattern: /cookie-script\.com/i },
  { name: "Complianz", pattern: /complianz/i },
  { name: "Google Funding Choices", pattern: /fundingchoicesmessages\.google\.com|googlefc|fc-consent-root/i },
  { name: "Shopify customer privacy", pattern: /Shopify\.customerPrivacy|privacy-banner|consent-tracking-api/i },
  { name: "Efilli", pattern: /efilli|efilli-layout/i },
  { name: "CookieSeal", pattern: /cookieseal|cookie-seal|assets\.cookieseal\.com/i },
];

export function redactPii(value: string): string {
  return value
    .replace(EMAIL_RE, (email) => {
      const [local, domain] = email.split("@");
      return `${local.slice(0, 1)}***@${domain}`;
    })
    .replace(E164_RE, (phone) => `${phone.slice(0, 3)}***${phone.slice(-2)}`);
}

export function findPii(value: string): string[] {
  const kinds: string[] = [];
  if (EMAIL_RE.test(value)) kinds.push("email");
  EMAIL_RE.lastIndex = 0;
  if (E164_RE.test(value)) kinds.push("phone");
  E164_RE.lastIndex = 0;
  return kinds;
}

function decode(value: string): string {
  try {
    return decodeURIComponent(value.replace(/\+/g, " "));
  } catch {
    return value;
  }
}

export function piiInUrl(rawUrl: string): string[] {
  const kinds = new Set(findPii(rawUrl));
  try {
    const url = new URL(rawUrl);
    for (const [key, value] of url.searchParams.entries()) {
      const decoded = decode(value);
      if (EMAIL_PARAM_RE.test(key) && decoded.includes("@")) kinds.add("email");
      if (PHONE_PARAM_RE.test(key) && /\d{7,}/.test(decoded)) kinds.add("phone");
      for (const kind of findPii(decoded)) kinds.add(kind);
    }
  } catch {
    // The caller already validated the page URL. Hit URLs that fail to parse are ignored.
  }
  return [...kinds];
}

function matchAll(source: string, pattern: RegExp): string[] {
  return [...source.matchAll(pattern)].map((match) => match[1] ?? match[0]);
}

function countBy(values: string[]): Record<string, number> {
  const counts: Record<string, number> = {};
  for (const value of values) counts[value] = (counts[value] ?? 0) + 1;
  return counts;
}

function scriptSources(html: string): string[] {
  const sources = matchAll(
    html,
    /<(?:script|img|iframe)[^>]+(?:src|href)=["']([^"']+)["']/gi,
  );
  return sources;
}

function consentValue(block: string, key: string): string | undefined {
  const match = block.match(
    new RegExp(`['"]?${key}['"]?\\s*:\\s*['"]?(granted|denied)['"]?`, "i"),
  );
  return match?.[1]?.toLowerCase();
}

export function parseConsentDefault(source: string): ConsentDefault | null {
  const match = source.match(
    /gtag\(\s*['"]consent['"]\s*,\s*['"]default['"]\s*,\s*(\{[\s\S]{0,800}?\})/i,
  );
  if (!match) return null;
  const block = match[1];
  const gtmIndex = source.search(
    /googletagmanager\.com\/gtm\.js|\/gtm\.js\?id=GTM-/i,
  );
  return {
    ad_storage: consentValue(block, "ad_storage"),
    analytics_storage: consentValue(block, "analytics_storage"),
    ad_user_data: consentValue(block, "ad_user_data"),
    ad_personalization: consentValue(block, "ad_personalization"),
    beforeGtm: gtmIndex === -1 || (match.index ?? 0) < gtmIndex,
  };
}

export function detectCmp(html: string): string | null {
  for (const signature of CMP_SIGNATURES) {
    if (signature.pattern.test(html)) return signature.name;
  }
  return null;
}

export function extractHtmlSignals(html: string, pageUrl: string): HtmlSignals {
  const sources = scriptSources(html);
  const gtmIds = unique([
    ...matchAll(html, /\b(GTM-[A-Z0-9]+)\b/g),
    ...sources.flatMap((src) => matchAll(src, /\b(GTM-[A-Z0-9]+)\b/g)),
  ]);
  const ga4Ids = unique(matchAll(html, /\b(G-[A-Z0-9]{6,12})\b/g)).filter(isGa4Id);
  const adsIds = unique(matchAll(html, /\b(AW-\d{8,12})\b/g));
  const pixelInitIds = matchAll(
    html,
    /fbq\(\s*['"]init['"]\s*,\s*['"](\d{5,20})['"]/gi,
  );
  const gtagConfigIds = matchAll(
    html,
    /gtag\(\s*['"]config['"]\s*,\s*['"]([^'"]+)['"]/gi,
  );

  const gtmScriptHosts = unique(
    sources
      .filter((src) => /gtm\.js/i.test(src) || /\/gtm\.js/i.test(src))
      .map((src) => hostOf(src, pageUrl) ?? "")
      .filter(Boolean),
  );
  const gtagScriptHosts = unique(
    sources
      .filter((src) => /gtag\/js/i.test(src))
      .map((src) => hostOf(src, pageUrl) ?? "")
      .filter(Boolean),
  );

  const hardcodedGtag =
    gtagScriptHosts.length > 0 ||
    /gtag\(\s*['"]config['"]/i.test(html) ||
    /googletagmanager\.com\/gtag\/js/i.test(html);
  const gtmLoader =
    gtmIds.length > 0 ||
    gtmScriptHosts.length > 0 ||
    /googletagmanager\.com\/gtm\.js/i.test(html);

  return {
    gtmIds,
    ga4Ids,
    adsIds,
    pixelInitIds: unique(pixelInitIds),
    pixelInitCounts: countBy(pixelInitIds),
    gtagConfigIds: unique(gtagConfigIds),
    gtagConfigCounts: countBy(gtagConfigIds),
    hardcodedGtag,
    gtmLoader,
    gtmScriptHosts,
    gtagScriptHosts,
    consentDefault: parseConsentDefault(html),
    cmp: detectCmp(html),
    piiInPageUrl: piiInUrl(pageUrl),
    mentionsEnhancedConversions:
      /enhanced_conversions|allow_enhanced_conversions|sha256_email_address/i.test(html),
  };
}

export function parseGtmContainer(id: string, source: string): GtmContainerInsight {
  const transportUrls = unique([
    ...matchAll(source, /transport_url["'\s:=]+["'](https?:[^"']+)["']/gi),
    ...matchAll(source, /server_container_url["'\s:=]+["'](https?:[^"']+)["']/gi),
    ...matchAll(source, /firstPartyUrl["'\s:=]+["'](https?:[^"']+)["']/gi),
  ]);

  return {
    id,
    fetched: true,
    ga4Ids: unique(matchAll(source, /\b(G-[A-Z0-9]{6,12})\b/g)).filter(isGa4Id),
    adsIds: unique(matchAll(source, /\b(AW-\d{8,12})\b/g)),
    pixelIds: unique(
      matchAll(source, /fbq\(\s*['"]init['"]\s*,\s*['"](\d{5,20})['"]/gi),
    ),
    transportUrls,
    mentionsConsent: /consent/i.test(source) && /ad_storage|analytics_storage/i.test(source),
    mentionsConversionLinker:
      /conversion[_-]?linker|_gcl_aw|google_conversion_linker/i.test(source),
    mentionsEnhancedConversions:
      /enhanced_conversions|allow_enhanced_conversions|sha256_email_address/i.test(source),
  };
}

export function emptyContainer(id: string): GtmContainerInsight {
  return {
    id,
    fetched: false,
    ga4Ids: [],
    adsIds: [],
    pixelIds: [],
    transportUrls: [],
    mentionsConsent: false,
    mentionsConversionLinker: false,
    mentionsEnhancedConversions: false,
  };
}

function isGa4Id(id: string): boolean {
  return /^G-[A-Z0-9]{6,12}$/.test(id) && !/X{4,}/.test(id);
}

function vendorFor(url: URL): HitVendor {
  const host = url.hostname.toLowerCase();
  const path = url.pathname.toLowerCase();
  const tid = url.searchParams.get("tid") ?? "";

  if (path.includes("/g/collect") || path.includes("/j/collect")) {
    return "ga4";
  }
  if (
    (host === "www.google-analytics.com" ||
      host.endsWith(".google-analytics.com") ||
      host === "analytics.google.com") &&
    path.includes("/collect")
  ) {
    return "ga4";
  }
  if (path.includes("/ccm/collect") || path.includes("/ccm/s/collect")) {
    if (tid.startsWith("G-")) return "ga4";
    if (tid.startsWith("AW-") || host.includes("doubleclick.net")) return "google-ads";
    return "other";
  }
  if (host.includes("facebook.com") && (path === "/tr" || path.startsWith("/tr/") || path.startsWith("/tr"))) {
    return "meta";
  }
  if (
    host.includes("googleadservices.com") ||
    host.includes("googleads.g.doubleclick.net") ||
    path.includes("/pagead/conversion") ||
    path.includes("/pagead/viewthroughconversion") ||
    (url.searchParams.has("label") && tid.startsWith("AW-"))
  ) {
    return "google-ads";
  }
  if (path.includes("/gtm.js") || url.searchParams.get("id")?.startsWith("GTM-")) {
    return "gtm";
  }
  if (path.includes("/gtag/js") || url.searchParams.get("id")?.startsWith("G-") || url.searchParams.get("id")?.startsWith("AW-")) {
    return "gtag";
  }
  return "other";
}

function paramsOf(url: URL): URLSearchParams {
  const params = new URLSearchParams(url.search);
  if (url.hash.includes("=")) {
    const hash = url.hash.replace(/^#/, "");
    for (const [key, value] of new URLSearchParams(hash)) params.set(key, value);
  }
  return params;
}

export function classifyHit(rawUrl: string, postData?: string | null): HitRecord | null {
  if (postData && !rawUrl.includes("?")) {
    return classifyHit(`${rawUrl}?${postData}`);
  }
  if (postData && rawUrl.includes("?")) {
    const merged = classifyHit(`${rawUrl}&${postData}`);
    if (merged) return merged;
  }
  let url: URL;
  try {
    url = new URL(rawUrl);
  } catch {
    return null;
  }
  const vendor = vendorFor(url);
  if (vendor === "other") return null;

  const params = paramsOf(url);
  const metaPixelId = params.get("id");
  const measurementId =
    vendor === "meta"
      ? metaPixelId && /^\d{5,20}$/.test(metaPixelId)
        ? metaPixelId
        : null
      : params.get("tid") ||
        params.get("id") ||
        params.get("aw") ||
        url.pathname.match(/AW-\d+/)?.[0] ||
        null;
  const eventName =
    params.get("en") ||
    params.get("ev") ||
    (vendor === "meta" ? params.get("ev") : null);
  const piiKinds = piiInUrl(rawUrl);
  const hasEnhancedSignal = ["em", "ph", "sha256_email_address", "user_data"].some(
    (key) => params.has(key),
  ) || /enhanced_conversion/i.test(rawUrl);

  return {
    host: url.hostname.toLowerCase(),
    path: url.pathname,
    vendor,
    eventName,
    measurementId,
    gcs: params.get("gcs"),
    gcd: params.get("gcd"),
    eventId: params.get("eid") || params.get("event_id") || params.get("eventID"),
    hasEnhancedSignal,
    piiKinds,
    redactedUrl: redactPii(`${url.origin}${url.pathname}`),
  };
}

export function cookieFamily(name: string): string | null {
  if (name === "_ga" || name.startsWith("_ga_")) return "_ga";
  if (name === "_gid" || name.startsWith("_gat")) return name.startsWith("_gat") ? "_gat" : "_gid";
  if (name.startsWith("_gcl_")) return name;
  if (name === "FPID" || name === "FPLC" || name === "FPAU") return name;
  if (name === "_fbp" || name === "_fbc") return name;
  return null;
}

export function isMeasurementCookie(name: string): boolean {
  return cookieFamily(name) !== null;
}
