export type Evidence = "observed" | "inferred" | "not-detectable";

export type CheckStatus = "pass" | "warn" | "fail" | "not-detectable";

export type ScanMode = "browser" | "source";

export type CookieSource = "document.cookie" | "set-cookie" | "unknown";

export type CookieRecord = {
  name: string;
  family: string;
  domain: string;
  path: string;
  httpOnly: boolean;
  secure: boolean;
  sameSite: string | null;
  expiresAt: string | null;
  lifetimeDays: number | null;
  source: CookieSource;
  safariCapDays: number | null;
  safariNote: string;
  holdsTestGclid: boolean;
};

export type HitVendor = "ga4" | "google-ads" | "meta" | "gtm" | "gtag" | "other";

export type HitRecord = {
  host: string;
  path: string;
  vendor: HitVendor;
  eventName: string | null;
  measurementId: string | null;
  gcs: string | null;
  gcd: string | null;
  eventId: string | null;
  hasEnhancedSignal: boolean;
  piiKinds: string[];
  redactedUrl: string;
};

export type ConsentDefault = {
  ad_storage?: string;
  analytics_storage?: string;
  ad_user_data?: string;
  ad_personalization?: string;
  beforeGtm: boolean;
};

export type HtmlSignals = {
  gtmIds: string[];
  ga4Ids: string[];
  adsIds: string[];
  pixelInitIds: string[];
  pixelInitCounts: Record<string, number>;
  gtagConfigIds: string[];
  gtagConfigCounts: Record<string, number>;
  hardcodedGtag: boolean;
  gtmLoader: boolean;
  gtmScriptHosts: string[];
  gtagScriptHosts: string[];
  consentDefault: ConsentDefault | null;
  cmp: string | null;
  piiInPageUrl: string[];
  mentionsEnhancedConversions: boolean;
};

export type GtmContainerInsight = {
  id: string;
  fetched: boolean;
  ga4Ids: string[];
  adsIds: string[];
  pixelIds: string[];
  transportUrls: string[];
  mentionsConsent: boolean;
  mentionsConversionLinker: boolean;
  mentionsEnhancedConversions: boolean;
};

export type FirstPartyKind =
  | "third-party"
  | "cname"
  | "same-origin-path"
  | "first-party-subdomain"
  | "unknown";

export type FirstPartyShape = {
  kind: FirstPartyKind;
  host: string | null;
  cnameTarget: string | null;
  note: string;
};

export type ConsentPhaseSnapshot = {
  hits: HitRecord[];
  cookies: CookieRecord[];
};

export type ConsentObservation = {
  bannerFound: boolean;
  cmp: string | null;
  acceptClicked: boolean;
  acceptLabel: string | null;
  note: string;
  before: ConsentPhaseSnapshot;
  after: ConsentPhaseSnapshot | null;
};

export type ScanFacts = {
  mode: ScanMode;
  requestedUrl: string;
  finalUrl: string;
  hostname: string;
  title: string | null;
  httpStatus: number | null;
  gclidTested: boolean;
  gclidSurvived: boolean;
  html: HtmlSignals;
  containers: GtmContainerInsight[];
  cookies: CookieRecord[];
  hits: HitRecord[];
  firstParty: FirstPartyShape;
  observedConsentDenied: boolean | null;
  consent: ConsentObservation | null;
  notes: string[];
  degradedReason: string | null;
  pageBlocked: boolean;
  visitorScan: boolean;
  durationMs: number;
};

export type AuditCheck = {
  id: string;
  group: string;
  title: string;
  status: CheckStatus;
  evidence: Evidence;
  detail: string;
  fix: string;
};

export type AuditPanel = {
  title: string;
  status: CheckStatus;
  lines: { label: string; value: string }[];
};

export type AuditReport = {
  tool: "tracking-audit";
  version: 1;
  scannedAt: string;
  requestedUrl: string;
  finalUrl: string;
  hostname: string;
  title: string | null;
  mode: ScanMode;
  modeLabel: string;
  degradedReason: string | null;
  pageBlocked: boolean;
  visitorScan: boolean;
  durationMs: number;
  score: {
    percent: number;
    points: number;
    scored: number;
    passed: number;
    warned: number;
    failed: number;
    blind: number;
  };
  checks: AuditCheck[];
  panels: {
    firstParty: AuditPanel;
    cookies: AuditPanel;
    googleAds: AuditPanel;
    meta: AuditPanel;
    consent: AuditPanel;
    privacy: AuditPanel;
  };
  consentComparison: {
    banner: string;
    accept: string;
    before: { label: string; value: string }[];
    after: { label: string; value: string }[];
  } | null;
  cookies: CookieRecord[];
  signals: {
    gtmIds: string[];
    ga4Ids: string[];
    adsIds: string[];
    pixelIds: string[];
    cmp: string | null;
    firstPartyHost: string | null;
  };
  blindSpots: string[];
  notes: string[];
};

export const BLIND_SPOTS = [
  "Purchase and checkout tags. This scan loads the URL you enter and does not complete a cart or a payment.",
  "Server-side Meta Conversions API and GA4 Measurement Protocol calls that never leave the browser as a network hit.",
  "The gap between GA4, Google Ads, and the order backend. That comparison needs the accounts and the order export.",
  "Enhanced conversions or hashed user data that only fire on a thank-you page.",
  "Whether a tag is paused in a workspace, or a published version differs from what Preview shows.",
  "The reject path and consent withdrawal. This scan records the first view, then clicks Accept when it can. It does not click Reject or withdraw consent.",
] as const;

export const TEST_GCLID = "EAIaIQobChMItrackingAuditTest01";
