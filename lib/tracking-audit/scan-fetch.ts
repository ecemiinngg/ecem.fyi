import { blockedPageReason } from "./blocked";
import { parseSetCookie, toCookieRecord } from "./cookies";
import { fetchPublic } from "./fetch-public";
import { inspectContainers } from "./gtm-container";
import { extractHtmlSignals } from "./parse";
import type { FirstPartyShape, ScanFacts } from "./types";

const UNKNOWN_SHAPE: FirstPartyShape = {
  kind: "unknown",
  host: null,
  cnameTarget: null,
  note: "No Google tag host or collect endpoint was identified.",
};

export async function scanSource(url: URL, degradedReason: string | null): Promise<ScanFacts> {
  const started = Date.now();
  const page = await fetchPublic(url, 10_000);
  const title = page.body.match(/<title[^>]*>([^<]*)<\/title>/i)?.[1]?.trim() ?? null;
  const blockedReason = blockedPageReason({
    title,
    html: page.body,
    url: page.finalUrl,
    status: page.status,
  });
  const html = extractHtmlSignals(page.body, page.finalUrl);
  const containers = blockedReason ? [] : await inspectContainers(html.gtmIds);
  const hostname = new URL(page.finalUrl).hostname;
  const cookies = page.setCookies
    .map((header) => parseSetCookie(header, hostname))
    .filter((cookie) => cookie !== null)
    .map((cookie) => toCookieRecord(cookie, UNKNOWN_SHAPE))
    .filter((cookie) => cookie !== null);

  const notes = [
    "This report was built from the page source, response cookies, and the published GTM container.",
    "Live hits, JavaScript cookie writes, Conversion Linker, and duplicate page_view counts were not observed.",
  ];
  if (page.status >= 400) {
    notes.push(`The page responded with HTTP ${page.status}.`);
  }
  if (blockedReason) notes.push(blockedReason);

  return {
    mode: "source",
    requestedUrl: url.toString(),
    finalUrl: page.finalUrl,
    hostname,
    title,
    httpStatus: page.status,
    gclidTested: false,
    gclidSurvived: false,
    html,
    containers,
    cookies,
    hits: [],
    firstParty: UNKNOWN_SHAPE,
    observedConsentDenied: null,
    consent: null,
    notes,
    degradedReason: blockedReason ?? degradedReason,
    pageBlocked: Boolean(blockedReason),
    visitorScan: false,
    durationMs: Date.now() - started,
  };
}
