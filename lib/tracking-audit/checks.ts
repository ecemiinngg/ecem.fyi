import { isGoogleTagHost, sameSite, unique } from "./hosts";
import type {
  AuditCheck,
  AuditReport,
  CheckStatus,
  Evidence,
  ScanFacts,
} from "./types";
import { BLIND_SPOTS } from "./types";

function check(
  partial: Omit<AuditCheck, "fix"> & { fix?: string },
): AuditCheck {
  return {
    fix: partial.fix ?? "No change needed from this scan.",
    ...partial,
  };
}

function allIds(facts: ScanFacts) {
  const ga4Ids = unique([
    ...facts.html.ga4Ids,
    ...facts.containers.flatMap((container) => container.ga4Ids),
    ...facts.hits
      .filter((hit) => hit.vendor === "ga4" && hit.measurementId?.startsWith("G-"))
      .map((hit) => hit.measurementId ?? ""),
  ]);
  const adsIds = unique([
    ...facts.html.adsIds,
    ...facts.containers.flatMap((container) => container.adsIds),
    ...facts.hits
      .filter((hit) => hit.vendor === "google-ads")
      .map((hit) => hit.measurementId ?? "")
      .filter((id) => id.startsWith("AW-")),
  ]);
  const pixelIds = unique([
    ...facts.html.pixelInitIds,
    ...facts.containers.flatMap((container) => container.pixelIds),
    ...facts.hits
      .filter((hit) => hit.vendor === "meta" && hit.measurementId)
      .map((hit) => hit.measurementId ?? ""),
  ]);
  return { ga4Ids, adsIds, pixelIds };
}

function evidenceFor(facts: ScanFacts, observed: boolean, inferred: boolean): Evidence {
  if (observed) return "observed";
  if (inferred) return "inferred";
  return facts.mode === "browser" ? "observed" : "not-detectable";
}

function statusRank(status: CheckStatus): number {
  if (status === "fail") return 3;
  if (status === "warn") return 2;
  if (status === "pass") return 1;
  return 0;
}

function worst(statuses: CheckStatus[]): CheckStatus {
  return statuses.reduce(
    (current, status) => (statusRank(status) > statusRank(current) ? status : current),
    "not-detectable" as CheckStatus,
  );
}

function list(values: string[], empty = "none seen"): string {
  return values.length ? values.join(", ") : empty;
}

function shortList(values: string[], empty = "none seen"): string {
  if (values.length === 0) return empty;
  if (values.length <= 3) return values.join(", ");
  return `${values.slice(0, 3).join(", ")} +${values.length - 3}`;
}

function consentSignalsComplete(defaults: ScanFacts["html"]["consentDefault"]): boolean {
  if (!defaults) return false;
  return Boolean(
    defaults.ad_storage &&
      defaults.analytics_storage &&
      defaults.ad_user_data &&
      defaults.ad_personalization,
  );
}

function defaultsDenied(defaults: ScanFacts["html"]["consentDefault"]): boolean {
  if (!defaults) return false;
  return [defaults.ad_storage, defaults.analytics_storage, defaults.ad_user_data, defaults.ad_personalization]
    .filter(Boolean)
    .every((value) => value === "denied");
}

function gcsMeaning(gcs: string): string {
  if (gcs === "G100") return "ad and analytics storage denied";
  if (gcs === "G110") return "ads denied, analytics granted";
  if (gcs === "G101") return "ads granted, analytics denied";
  if (gcs === "G111") return "ad and analytics storage granted";
  return gcs;
}

export function buildChecks(facts: ScanFacts): AuditCheck[] {
  const ids = allIds(facts);
  const browser = facts.mode === "browser";
  const ga4Hits = facts.hits.filter((hit) => hit.vendor === "ga4");
  const adsHits = facts.hits.filter((hit) => hit.vendor === "google-ads");
  const metaHits = facts.hits.filter((hit) => hit.vendor === "meta");
  const googleHits = facts.hits.filter(
    (hit) => hit.vendor === "ga4" || hit.vendor === "google-ads",
  );
  const loaderHosts = unique([
    ...facts.html.gtmScriptHosts,
    ...facts.html.gtagScriptHosts,
  ]);
  const firstPartyLoader = loaderHosts.some(
    (host) => sameSite(facts.hostname, host) && !isGoogleTagHost(host),
  );
  const thirdPartyLoader = loaderHosts.some((host) => isGoogleTagHost(host));
  const measurementCookies = facts.cookies;
  const jsCookies = measurementCookies.filter((cookie) => cookie.source === "document.cookie");
  const serverCookies = measurementCookies.filter(
    (cookie) => cookie.source === "set-cookie" && cookie.httpOnly,
  );
  const primaryIdCookie =
    measurementCookies.find((cookie) => cookie.name === "FPID") ??
    measurementCookies.find((cookie) => cookie.name === "_ga");

  const tagHost: AuditCheck = (() => {
    if (!facts.html.gtmLoader && !facts.html.hardcodedGtag && ids.ga4Ids.length === 0) {
      return check({
        id: "tag-host",
        group: "First-party",
        title: "GTM and gtag host",
        status: "warn",
        evidence: evidenceFor(facts, browser, true),
        detail: "No GTM container or gtag loader was found on this URL.",
        fix: "If this site should measure Google traffic, load the Google tag from GTM or gtag. Prefer a first-party host if you run server-side tagging.",
      });
    }
    if (firstPartyLoader) {
      return check({
        id: "tag-host",
        group: "First-party",
        title: "GTM and gtag host",
        status: "pass",
        evidence: evidenceFor(facts, browser || loaderHosts.length > 0, true),
        detail: `The Google tag loader was requested from a first-party host (${list(loaderHosts.filter((host) => sameSite(facts.hostname, host)))}).`,
      });
    }
    if (thirdPartyLoader || facts.html.gtmLoader || facts.html.hardcodedGtag) {
      return check({
        id: "tag-host",
        group: "First-party",
        title: "GTM and gtag host",
        status: "warn",
        evidence: evidenceFor(facts, browser || loaderHosts.length > 0, true),
        detail: `GTM or gtag loaded from a Google host (${list(loaderHosts, "googletagmanager.com")}). Ad blockers and Safari can drop that request.`,
        fix: "If you run server-side GTM, serve gtm.js or gtag from your own host and keep the Google host only as a fallback you have tested.",
      });
    }
    return check({
      id: "tag-host",
      group: "First-party",
      title: "GTM and gtag host",
      status: "not-detectable",
      evidence: "not-detectable",
      detail: "The loader host could not be read from this response.",
      fix: "Open the page source and confirm whether gtm.js or gtag/js is requested from googletagmanager.com or from your own host.",
    });
  })();

  const ga4Endpoint: AuditCheck = (() => {
    if (browser && ga4Hits.length > 0) {
      const firstPartyHits = ga4Hits.filter(
        (hit) => sameSite(facts.hostname, hit.host) && !isGoogleTagHost(hit.host),
      );
      const thirdPartyHits = ga4Hits.filter((hit) => isGoogleTagHost(hit.host));
      if (firstPartyHits.length > 0 && thirdPartyHits.length === 0) {
        return check({
          id: "ga4-endpoint",
          group: "First-party",
          title: "GA4 hit endpoint",
          status: "pass",
          evidence: "observed",
          detail: `GA4 hits went to a first-party host (${list(unique(firstPartyHits.map((hit) => hit.host)))}).`,
        });
      }
      if (firstPartyHits.length > 0 && thirdPartyHits.length > 0) {
        return check({
          id: "ga4-endpoint",
          group: "First-party",
          title: "GA4 hit endpoint",
          status: "warn",
          evidence: "observed",
          detail: "GA4 hits went to both a first-party host and a Google host. One of those paths is usually a leftover.",
          fix: "Pick one collect endpoint. After server-side tagging is live, GA4 hits should go to the first-party host only.",
        });
      }
      return check({
        id: "ga4-endpoint",
        group: "First-party",
        title: "GA4 hit endpoint",
        status: "warn",
        evidence: "observed",
        detail: `GA4 hits went to a Google host (${list(unique(thirdPartyHits.map((hit) => hit.host)))}).`,
        fix: "Client-side GA4 to google-analytics.com is common. Move collect to a first-party endpoint if you need the hit to survive blockers and a short cookie life.",
      });
    }
    const transport = unique(facts.containers.flatMap((container) => container.transportUrls));
    if (transport.length > 0) {
      return check({
        id: "ga4-endpoint",
        group: "First-party",
        title: "GA4 hit endpoint",
        status: "pass",
        evidence: "inferred",
        detail: `The published GTM container names a first-party transport URL (${list(transport)}). Live hits were not observed in this scan.`,
      });
    }
    if (ids.ga4Ids.length > 0) {
      return check({
        id: "ga4-endpoint",
        group: "First-party",
        title: "GA4 hit endpoint",
        status: browser ? "warn" : "not-detectable",
        evidence: browser ? "observed" : "inferred",
        detail: browser
          ? `A GA4 ID was present (${list(ids.ga4Ids)}) but no GA4 collect hit was observed.`
          : `A GA4 ID was found (${list(ids.ga4Ids)}). This source scan cannot see where the hit was sent.`,
        fix: "In the browser network panel, filter for /g/collect and confirm the host. A missing hit on the landing page often means the tag never fired.",
      });
    }
    return check({
      id: "ga4-endpoint",
      group: "First-party",
      title: "GA4 hit endpoint",
      status: "not-detectable",
      evidence: "not-detectable",
      detail: "No GA4 measurement ID or collect hit was found on this URL.",
      fix: "If GA4 should be on this page, add the Google tag and confirm a page_view hit.",
    });
  })();

  const firstPartyShape: AuditCheck = (() => {
    const shape = facts.firstParty;
    if (shape.kind === "same-origin-path") {
      return check({
        id: "first-party-shape",
        group: "First-party",
        title: "First-party host shape",
        status: "pass",
        evidence: browser ? "observed" : "inferred",
        detail: shape.note,
      });
    }
    if (shape.kind === "cname") {
      return check({
        id: "first-party-shape",
        group: "First-party",
        title: "First-party host shape",
        status: "warn",
        evidence: "observed",
        detail: shape.note,
        fix: "Safari caps CNAME-cloaked cookies at 7 days. A same-origin path, such as example.com/metrics, is the durable first-party setup.",
      });
    }
    if (shape.kind === "first-party-subdomain") {
      return check({
        id: "first-party-shape",
        group: "First-party",
        title: "First-party host shape",
        status: "warn",
        evidence: browser ? "observed" : "inferred",
        detail: shape.note,
        fix: "Confirm the subdomain is not a CNAME to a third party. Safari can still shorten cookies on a tagging subdomain. Prefer a same-origin path when you can.",
      });
    }
    if (shape.kind === "third-party") {
      return check({
        id: "first-party-shape",
        group: "First-party",
        title: "First-party host shape",
        status: "warn",
        evidence: browser ? "observed" : "inferred",
        detail: shape.note,
        fix: "Third-party Google hosts are easy for blockers to drop. A first-party tagging host is the next step if measurement loss is showing up in Safari.",
      });
    }
    return check({
      id: "first-party-shape",
      group: "First-party",
      title: "First-party host shape",
      status: "not-detectable",
      evidence: "not-detectable",
      detail: shape.note,
      fix: "Check DNS for the tagging host. A CNAME to Google is different from a same-origin path.",
    });
  })();

  const cookieWriters: AuditCheck = (() => {
    if (!browser) {
      return check({
        id: "cookie-writers",
        group: "Cookies",
        title: "Cookie writer and flags",
        status: "not-detectable",
        evidence: "not-detectable",
        detail: "Cookie writers need a browser. This source scan can see Set-Cookie on the document, not cookies written later by tags.",
        fix: "Run the scan again when the browser path is available, or inspect Application cookies after a fresh load.",
      });
    }
    if (measurementCookies.length === 0) {
      return check({
        id: "cookie-writers",
        group: "Cookies",
        title: "Cookie writer and flags",
        status: facts.html.cmp ? "pass" : "warn",
        evidence: "observed",
        detail: facts.html.cmp
          ? `No measurement cookies were written on the first view. ${facts.html.cmp} was present, so this can be the consent gate working.`
          : "No _ga, _gcl, FPID, FPLC, _fbp, or _fbc cookie was written on the first view.",
        fix: "If tags should fire before a consent choice, check that the Google tag and the Meta pixel actually load. If consent should block them, this result is expected.",
      });
    }
    const summary = measurementCookies
      .map((cookie) => {
        const life = cookie.lifetimeDays == null ? "session" : `${cookie.lifetimeDays}d`;
        return `${cookie.name} via ${cookie.source}${cookie.httpOnly ? ", HttpOnly" : ""}, ${life}`;
      })
      .join("; ");
    if (serverCookies.length > 0 && jsCookies.length === 0) {
      return check({
        id: "cookie-writers",
        group: "Cookies",
        title: "Cookie writer and flags",
        status: "pass",
        evidence: "observed",
        detail: `Measurement cookies were set by the server. ${summary}.`,
      });
    }
    if (jsCookies.length > 0) {
      return check({
        id: "cookie-writers",
        group: "Cookies",
        title: "Cookie writer and flags",
        status: "warn",
        evidence: "observed",
        detail: `At least one measurement cookie was readable by JavaScript. ${summary}.`,
        fix: "Script-written cookies are capped by Safari. Server-side tagging can set FPID and FPLC as HttpOnly cookies from your own host.",
      });
    }
    return check({
      id: "cookie-writers",
      group: "Cookies",
      title: "Cookie writer and flags",
      status: "warn",
      evidence: "observed",
      detail: summary,
      fix: "Confirm whether each measurement cookie is written by document.cookie or by a Set-Cookie header.",
    });
  })();

  const safariLifetime: AuditCheck = (() => {
    if (!browser || !primaryIdCookie) {
      return check({
        id: "safari-lifetime",
        group: "Cookies",
        title: "Safari cookie lifetime",
        status: "not-detectable",
        evidence: "not-detectable",
        detail: browser
          ? "No _ga or FPID cookie was present, so a Safari lifetime could not be estimated."
          : "Safari lifetime needs the cookies a browser actually received.",
        fix: "After a fresh load, check _ga or FPID, who wrote it, and whether the tagging host is a CNAME.",
      });
    }
    const cap = primaryIdCookie.safariCapDays;
    if (cap != null && cap <= 7) {
      return check({
        id: "safari-lifetime",
        group: "Cookies",
        title: "Safari cookie lifetime",
        status: "warn",
        evidence: "observed",
        detail: `${primaryIdCookie.name} is estimated to last about ${cap} days in Safari. ${primaryIdCookie.safariNote}`,
        fix: "Set the client ID from the server on your own host, as HttpOnly, and avoid a CNAME to a third party if you need the identifier to last past 7 days.",
      });
    }
    return check({
      id: "safari-lifetime",
      group: "Cookies",
      title: "Safari cookie lifetime",
      status: "pass",
      evidence: "observed",
      detail: `${primaryIdCookie.name} can keep its stated lifetime in Safari under this setup. ${primaryIdCookie.safariNote}`,
    });
  })();

  const adsIdsCheck: AuditCheck = (() => {
    if (ids.adsIds.length > 0 || adsHits.length > 0) {
      return check({
        id: "ads-ids",
        group: "Google Ads",
        title: "Ads tag and conversion IDs",
        status: "pass",
        evidence: adsHits.length > 0 ? "observed" : "inferred",
        detail: `Google Ads IDs found: ${list(ids.adsIds, "a conversion hit with no AW- ID in the URL")}.`,
      });
    }
    return check({
      id: "ads-ids",
      group: "Google Ads",
      title: "Ads tag and conversion IDs",
      status: "warn",
      evidence: browser ? "observed" : "inferred",
      detail: "No AW- conversion ID or Google Ads hit was found on this URL.",
      fix: "If this site runs Google Ads, the conversion ID is often only on the thank-you page. Check that page separately, and confirm the Google tag is linked to the Ads account.",
    });
  })();

  const conversionLinker: AuditCheck = (() => {
    if (!browser || !facts.gclidTested) {
      const linkerInContainer = facts.containers.some((container) => container.mentionsConversionLinker);
      if (linkerInContainer) {
        return check({
          id: "conversion-linker",
          group: "Google Ads",
          title: "Conversion Linker",
          status: "warn",
          evidence: "inferred",
          detail: "The published GTM container mentions Conversion Linker, but this scan did not run a browser, so the gclid cookie was not observed.",
          fix: "Load the page with a test gclid and confirm _gcl_aw is written.",
        });
      }
      return check({
        id: "conversion-linker",
        group: "Google Ads",
        title: "Conversion Linker",
        status: "not-detectable",
        evidence: "not-detectable",
        detail: "Conversion Linker writes cookies in the browser after a gclid lands. A source scan cannot confirm that write.",
        fix: "Open the landing page with ?gclid=test and check for _gcl_aw and _gcl_au.",
      });
    }
    const gclAw = measurementCookies.find((cookie) => cookie.name === "_gcl_aw");
    const gclAu = measurementCookies.find((cookie) => cookie.name === "_gcl_au");
    if (!facts.gclidSurvived) {
      return check({
        id: "conversion-linker",
        group: "Google Ads",
        title: "Conversion Linker",
        status: "warn",
        evidence: "observed",
        detail: "The test gclid was removed by a redirect, so Conversion Linker may never have seen it.",
        fix: "Keep gclid on the landing URL through redirects. Then confirm Conversion Linker writes _gcl_aw.",
      });
    }
    if (gclAw?.holdsTestGclid || gclAw) {
      return check({
        id: "conversion-linker",
        group: "Google Ads",
        title: "Conversion Linker",
        status: gclAu ? "pass" : "warn",
        evidence: "observed",
        detail: gclAu
          ? "The test gclid was stored in _gcl_aw, and _gcl_au was present."
          : "The test gclid was stored in _gcl_aw, but _gcl_au was not seen.",
        fix: gclAu
          ? "No change needed from this scan."
          : "Conversion Linker should write both the click cookie and _gcl_au. Check that the linker tag fires on every page.",
      });
    }
    if (ids.adsIds.length > 0 || adsHits.length > 0) {
      const consentHeldCookies = Boolean(facts.html.cmp) && measurementCookies.length === 0;
      return check({
        id: "conversion-linker",
        group: "Google Ads",
        title: "Conversion Linker",
        status: consentHeldCookies ? "warn" : "fail",
        evidence: "observed",
        detail: consentHeldCookies
          ? "A Google Ads tag was present, and no measurement cookie was written on the first view. Consent may be holding Conversion Linker until a choice is made."
          : "A Google Ads tag was present, but the test gclid did not become an _gcl_aw cookie.",
        fix: "Add the Conversion Linker tag in GTM, fire it on all pages, and confirm whether consent is supposed to block _gcl_aw before a choice.",
      });
    }
    return check({
      id: "conversion-linker",
      group: "Google Ads",
      title: "Conversion Linker",
      status: "warn",
      evidence: "observed",
      detail: "The page was loaded with a test gclid, and no _gcl_aw cookie was written. No Ads ID was found on this URL either.",
      fix: "If you advertise with Google Ads, add Conversion Linker and load it on the landing page.",
    });
  })();

  const enhanced: AuditCheck = (() => {
    const rawPiiHits = facts.hits.filter((hit) => hit.piiKinds.length > 0);
    const hashed = facts.hits.some((hit) => hit.hasEnhancedSignal);
    const mentioned =
      facts.html.mentionsEnhancedConversions ||
      facts.containers.some((container) => container.mentionsEnhancedConversions);
    if (rawPiiHits.length > 0) {
      return check({
        id: "enhanced-conversions",
        group: "Google Ads",
        title: "Enhanced conversion signals",
        status: "fail",
        evidence: "observed",
        detail: "A hit carried what looks like a raw email or phone value. Enhanced conversions should send a hash, and only with consent.",
        fix: "Remove raw personal data from tag parameters. If you use enhanced conversions, send the SHA-256 hash and only after consent.",
      });
    }
    if (hashed) {
      return check({
        id: "enhanced-conversions",
        group: "Google Ads",
        title: "Enhanced conversion signals",
        status: "pass",
        evidence: "observed",
        detail: "A Google or Ads hit included an enhanced-conversion field. Confirm it is hashed and consented.",
      });
    }
    if (mentioned) {
      return check({
        id: "enhanced-conversions",
        group: "Google Ads",
        title: "Enhanced conversion signals",
        status: "warn",
        evidence: "inferred",
        detail: "The page or the published container mentions enhanced conversions, but no hashed user-data field was seen on a hit from this URL.",
        fix: "Enhanced conversions usually fire on the conversion page. Check that page, and confirm the value is hashed.",
      });
    }
    return check({
      id: "enhanced-conversions",
      group: "Google Ads",
      title: "Enhanced conversion signals",
      status: "not-detectable",
      evidence: "not-detectable",
      detail: "No enhanced-conversion field was visible on this URL. That data usually appears only on a conversion page.",
      fix: "On the thank-you page, confirm enhanced conversions send hashed email or phone, and only with consent.",
    });
  })();

  const metaPixel: AuditCheck = (() => {
    if (ids.pixelIds.length > 0 || metaHits.length > 0 || /fbevents\.js/i.test(facts.finalUrl)) {
      const present = ids.pixelIds.length > 0 || metaHits.length > 0;
      if (present) {
        return check({
          id: "meta-pixel",
          group: "Meta",
          title: "Meta Pixel",
          status: "pass",
          evidence: metaHits.length > 0 ? "observed" : "inferred",
          detail: `Meta Pixel activity found${ids.pixelIds.length ? ` for ${list(ids.pixelIds)}` : ""}.`,
        });
      }
    }
    const pixelScript = facts.html.pixelInitIds.length > 0;
    if (pixelScript) {
      return check({
        id: "meta-pixel",
        group: "Meta",
        title: "Meta Pixel",
        status: "pass",
        evidence: "inferred",
        detail: `fbq init found for ${list(facts.html.pixelInitIds)}.`,
      });
    }
    return check({
      id: "meta-pixel",
      group: "Meta",
      title: "Meta Pixel",
      status: "warn",
      evidence: browser ? "observed" : "inferred",
      detail: "No Meta Pixel ID or facebook.com/tr hit was found on this URL.",
      fix: "If this site advertises on Meta, install the pixel or the server event path, and confirm PageView fires once.",
    });
  })();

  const metaDuplicate: AuditCheck = (() => {
    const doubled = Object.entries(facts.html.pixelInitCounts)
      .filter(([, count]) => count > 1)
      .map(([id, count]) => `${id} × ${count}`);
    if (doubled.length > 0) {
      return check({
        id: "meta-duplicate-pixel",
        group: "Meta",
        title: "Duplicate or multiple pixels",
        status: "fail",
        evidence: "inferred",
        detail: `The same pixel ID was initialised more than once: ${doubled.join(", ")}.`,
        fix: "Initialise each pixel ID once. A second fbq('init') for the same ID double-counts PageView.",
      });
    }
    if (ids.pixelIds.length > 1) {
      return check({
        id: "meta-duplicate-pixel",
        group: "Meta",
        title: "Duplicate or multiple pixels",
        status: "warn",
        evidence: browser && metaHits.length > 0 ? "observed" : "inferred",
        detail: `More than one pixel ID was found: ${list(ids.pixelIds)}.`,
        fix: "Keep a second pixel only if a second ad account needs it. Otherwise remove the extra ID so events are not split.",
      });
    }
    if (ids.pixelIds.length === 1 || metaHits.length > 0) {
      const pixelLabel = ids.pixelIds[0];
      return check({
        id: "meta-duplicate-pixel",
        group: "Meta",
        title: "Duplicate or multiple pixels",
        status: "pass",
        evidence: browser && metaHits.length > 0 ? "observed" : "inferred",
        detail: pixelLabel
          ? `Pixel ${pixelLabel} was found, and it was not initialised twice in the page source.`
          : "A Meta hit was observed, and no pixel ID was initialised twice in the page source.",
      });
    }
    return check({
      id: "meta-duplicate-pixel",
      group: "Meta",
      title: "Duplicate or multiple pixels",
      status: "not-detectable",
      evidence: "not-detectable",
      detail: "No pixel ID was found, so duplicate initialisation could not be checked.",
      fix: "If a pixel should be here, install one ID and initialise it once.",
    });
  })();

  const metaEventId: AuditCheck = (() => {
    if (!browser) {
      return check({
        id: "meta-event-id",
        group: "Meta",
        title: "eventID for CAPI deduplication",
        status: "not-detectable",
        evidence: "not-detectable",
        detail: "eventID is visible on the pixel hit. A source scan cannot see the fired event.",
        fix: "In the network panel, open the facebook.com/tr request and confirm an eid or eventID is present.",
      });
    }
    if (metaHits.length === 0) {
      return check({
        id: "meta-event-id",
        group: "Meta",
        title: "eventID for CAPI deduplication",
        status: ids.pixelIds.length > 0 ? "warn" : "not-detectable",
        evidence: ids.pixelIds.length > 0 ? "observed" : "not-detectable",
        detail: ids.pixelIds.length > 0
          ? "A pixel ID was present, but no facebook.com/tr hit was observed on this load."
          : "No Meta hit was observed, so eventID could not be checked.",
        fix: "Confirm the pixel fires, then add a shared event ID on the browser event and the matching Conversions API event.",
      });
    }
    const missing = metaHits.filter((hit) => !hit.eventId);
    if (missing.length === 0) {
      return check({
        id: "meta-event-id",
        group: "Meta",
        title: "eventID for CAPI deduplication",
        status: "pass",
        evidence: "observed",
        detail: `Every observed Meta hit carried an event ID (${metaHits.length} hit${metaHits.length === 1 ? "" : "s"}).`,
      });
    }
    return check({
      id: "meta-event-id",
      group: "Meta",
      title: "eventID for CAPI deduplication",
      status: "warn",
      evidence: "observed",
      detail: `${missing.length} of ${metaHits.length} Meta hits had no event ID. Browser and server events cannot be deduplicated without it.`,
      fix: "Send the same event_id on the pixel event and the Conversions API event. Meta deduplicates on event name plus event ID.",
    });
  })();

  const duplicatePageView: AuditCheck = (() => {
    if (!browser) {
      return check({
        id: "duplicate-page-view",
        group: "Double firing",
        title: "Duplicate page_view hits",
        status: "not-detectable",
        evidence: "not-detectable",
        detail: "Duplicate hits are counted from the network. A source scan cannot see them.",
        fix: "Load the page once and count page_view hits for each G- ID.",
      });
    }
    const counts = new Map<string, number>();
    for (const hit of ga4Hits) {
      const isPageView = hit.eventName === "page_view";
      if (!isPageView) continue;
      if (hit.measurementId && !hit.measurementId.startsWith("G-")) continue;
      const key = hit.measurementId || hit.host;
      counts.set(key, (counts.get(key) ?? 0) + 1);
    }
    const dupes = [...counts.entries()].filter(([, count]) => count > 1);
    if (dupes.length > 0) {
      return check({
        id: "duplicate-page-view",
        group: "Double firing",
        title: "Duplicate page_view hits",
        status: "fail",
        evidence: "observed",
        detail: `More than one page_view was sent for ${dupes.map(([id, count]) => `${id} (${count})`).join(", ")}.`,
        fix: "Send one page_view per measurement ID. Remove the extra gtag config, the extra GTM tag, or the automatic page view that repeats a manual one.",
      });
    }
    if (counts.size > 0) {
      return check({
        id: "duplicate-page-view",
        group: "Double firing",
        title: "Duplicate page_view hits",
        status: "pass",
        evidence: "observed",
        detail: "Each GA4 measurement ID sent one page_view on this load.",
      });
    }
    return check({
      id: "duplicate-page-view",
      group: "Double firing",
      title: "Duplicate page_view hits",
      status: ids.ga4Ids.length > 0 ? "warn" : "not-detectable",
      evidence: ids.ga4Ids.length > 0 ? "observed" : "not-detectable",
      detail: ids.ga4Ids.length > 0
        ? "A GA4 ID was present, but no page_view hit was observed."
        : "No GA4 hit was observed.",
      fix: "If GA4 should record this page, find why the page_view did not fire. Consent defaults and a missing tag are the usual causes.",
    });
  })();

  const duplicateConfig: AuditCheck = (() => {
    const repeated = Object.entries(facts.html.gtagConfigCounts)
      .filter(([, count]) => count > 1)
      .map(([id, count]) => `${id} × ${count}`);
    if (repeated.length > 0) {
      return check({
        id: "duplicate-config",
        group: "Double firing",
        title: "Duplicate gtag config",
        status: "fail",
        evidence: "inferred",
        detail: `The page source calls gtag config more than once for ${repeated.join(", ")}.`,
        fix: "Call gtag('config', ID) once per ID, or let GTM own the config and remove the hardcoded copy.",
      });
    }
    const overlap = facts.html.gtagConfigIds.filter((id) =>
      facts.containers.some(
        (container) => container.ga4Ids.includes(id) || container.adsIds.includes(id),
      ),
    );
    if (overlap.length > 0 && facts.html.gtmLoader) {
      return check({
        id: "duplicate-config",
        group: "Double firing",
        title: "Duplicate gtag config",
        status: "warn",
        evidence: "inferred",
        detail: `The page hardcodes gtag config for ${list(overlap)}, and the GTM container also contains that ID.`,
        fix: "Let one system configure the ID. A hardcoded gtag config beside GTM is a common double page_view.",
      });
    }
    if (facts.html.gtagConfigIds.length > 0 || facts.html.gtmLoader) {
      return check({
        id: "duplicate-config",
        group: "Double firing",
        title: "Duplicate gtag config",
        status: "pass",
        evidence: "inferred",
        detail: "No repeated gtag config call was found in the page source.",
      });
    }
    return check({
      id: "duplicate-config",
      group: "Double firing",
      title: "Duplicate gtag config",
      status: "not-detectable",
      evidence: "not-detectable",
      detail: "No gtag config call was found in the page source.",
      fix: "If tags are injected later, check the network panel for a second config.",
    });
  })();

  const gtagBesideGtm: AuditCheck = (() => {
    if (facts.html.gtmLoader && facts.html.hardcodedGtag) {
      return check({
        id: "gtag-beside-gtm",
        group: "Double firing",
        title: "Hardcoded gtag beside GTM",
        status: "warn",
        evidence: "inferred",
        detail: "This page loads a GTM container and also a hardcoded gtag snippet.",
        fix: "Move the Google tag into GTM, or remove GTM if gtag is the only setup. Running both often doubles page_view and conversions.",
      });
    }
    if (facts.html.gtmLoader || facts.html.hardcodedGtag) {
      return check({
        id: "gtag-beside-gtm",
        group: "Double firing",
        title: "Hardcoded gtag beside GTM",
        status: "pass",
        evidence: "inferred",
        detail: facts.html.gtmLoader
          ? "GTM is present, and no separate hardcoded gtag loader was found."
          : "gtag is present, and no GTM container was found.",
      });
    }
    return check({
      id: "gtag-beside-gtm",
      group: "Double firing",
      title: "Hardcoded gtag beside GTM",
      status: "not-detectable",
      evidence: "not-detectable",
      detail: "Neither a GTM loader nor a gtag snippet was found.",
      fix: "If Google measurement should be on this page, add one loader.",
    });
  })();

  const multipleContainers: AuditCheck = (() => {
    if (facts.html.gtmIds.length > 1) {
      return check({
        id: "multiple-containers",
        group: "Double firing",
        title: "Multiple GTM containers",
        status: "fail",
        evidence: "inferred",
        detail: `More than one GTM container ID was found on the page: ${list(facts.html.gtmIds)}.`,
        fix: "Run one web container unless a second container is an intentional zone. Two containers often fire the same tags twice.",
      });
    }
    if (facts.html.gtmIds.length === 1) {
      return check({
        id: "multiple-containers",
        group: "Double firing",
        title: "Multiple GTM containers",
        status: "pass",
        evidence: "inferred",
        detail: `One GTM container was found: ${facts.html.gtmIds[0]}.`,
      });
    }
    return check({
      id: "multiple-containers",
      group: "Double firing",
      title: "Multiple GTM containers",
      status: "not-detectable",
      evidence: "not-detectable",
      detail: "No GTM container ID was found on this URL.",
      fix: "If tags are managed in GTM, the container snippet should be on the page.",
    });
  })();

  const cmpPresent: AuditCheck = (() => {
    if (facts.html.cmp) {
      return check({
        id: "cmp-present",
        group: "Consent",
        title: "Consent platform",
        status: "pass",
        evidence: "inferred",
        detail: `${facts.html.cmp} was detected on the page.`,
      });
    }
    return check({
      id: "cmp-present",
      group: "Consent",
      title: "Consent platform",
      status: "warn",
      evidence: "inferred",
      detail: "No common consent platform signature was found in the page source.",
      fix: "If this site has visitors in the EEA, UK, or Switzerland, a CMP should collect the choice and pass it to Consent Mode before tags fire.",
    });
  })();

  const consentDefaults: AuditCheck = (() => {
    const defaults = facts.html.consentDefault;
    if (facts.observedConsentDenied === true) {
      return check({
        id: "consent-defaults",
        group: "Consent",
        title: "Consent Mode defaults",
        status: "pass",
        evidence: "observed",
        detail: "The dataLayer recorded a consent default with storage denied before a choice.",
      });
    }
    if (defaults && consentSignalsComplete(defaults) && defaults.beforeGtm && defaultsDenied(defaults)) {
      return check({
        id: "consent-defaults",
        group: "Consent",
        title: "Consent Mode defaults",
        status: "pass",
        evidence: "inferred",
        detail: "Consent Mode v2 defaults are set to denied in the page source, before the GTM snippet.",
      });
    }
    if (defaults && !defaults.beforeGtm) {
      return check({
        id: "consent-defaults",
        group: "Consent",
        title: "Consent Mode defaults",
        status: "fail",
        evidence: "inferred",
        detail: "A consent default was found, but it appears after the GTM snippet. Tags can fire before the default is set.",
        fix: "Set gtag('consent', 'default', ...) before GTM loads, on the Consent Initialization trigger.",
      });
    }
    if (defaults && !consentSignalsComplete(defaults)) {
      return check({
        id: "consent-defaults",
        group: "Consent",
        title: "Consent Mode defaults",
        status: "fail",
        evidence: "inferred",
        detail: "A consent default was found, but ad_user_data or ad_personalization is missing. That is Consent Mode v1, not v2.",
        fix: "Set all four signals: ad_storage, analytics_storage, ad_user_data, and ad_personalization.",
      });
    }
    if (defaults && !defaultsDenied(defaults)) {
      return check({
        id: "consent-defaults",
        group: "Consent",
        title: "Consent Mode defaults",
        status: "fail",
        evidence: "inferred",
        detail: "Consent defaults are present, and at least one storage signal defaults to granted.",
        fix: "Default the four Consent Mode v2 signals to denied, then update them after the visitor chooses.",
      });
    }
    if (facts.containers.some((container) => container.mentionsConsent)) {
      return check({
        id: "consent-defaults",
        group: "Consent",
        title: "Consent Mode defaults",
        status: "warn",
        evidence: "inferred",
        detail: "The published container mentions consent, but a denied default was not found in the page source before GTM.",
        fix: "Put the consent default on the page before the container snippet, or on Consent Initialization, and confirm it runs first.",
      });
    }
    return check({
      id: "consent-defaults",
      group: "Consent",
      title: "Consent Mode defaults",
      status: facts.html.cmp || ids.ga4Ids.length > 0 ? "fail" : "warn",
      evidence: "inferred",
      detail: "No Consent Mode default was found before tags on this URL.",
      fix: "Set Consent Mode v2 defaults to denied before any Google tag runs, then update them from the CMP.",
    });
  })();

  const consentHitSignals: AuditCheck = (() => {
    if (!browser) {
      return check({
        id: "consent-hit-signals",
        group: "Consent",
        title: "gcs and gcd on Google hits",
        status: "not-detectable",
        evidence: "not-detectable",
        detail: "gcs and gcd are parameters on the live Google hit. A source scan cannot see them.",
        fix: "Open a collect hit and confirm gcs and gcd are present.",
      });
    }
    if (googleHits.length === 0) {
      return check({
        id: "consent-hit-signals",
        group: "Consent",
        title: "gcs and gcd on Google hits",
        status: ids.ga4Ids.length > 0 || ids.adsIds.length > 0 ? "warn" : "not-detectable",
        evidence: "observed",
        detail: "No Google hit was observed, so gcs and gcd could not be checked.",
        fix: "If a Google tag should fire, confirm the hit and read gcs and gcd on it.",
      });
    }
    const withBoth = googleHits.filter((hit) => hit.gcs && hit.gcd);
    const granted = googleHits.filter((hit) => hit.gcs === "G111" || hit.gcs === "G110" || hit.gcs === "G101");
    if (granted.length > 0 && facts.html.cmp) {
      return check({
        id: "consent-hit-signals",
        group: "Consent",
        title: "gcs and gcd on Google hits",
        status: "fail",
        evidence: "observed",
        detail: `A Google hit reported consent as already granted (${gcsMeaning(granted[0].gcs ?? "")}) before this scan made a choice.`,
        fix: "Default consent to denied. A first visit should not send gcs=G111 before the visitor accepts.",
      });
    }
    if (withBoth.length === googleHits.length) {
      return check({
        id: "consent-hit-signals",
        group: "Consent",
        title: "gcs and gcd on Google hits",
        status: "pass",
        evidence: "observed",
        detail: `Google hits carried gcs and gcd. Example gcs: ${googleHits[0]?.gcs} (${gcsMeaning(googleHits[0]?.gcs ?? "")}).`,
      });
    }
    return check({
      id: "consent-hit-signals",
      group: "Consent",
      title: "gcs and gcd on Google hits",
      status: "warn",
      evidence: "observed",
      detail: `${googleHits.length - withBoth.length} of ${googleHits.length} Google hits were missing gcs or gcd.`,
      fix: "Turn on Consent Mode so Google tags send gcs and gcd. Without those parameters, the hit is not declaring a consent state.",
    });
  })();

  const cookiesBeforeConsent: AuditCheck = (() => {
    if (!browser) {
      return check({
        id: "cookies-before-consent",
        group: "Consent",
        title: "Cookies written before consent",
        status: "not-detectable",
        evidence: "not-detectable",
        detail: "This needs the cookies a browser received on a first visit.",
        fix: "Load the page fresh, do not click the banner, and check _ga, _fbp, and _gcl cookies.",
      });
    }
    if (measurementCookies.length === 0) {
      return check({
        id: "cookies-before-consent",
        group: "Consent",
        title: "Cookies written before consent",
        status: "pass",
        evidence: "observed",
        detail: "No measurement cookie was written on the first view.",
      });
    }
    const names = list(unique(measurementCookies.map((cookie) => cookie.name)));
    if (facts.html.cmp) {
      return check({
        id: "cookies-before-consent",
        group: "Consent",
        title: "Cookies written before consent",
        status: "fail",
        evidence: "observed",
        detail: `${facts.html.cmp} was present, and measurement cookies were still written before any choice: ${names}.`,
        fix: "Block measurement cookies until consent is granted. Google tags should wait for Consent Mode, and the Meta pixel needs an additional consent check.",
      });
    }
    return check({
      id: "cookies-before-consent",
      group: "Consent",
      title: "Cookies written before consent",
      status: "warn",
      evidence: "observed",
      detail: `Measurement cookies were written and no consent platform was detected: ${names}.`,
      fix: "If visitors can be in a consent market, add a CMP and stop these cookies until the visitor agrees.",
    });
  })();

  const piiUrls: AuditCheck = (() => {
    const pagePii = facts.html.piiInPageUrl;
    const hitPii = unique(facts.hits.flatMap((hit) => hit.piiKinds));
    if (pagePii.length > 0 || hitPii.length > 0) {
      return check({
        id: "pii-in-urls",
        group: "Privacy",
        title: "Personal data in URLs or hits",
        status: "fail",
        evidence: hitPii.length > 0 ? "observed" : "inferred",
        detail: `Possible ${list(unique([...pagePii, ...hitPii]))} appeared in the page URL or in a measurement hit. Values are redacted in this report.`,
        fix: "Remove email addresses and phone numbers from URLs and from tag parameters. Pass a hashed value only when the product requires it and consent allows it.",
      });
    }
    return check({
      id: "pii-in-urls",
      group: "Privacy",
      title: "Personal data in URLs or hits",
      status: "pass",
      evidence: browser ? "observed" : "inferred",
      detail: "No email address or phone number was found in the scanned URL or in observed hit parameters.",
    });
  })();

  return [
    tagHost,
    ga4Endpoint,
    firstPartyShape,
    cookieWriters,
    safariLifetime,
    adsIdsCheck,
    conversionLinker,
    enhanced,
    metaPixel,
    metaDuplicate,
    metaEventId,
    duplicatePageView,
    duplicateConfig,
    gtagBesideGtm,
    multipleContainers,
    cmpPresent,
    consentDefaults,
    consentHitSignals,
    cookiesBeforeConsent,
    piiUrls,
  ];
}

function panelStatus(checks: AuditCheck[], ids: string[]): CheckStatus {
  const selected = checks.filter((item) => ids.includes(item.id));
  const scored = selected.filter((item) => item.status !== "not-detectable");
  if (scored.length === 0) return "not-detectable";
  return worst(scored.map((item) => item.status));
}

function buildPanels(facts: ScanFacts, checks: AuditCheck[]): AuditReport["panels"] {
  const ids = allIds(facts);
  return {
    firstParty: {
      title: "First-party",
      status: panelStatus(checks, ["tag-host", "ga4-endpoint", "first-party-shape"]),
      lines: [
        { label: "Tag host", value: list(unique([...facts.html.gtmScriptHosts, ...facts.html.gtagScriptHosts])) },
        { label: "GA4 IDs", value: shortList(ids.ga4Ids) },
        {
          label: "Endpoint",
          value:
            facts.firstParty.kind === "third-party"
              ? "Google host"
              : (facts.firstParty.host ?? facts.firstParty.kind),
        },
        { label: "Shape", value: facts.firstParty.kind },
      ],
    },
    cookies: {
      title: "Cookies",
      status: panelStatus(checks, ["cookie-writers", "safari-lifetime"]),
      lines: [
        { label: "Seen", value: list(unique(facts.cookies.map((cookie) => cookie.name))) },
        {
          label: "JavaScript",
          value: list(unique(facts.cookies.filter((cookie) => cookie.source === "document.cookie").map((cookie) => cookie.name))),
        },
        {
          label: "HttpOnly",
          value: list(unique(facts.cookies.filter((cookie) => cookie.httpOnly).map((cookie) => cookie.name))),
        },
      ],
    },
    googleAds: {
      title: "Google Ads",
      status: panelStatus(checks, ["ads-ids", "conversion-linker", "enhanced-conversions"]),
      lines: [
        { label: "Ads IDs", value: shortList(ids.adsIds) },
        {
          label: "Linker cookie",
          value: facts.cookies.some((cookie) => cookie.name === "_gcl_aw") ? "_gcl_aw set" : "not seen",
        },
        {
          label: "gclid test",
          value: facts.gclidTested ? (facts.gclidSurvived ? "gclid kept on the URL" : "gclid dropped") : "not run",
        },
      ],
    },
    meta: {
      title: "Meta",
      status: panelStatus(checks, ["meta-pixel", "meta-duplicate-pixel", "meta-event-id"]),
      lines: [
        { label: "Pixel IDs", value: shortList(ids.pixelIds) },
        {
          label: "Hits",
          value: String(facts.hits.filter((hit) => hit.vendor === "meta").length),
        },
        {
          label: "eventID",
          value: facts.hits.some((hit) => hit.vendor === "meta" && hit.eventId) ? "present" : "not seen",
        },
      ],
    },
    consent: {
      title: "Consent",
      status: panelStatus(checks, ["cmp-present", "consent-defaults", "consent-hit-signals", "cookies-before-consent"]),
      lines: [
        { label: "CMP", value: facts.html.cmp ?? "not detected" },
        {
          label: "Defaults",
          value: facts.html.consentDefault
            ? `${facts.html.consentDefault.ad_storage ?? "?"} / ${facts.html.consentDefault.analytics_storage ?? "?"}`
            : "not found",
        },
        {
          label: "gcs",
          value: facts.hits.find((hit) => hit.gcs)?.gcs ?? "not seen",
        },
      ],
    },
    privacy: {
      title: "Privacy",
      status: panelStatus(checks, ["pii-in-urls", "enhanced-conversions"]),
      lines: [
        {
          label: "Page URL",
          value: facts.html.piiInPageUrl.length ? facts.html.piiInPageUrl.join(", ") : "no email or phone",
        },
        {
          label: "Hit params",
          value: facts.hits.some((hit) => hit.piiKinds.length) ? "possible personal data" : "no email or phone",
        },
      ],
    },
  };
}

export function buildReport(facts: ScanFacts): AuditReport {
  const checks = buildChecks(facts);
  const passed = checks.filter((item) => item.status === "pass").length;
  const warned = checks.filter((item) => item.status === "warn").length;
  const failed = checks.filter((item) => item.status === "fail").length;
  const blind = checks.filter((item) => item.status === "not-detectable").length;
  const scored = passed + warned + failed;
  const points = passed + warned * 0.5;
  const ids = allIds(facts);

  return {
    tool: "tracking-audit",
    version: 1,
    scannedAt: new Date().toISOString(),
    requestedUrl: facts.requestedUrl,
    finalUrl: facts.finalUrl,
    hostname: facts.hostname,
    title: facts.title,
    mode: facts.mode,
    modeLabel:
      facts.mode === "browser"
        ? "Observed in a browser"
        : "Inferred from page source",
    degradedReason: facts.degradedReason,
    durationMs: facts.durationMs,
    score: {
      percent: scored ? Math.round((points / scored) * 100) : 0,
      points,
      scored,
      passed,
      warned,
      failed,
      blind,
    },
    checks,
    panels: buildPanels(facts, checks),
    cookies: facts.cookies,
    signals: {
      gtmIds: facts.html.gtmIds,
      ga4Ids: ids.ga4Ids,
      adsIds: ids.adsIds,
      pixelIds: ids.pixelIds,
      cmp: facts.html.cmp,
      firstPartyHost: facts.firstParty.host,
    },
    blindSpots: [...BLIND_SPOTS],
    notes: facts.notes,
  };
}
