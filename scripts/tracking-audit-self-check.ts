import assert from "node:assert/strict";
import { buildReport } from "../lib/tracking-audit/checks";
import { reportToMarkdown } from "../lib/tracking-audit/format";
import { blockedPageReason } from "../lib/tracking-audit/blocked";
import { parseBrowserScan } from "../lib/tracking-audit/browser-scan";
import { classifyHit, extractHtmlSignals, parseGtmContainer } from "../lib/tracking-audit/parse";
import { normalizeInputUrl, resolvePublicUrl } from "../lib/tracking-audit/ssrf";
import type { ScanFacts } from "../lib/tracking-audit/types";

const html = `<!doctype html>
<html>
  <head>
    <title>Fixture shop</title>
    <script>
      window.dataLayer = window.dataLayer || [];
      function gtag(){dataLayer.push(arguments);}
      gtag('consent', 'default', {
        ad_storage: 'denied',
        analytics_storage: 'denied',
        ad_user_data: 'denied',
        ad_personalization: 'denied'
      });
    </script>
    <script src="https://www.googletagmanager.com/gtm.js?id=GTM-AAAA111"></script>
    <script src="https://www.googletagmanager.com/gtag/js?id=G-TEST1234"></script>
    <script>
      gtag('config', 'G-TEST1234');
      gtag('config', 'G-TEST1234');
      fbq('init', '123456789012345');
      fbq('init', '123456789012345');
    </script>
    <script src="https://cdn.cookielaw.org/scripttemplates/otSDKStub.js"></script>
  </head>
  <body></body>
</html>`;

const signals = extractHtmlSignals(html, "https://shop.example/welcome?email=buyer@example.com");
assert.deepEqual(signals.gtmIds, ["GTM-AAAA111"]);
assert.equal(signals.gtagConfigCounts["G-TEST1234"], 2);
assert.equal(signals.pixelInitCounts["123456789012345"], 2);
assert.equal(signals.cmp, "OneTrust");
assert.equal(extractHtmlSignals("<efilli-layout-dynamic></efilli-layout-dynamic>", "https://shop.example/").cmp, "Efilli");
assert.equal(extractHtmlSignals("<script src=\"https://assets.cookieseal.com/cookie-seal.js\"></script>", "https://shop.example/").cmp, "CookieSeal");
assert.match(
  blockedPageReason({
    title: "Bir dakika lütfen...",
    html: "<html><title>Bir dakika lütfen...</title><body>Güvenlik doğrulaması yapılıyor</body></html>",
    url: "https://www.boyner.com.tr/",
    status: 403,
    mitigated: "challenge",
  }) ?? "",
  /bot-protection challenge/,
);
assert.match(
  blockedPageReason({
    title: "Attention Required! | Cloudflare",
    html: "<html><body>Sorry, you have been blocked</body></html>",
    url: "https://www.lcwaikiki.com/",
    status: 403,
  }) ?? "",
  /bot-protection page/,
);
assert.equal(
  blockedPageReason({
    title: "Fixture shop",
    html: "<html><body>Welcome to the shop</body></html>",
    url: "https://shop.example/",
    status: 200,
  }),
  null,
);
assert.equal(signals.consentDefault?.ad_user_data, "denied");
assert.equal(signals.consentDefault?.beforeGtm, true);
assert.deepEqual(signals.piiInPageUrl, ["email"]);
assert.equal(signals.hardcodedGtag, true);
assert.equal(signals.gtmLoader, true);

const container = parseGtmContainer(
  "GTM-AAAA111",
  'var data = {"transport_url":"https://metrics.shop.example","vtp_measurementId":"G-TEST1234","aw":"AW-123456789"}; google_conversion_linker _gcl_aw ad_storage analytics_storage',
);
assert.deepEqual(container.transportUrls, ["https://metrics.shop.example"]);
assert.ok(container.ga4Ids.includes("G-TEST1234"));
assert.ok(container.adsIds.includes("AW-123456789"));
assert.equal(container.mentionsConversionLinker, true);

const postedPixel = classifyHit(
  "https://www.facebook.com/tr/",
  "id=1689016458013442&ev=PageView&dl=https%3A%2F%2Fwww.allbirds.com%2F",
);
assert.equal(postedPixel?.vendor, "meta");
assert.equal(postedPixel?.measurementId, "1689016458013442");
assert.equal(postedPixel?.eventName, "PageView");
assert.equal(classifyHit("https://www.facebook.com/tr/")?.measurementId, null);

assert.throws(() => normalizeInputUrl("file:///etc/passwd"));
assert.throws(() => normalizeInputUrl("https://user:pass@example.com"));
assert.equal(normalizeInputUrl("example.com").toString(), "https://example.com/");

async function main() {
  await assert.rejects(() => resolvePublicUrl("http://127.0.0.1/"));
  await assert.rejects(() => resolvePublicUrl("http://localhost/"));
  await assert.rejects(() => resolvePublicUrl("http://2130706433/"));
  await assert.rejects(() => resolvePublicUrl("http://169.254.169.254/"));
  await assert.rejects(() => resolvePublicUrl("https://example.com:8443/"));

const facts: ScanFacts = {
  mode: "browser",
  requestedUrl: "https://shop.example/",
  finalUrl: "https://shop.example/?gclid=EAIaIQobChMItrackingAuditTest01",
  hostname: "shop.example",
  title: "Fixture shop",
  httpStatus: 200,
  gclidTested: true,
  gclidSurvived: true,
  html: signals,
  containers: [container],
  cookies: [
    {
      name: "_ga",
      family: "_ga",
      domain: "shop.example",
      path: "/",
      httpOnly: false,
      secure: true,
      sameSite: "Lax",
      expiresAt: null,
      lifetimeDays: 400,
      source: "document.cookie",
      safariCapDays: 7,
      safariNote: "Written by JavaScript.",
      holdsTestGclid: false,
    },
  ],
  hits: [
    {
      host: "www.google-analytics.com",
      path: "/g/collect",
      vendor: "ga4",
      eventName: "page_view",
      measurementId: "G-TEST1234",
      gcs: "G111",
      gcd: "13l3l3l3l1",
      eventId: null,
      hasEnhancedSignal: false,
      piiKinds: [],
      redactedUrl: "https://www.google-analytics.com/g/collect",
    },
    {
      host: "www.google-analytics.com",
      path: "/g/collect",
      vendor: "ga4",
      eventName: "page_view",
      measurementId: "G-TEST1234",
      gcs: "G111",
      gcd: "13l3l3l3l1",
      eventId: null,
      hasEnhancedSignal: false,
      piiKinds: [],
      redactedUrl: "https://www.google-analytics.com/g/collect",
    },
    {
      host: "www.facebook.com",
      path: "/tr",
      vendor: "meta",
      eventName: "PageView",
      measurementId: "123456789012345",
      gcs: null,
      gcd: null,
      eventId: null,
      hasEnhancedSignal: false,
      piiKinds: [],
      redactedUrl: "https://www.facebook.com/tr",
    },
  ],
  firstParty: {
    kind: "third-party",
    host: "www.googletagmanager.com",
    cnameTarget: null,
    note: "Google tags used a Google host.",
  },
  observedConsentDenied: null,
  consent: null,
  notes: [],
  degradedReason: null,
  pageBlocked: false,
  visitorScan: false,
  durationMs: 1200,
};

const report = buildReport(facts);
const byId = Object.fromEntries(report.checks.map((check) => [check.id, check]));
assert.equal(byId["duplicate-page-view"].status, "fail");
assert.equal(byId["duplicate-config"].status, "fail");
assert.equal(byId["gtag-beside-gtm"].status, "warn");
assert.equal(byId["meta-duplicate-pixel"].status, "fail");
assert.equal(byId["meta-event-id"].status, "warn");
assert.equal(byId["consent-hit-signals"].status, "fail");
assert.equal(byId["cookies-before-consent"].status, "fail");
assert.equal(byId["pii-in-urls"].status, "fail");
assert.equal(byId["conversion-linker"].status, "fail");
assert.equal(byId["cookie-writers"].evidence, "observed");
assert.ok(report.score.failed >= 5);
assert.match(reportToMarkdown(report), /Tracking audit: shop.example/);
assert.doesNotMatch(reportToMarkdown(report), /buyer@example.com/);

const hitOnlyFacts: ScanFacts = {
  ...facts,
  html: {
    ...facts.html,
    pixelInitIds: [],
    pixelInitCounts: {},
  },
  hits: [
    {
      host: "www.facebook.com",
      path: "/tr/",
      vendor: "meta",
      eventName: "PageView",
      measurementId: "1689016458013442",
      gcs: null,
      gcd: null,
      eventId: null,
      hasEnhancedSignal: false,
      piiKinds: [],
      redactedUrl: "https://www.facebook.com/tr/",
    },
  ],
};
const hitOnlyReport = buildReport(hitOnlyFacts);
assert.deepEqual(hitOnlyReport.signals.pixelIds, ["1689016458013442"]);
assert.equal(
  hitOnlyReport.panels.meta.lines.find((line) => line.label === "Pixel IDs")?.value,
  "1689016458013442",
);
assert.match(
  hitOnlyReport.checks.find((check) => check.id === "meta-pixel")?.detail ?? "",
  /1689016458013442/,
);

const blockedFacts: ScanFacts = {
  ...facts,
  title: "Bir dakika lütfen...",
  httpStatus: 403,
  html: {
    ...facts.html,
    gtmIds: [],
    ga4Ids: [],
    adsIds: [],
    pixelInitIds: [],
    pixelInitCounts: {},
    gtmLoader: false,
    hardcodedGtag: false,
    cmp: null,
  },
  containers: [],
  cookies: [],
  hits: [],
  consent: {
    bannerFound: false,
    cmp: null,
    acceptClicked: false,
    acceptLabel: null,
    note: "The site returned a bot-protection challenge, so the shop never loaded. Tag and consent results are not detectable.",
    before: { hits: [], cookies: [] },
    after: null,
  },
  degradedReason:
    "The site returned a bot-protection challenge, so the shop never loaded. Tag and consent results are not detectable.",
  pageBlocked: true,
};
const blockedReport = buildReport(blockedFacts);
assert.equal(blockedReport.modeLabel, "Blocked before the shop page loaded");
assert.equal(blockedReport.score.scored, 0);
assert.equal(blockedReport.score.blind, blockedReport.checks.length);
assert.ok(blockedReport.checks.every((check) => check.status === "not-detectable"));
assert.equal(blockedReport.consentComparison?.banner, "Not detectable");
assert.doesNotMatch(blockedReport.consentComparison?.banner ?? "", /No banner found/);
assert.match(reportToMarkdown(blockedReport), /bot-protection challenge/);
assert.match(reportToMarkdown(blockedReport), /Score: not scored/);
assert.equal(blockedReport.pageBlocked, true);

const browserPayload = parseBrowserScan({
  tool: "tracking-audit-browser",
  version: 1,
  pageUrl: "https://shop.example/",
  before: {
    capturedAt: "2026-12-31T00:00:00.000Z",
    url: "https://shop.example/",
    title: "Fixture shop",
    resources: [
      "https://www.googletagmanager.com/gtm.js?id=GTM-AAAA111",
      "https://www.google-analytics.com/g/collect?v=2&tid=G-TEST1234&en=page_view&gcs=G100",
    ],
    cookieNames: ["_ga"],
    gtmIds: ["GTM-AAAA111"],
    pixelIds: ["123456789012345"],
    cmp: "OneTrust",
    consentState: "default: ads denied, analytics denied",
    consentDefault: {
      command: "default",
      ad_storage: "denied",
      analytics_storage: "denied",
      ad_user_data: "denied",
      ad_personalization: "denied",
    },
    bannerVisible: true,
  },
  after: {
    capturedAt: "2026-12-31T00:00:05.000Z",
    url: "https://shop.example/",
    title: "Fixture shop",
    resources: [
      "https://www.google-analytics.com/g/collect?v=2&tid=G-TEST1234&en=page_view&gcs=G111",
      "https://www.facebook.com/tr/?id=123456789012345&ev=PageView",
    ],
    cookieNames: ["_ga", "_fbp"],
    gtmIds: ["GTM-AAAA111"],
    pixelIds: ["123456789012345"],
    cmp: "OneTrust",
    consentState: "update: ads granted, analytics granted",
    consentDefault: {
      command: "update",
      ad_storage: "granted",
      analytics_storage: "granted",
    },
    bannerVisible: false,
  },
});
assert.equal(browserPayload.before.cookieNames[0], "_ga");
assert.throws(() =>
  parseBrowserScan({
    tool: "tracking-audit-browser",
    version: 1,
    pageUrl: "https://shop.example/",
    before: { cookieNames: ["_ga=secret"], resources: [] },
  }),
);

  console.log("tracking-audit self-check passed", report.score);
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
