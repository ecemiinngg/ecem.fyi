import { toCookieRecord } from "./cookies";
import { inspectContainers } from "./gtm-container";
import { classifyHit, redactPii } from "./parse";
import { AuditInputError, resolvePublicUrl } from "./ssrf";
import type {
  ConsentDefault,
  ConsentObservation,
  CookieRecord,
  FirstPartyShape,
  HitRecord,
  HtmlSignals,
  ScanFacts,
} from "./types";

const UNKNOWN_SHAPE: FirstPartyShape = {
  kind: "unknown",
  host: null,
  cnameTarget: null,
  note: "No Google tag host or collect endpoint was identified.",
};

const MAX_RESOURCES = 200;
const MAX_COOKIES = 80;

type BrowserPhase = {
  capturedAt: string;
  url: string;
  title: string;
  resources: string[];
  cookieNames: string[];
  gtmIds: string[];
  pixelIds: string[];
  cmp: string | null;
  consentState: string | null;
  consentDefault: ConsentDefault | null;
  bannerVisible: boolean;
};

export type BrowserScanPayload = {
  tool: "tracking-audit-browser";
  version: 1;
  pageUrl: string;
  before: BrowserPhase;
  after: BrowserPhase | null;
};

function asString(value: unknown, max: number): string {
  return typeof value === "string" ? redactPii(value).slice(0, max) : "";
}

function asStringList(value: unknown, maxItems: number, maxLen: number): string[] {
  if (!Array.isArray(value)) return [];
  return value
    .filter((item) => typeof item === "string")
    .map((item) => redactPii(item).slice(0, maxLen))
    .slice(0, maxItems);
}

function readConsent(value: unknown): ConsentDefault | null {
  if (!value || typeof value !== "object") return null;
  const record = value as Record<string, unknown>;
  const pick = (key: string) => {
    const item = record[key];
    return item === "granted" || item === "denied" ? item : undefined;
  };
  const consent: ConsentDefault = {
    ad_storage: pick("ad_storage"),
    analytics_storage: pick("analytics_storage"),
    ad_user_data: pick("ad_user_data"),
    ad_personalization: pick("ad_personalization"),
    beforeGtm: record.command !== "update",
  };
  if (!consent.ad_storage && !consent.analytics_storage && !consent.ad_user_data && !consent.ad_personalization) {
    return null;
  }
  return consent;
}

function readPhase(value: unknown): BrowserPhase {
  if (!value || typeof value !== "object") {
    throw new AuditInputError("The browser scan JSON is missing a snapshot.");
  }
  const record = value as Record<string, unknown>;
  if ("cookieValues" in record || "cookies" in record || "cookie" in record) {
    throw new AuditInputError("Send cookie names only. Cookie values are not accepted.");
  }
  if (Array.isArray(record.cookieNames) && record.cookieNames.some((name) => typeof name === "string" && name.includes("="))) {
    throw new AuditInputError("Send cookie names only. Cookie values are not accepted.");
  }
  return {
    capturedAt: asString(record.capturedAt, 40),
    url: asString(record.url, 500),
    title: asString(record.title, 180),
    resources: asStringList(record.resources, MAX_RESOURCES, 500),
    cookieNames: asStringList(record.cookieNames, MAX_COOKIES, 80).filter((name) => !name.includes("=")),
    gtmIds: asStringList(record.gtmIds, 5, 20).filter((id) => /^GTM-[A-Z0-9]+$/.test(id)),
    pixelIds: asStringList(record.pixelIds, 8, 20).filter((id) => /^\d{5,20}$/.test(id)),
    cmp: asString(record.cmp, 40) || null,
    consentState: asString(record.consentState, 120) || null,
    consentDefault: readConsent(record.consentDefault),
    bannerVisible: record.bannerVisible === true,
  };
}

export function parseBrowserScan(value: unknown): BrowserScanPayload {
  if (!value || typeof value !== "object") {
    throw new AuditInputError("Paste the JSON from Scan in your own browser.");
  }
  const record = value as Record<string, unknown>;
  if (record.tool !== "tracking-audit-browser" || record.version !== 1) {
    throw new AuditInputError("That JSON is not a Tracking Audit browser scan.");
  }
  const pageUrl = asString(record.pageUrl, 500);
  if (!pageUrl) throw new AuditInputError("The browser scan JSON is missing the page URL.");
  return {
    tool: "tracking-audit-browser",
    version: 1,
    pageUrl,
    before: readPhase(record.before),
    after: record.after ? readPhase(record.after) : null,
  };
}

function hitsFrom(resources: string[]): HitRecord[] {
  const hits: HitRecord[] = [];
  for (const resource of resources) {
    const hit = classifyHit(resource);
    if (hit) hits.push(hit);
  }
  return hits;
}

function cookiesFrom(names: string[], hostname: string): CookieRecord[] {
  return names
    .map((name) =>
      toCookieRecord(
        {
          name,
          value: "",
          domain: hostname,
          path: "/",
          httpOnly: false,
          secure: true,
          sameSite: null,
          expires: null,
          source: "document.cookie",
        },
        UNKNOWN_SHAPE,
      ),
    )
    .filter((cookie) => cookie !== null);
}

function htmlFrom(phase: BrowserPhase, hits: HitRecord[]): HtmlSignals {
  const ga4Ids = [
    ...new Set(hits.filter((hit) => hit.vendor === "ga4" && hit.measurementId?.startsWith("G-")).map((hit) => hit.measurementId ?? "")),
  ];
  const adsIds = [
    ...new Set(hits.filter((hit) => hit.vendor === "google-ads" && hit.measurementId?.startsWith("AW-")).map((hit) => hit.measurementId ?? "")),
  ];
  return {
    gtmIds: phase.gtmIds,
    ga4Ids,
    adsIds,
    pixelInitIds: phase.pixelIds,
    pixelInitCounts: Object.fromEntries(phase.pixelIds.map((id) => [id, 1])),
    gtagConfigIds: [],
    gtagConfigCounts: {},
    hardcodedGtag: hits.some((hit) => hit.vendor === "gtag") && phase.gtmIds.length === 0,
    gtmLoader: phase.gtmIds.length > 0 || hits.some((hit) => hit.vendor === "gtm"),
    gtmScriptHosts: hits.filter((hit) => hit.vendor === "gtm").map((hit) => hit.host),
    gtagScriptHosts: hits.filter((hit) => hit.vendor === "gtag").map((hit) => hit.host),
    consentDefault: phase.consentDefault,
    cmp: phase.cmp,
    piiInPageUrl: [],
    mentionsEnhancedConversions: false,
  };
}

export async function factsFromBrowserScan(payload: BrowserScanPayload): Promise<ScanFacts> {
  const started = Date.now();
  const pageUrl = await resolvePublicUrl(payload.pageUrl);
  const beforeHits = hitsFrom(payload.before.resources);
  const afterHits = payload.after ? hitsFrom(payload.after.resources) : [];
  const hostname = pageUrl.hostname;
  const beforeCookies = cookiesFrom(payload.before.cookieNames, hostname);
  const afterCookies = payload.after ? cookiesFrom(payload.after.cookieNames, hostname) : beforeCookies;
  const latest = payload.after ?? payload.before;
  const html = htmlFrom(latest, [...beforeHits, ...afterHits]);
  const containers = await inspectContainers(html.gtmIds);
  const bannerFound = Boolean(payload.before.cmp || payload.before.bannerVisible || payload.after?.cmp);
  const acceptClicked = Boolean(payload.after);
  const consent: ConsentObservation = {
    bannerFound,
    cmp: payload.before.cmp ?? payload.after?.cmp ?? null,
    acceptClicked,
    acceptLabel: acceptClicked ? "Accepted in your browser" : null,
    note: acceptClicked
      ? "This report was built from two snapshots in your own browser, before and after consent."
      : bannerFound
        ? "A consent banner was visible in your browser. Accept it, run the snippet again, and paste the new JSON to record the after-consent view."
        : "This report was built from one snapshot in your own browser.",
    before: { hits: beforeHits, cookies: beforeCookies },
    after: payload.after ? { hits: afterHits, cookies: afterCookies } : null,
  };

  return {
    mode: "browser",
    requestedUrl: pageUrl.toString(),
    finalUrl: latest.url || pageUrl.toString(),
    hostname,
    title: latest.title || null,
    httpStatus: null,
    gclidTested: false,
    gclidSurvived: false,
    html,
    containers,
    cookies: acceptClicked ? afterCookies : beforeCookies,
    hits: acceptClicked ? afterHits : beforeHits,
    firstParty: UNKNOWN_SHAPE,
    observedConsentDenied: payload.before.consentDefault
      ? payload.before.consentDefault.ad_storage === "denied" && payload.before.consentDefault.analytics_storage === "denied"
      : null,
    consent,
    notes: [
      "This report was scored from a snapshot collected in your own browser.",
      "Cookie values, request bodies, and personal data were not included.",
      payload.before.consentState ? `Consent state before: ${payload.before.consentState}.` : "No consent state was readable before the choice.",
      payload.after?.consentState ? `Consent state after: ${payload.after.consentState}.` : "",
    ].filter(Boolean),
    degradedReason: null,
    pageBlocked: false,
    visitorScan: true,
    durationMs: Date.now() - started,
  };
}
