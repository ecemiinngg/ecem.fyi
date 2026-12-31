import { factsFromBrowserScan, parseBrowserScan } from "./browser-scan";
import { buildReport } from "./checks";
import { safariEstimate } from "./cookies";
import { classifyFirstParty } from "./first-party";
import { isBrowserBusy, scanBrowser } from "./scan-browser";
import { scanSource } from "./scan-fetch";
import { resolvePublicUrl } from "./ssrf";
import type { AuditReport, ScanFacts } from "./types";

function refreshSafariNotes(facts: ScanFacts): ScanFacts {
  const refresh = (cookies: ScanFacts["cookies"]) =>
    cookies.map((cookie) => {
      const safari = safariEstimate(
        cookie.source,
        cookie.httpOnly,
        cookie.lifetimeDays,
        facts.firstParty,
      );
      return { ...cookie, safariCapDays: safari.days, safariNote: safari.note };
    });
  return {
    ...facts,
    cookies: refresh(facts.cookies),
    consent: facts.consent
      ? {
          ...facts.consent,
          before: { ...facts.consent.before, cookies: refresh(facts.consent.before.cookies) },
          after: facts.consent.after
            ? { ...facts.consent.after, cookies: refresh(facts.consent.after.cookies) }
            : null,
        }
      : null,
  };
}

async function withTimeout<T>(promise: Promise<T>, ms: number): Promise<T> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  try {
    return await Promise.race([
      promise,
      new Promise<T>((_, reject) => {
        timer = setTimeout(() => reject(new Error("scan-timeout")), ms);
      }),
    ]);
  } finally {
    if (timer) clearTimeout(timer);
  }
}

export async function runAudit(rawUrl: string): Promise<AuditReport> {
  const url = await resolvePublicUrl(rawUrl);
  const started = Date.now();
  let facts: ScanFacts;

  if (isBrowserBusy()) {
    facts = await scanSource(
      url,
      "A browser scan was already running, so this report is inferred from the page source and the published GTM container.",
    );
  } else {
    try {
      const browserScan = scanBrowser(url);
      browserScan.catch(() => undefined);
      facts = await withTimeout(browserScan, 52_000);
    } catch {
      facts = await scanSource(
        url,
        "The browser scan could not finish on this host, so this report is inferred from the page source and the published GTM container. Cookie writers, live hits, and double-firing were not observed.",
      );
    }
  }

  facts.firstParty = await classifyFirstParty(facts);
  facts = refreshSafariNotes(facts);
  facts.durationMs = Date.now() - started;
  return buildReport(facts);
}

export async function scoreBrowserScan(raw: unknown): Promise<AuditReport> {
  const payload = parseBrowserScan(raw);
  let facts = await factsFromBrowserScan(payload);
  facts.firstParty = await classifyFirstParty(facts);
  facts = refreshSafariNotes(facts);
  return buildReport(facts);
}
