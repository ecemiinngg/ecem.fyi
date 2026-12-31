"use client";

import { useEffect, useMemo, useState } from "react";
import { Download, LoaderCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { reportToJson, reportToMarkdown } from "@/lib/tracking-audit/format";
import type { AuditReport, CheckStatus } from "@/lib/tracking-audit/types";

const STATUS_LABEL: Record<CheckStatus, string> = {
  pass: "Pass",
  warn: "Warn",
  fail: "Fail",
  "not-detectable": "Not detectable",
};

const STATUS_CLASS: Record<CheckStatus, string> = {
  pass: "bg-dark-bg text-ink",
  warn: "bg-blush text-ink",
  fail: "bg-highlight text-ink",
  "not-detectable": "bg-paper text-muted",
};

function downloadFile(filename: string, contents: string, type: string) {
  const blob = new Blob([contents], { type });
  const href = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = href;
  link.download = filename;
  link.click();
  URL.revokeObjectURL(href);
}

function BrowserScanPanel({
  prominent,
  paste,
  setPaste,
  onScore,
  scoring,
}: {
  prominent: boolean;
  paste: string;
  setPaste: (value: string) => void;
  onScore: () => void;
  scoring: boolean;
}) {
  const [snippet, setSnippet] = useState("");
  const [copied, setCopied] = useState<string | null>(null);
  const origin = typeof window === "undefined" ? "https://ecem.fyi" : window.location.origin;
  const bookmarklet = `javascript:${encodeURIComponent(
    `(function(){var s=document.createElement("script");s.src=${JSON.stringify(`${origin}/tracking-audit-browser.js`)};document.documentElement.appendChild(s);})();`,
  )}`;

  useEffect(() => {
    let cancelled = false;
    fetch("/tracking-audit-browser.js")
      .then((response) => response.text())
      .then((text) => {
        if (!cancelled) setSnippet(text);
      })
      .catch(() => undefined);
    return () => {
      cancelled = true;
    };
  }, []);

  async function copy(label: string, value: string) {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(label);
    } catch {
      setCopied(null);
    }
  }

  return (
    <div
      id="scan-in-your-browser"
      className={`pixel-panel p-5 sm:p-6 ${prominent ? "border-highlight" : ""}`}
    >
      <p className="section-label">Scan in your own browser</p>
      <h2 className="mb-3 font-serif text-2xl italic text-ink">
        {prominent
          ? "The server scan was stopped. Measure the shop from your own browser."
          : "Use this when a shop sits behind a bot challenge."}
      </h2>
      <ol className="mb-4 list-decimal space-y-2 pl-5 text-sm leading-relaxed text-muted">
        <li>Open the shop in your own browser, with the consent banner still visible.</li>
        <li>Paste the console snippet, or use the bookmarklet if the site allows it.</li>
        <li>Accept the banner, then run the snippet again. The second run copies the before-and-after JSON.</li>
        <li>Paste that JSON below. The same score and before/after table are built here. Nothing is stored.</li>
      </ol>
      <p className="mb-4 text-sm leading-relaxed text-muted">
        The snippet collects measurement request URLs, Consent Mode commands, GTM
        and Meta IDs, the consent platform, and cookie names. It does not collect
        cookie values, request bodies, or personal data. Performance entries can
        miss a POST body, so a Google hit may appear without a gcs value. If a
        site blocks injected scripts, paste the console snippet instead of the
        bookmarklet.
      </p>
      <div className="mb-4 flex flex-wrap gap-3">
        <Button
          type="button"
          variant="outline"
          disabled={!snippet}
          onClick={() => copy("snippet", snippet)}
        >
          {copied === "snippet" ? "Snippet copied" : "Copy console snippet"}
        </Button>
        <Button
          type="button"
          variant="outline"
          onClick={() => copy("bookmarklet", bookmarklet)}
        >
          {copied === "bookmarklet" ? "Bookmarklet copied" : "Copy bookmarklet"}
        </Button>
      </div>
      {snippet && (
        <textarea
          readOnly
          value={snippet}
          className="retro-input mb-4 min-h-28 w-full px-3 py-2 font-mono text-xs"
          aria-label="Console snippet"
        />
      )}
      <label htmlFor="tracking-audit-browser-json" className="section-label">
        Paste the browser scan JSON
      </label>
      <textarea
        id="tracking-audit-browser-json"
        value={paste}
        onChange={(event) => setPaste(event.target.value)}
        placeholder='{"tool":"tracking-audit-browser","version":1,...}'
        className="retro-input mb-3 min-h-32 w-full px-3 py-2 font-mono text-xs"
      />
      <Button type="button" disabled={scoring || !paste.trim()} onClick={onScore}>
        {scoring ? (
          <>
            <LoaderCircle className="h-4 w-4 animate-spin" />
            Scoring
          </>
        ) : (
          "Score browser scan"
        )}
      </Button>
    </div>
  );
}

function StatusPill({ status }: { status: CheckStatus }) {
  return (
    <span
      className={`inline-flex min-h-7 items-center px-2 py-0.5 text-[11px] font-semibold uppercase tracking-[0.08em] ${STATUS_CLASS[status]}`}
    >
      {STATUS_LABEL[status]}
    </span>
  );
}

export default function TrackingAudit() {
  const [url, setUrl] = useState("");
  const [loading, setLoading] = useState(false);
  const [scoring, setScoring] = useState(false);
  const [paste, setPaste] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [report, setReport] = useState<AuditReport | null>(null);

  const groups = useMemo(() => {
    if (!report) return [];
    const order: string[] = [];
    for (const check of report.checks) {
      if (!order.includes(check.group)) order.push(check.group);
    }
    return order.map((group) => ({
      group,
      checks: report.checks.filter((check) => check.group === group),
    }));
  }, [report]);

  async function onSubmit(event: React.FormEvent) {
    event.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const response = await fetch("/api/tracking-audit", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ url }),
      });
      const payload = (await response.json()) as AuditReport & { error?: string };
      if (!response.ok) {
        setReport(null);
        setError(payload.error || "The scan could not be completed.");
        return;
      }
      setReport(payload);
    } catch {
      setReport(null);
      setError("The scan could not be completed. Try again in a moment.");
    } finally {
      setLoading(false);
    }
  }

  async function onScoreBrowserScan() {
    setScoring(true);
    setError(null);
    try {
      const browserScan = JSON.parse(paste) as unknown;
      const response = await fetch("/api/tracking-audit", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ browserScan }),
      });
      const payload = (await response.json()) as AuditReport & { error?: string };
      if (!response.ok) {
        setError(payload.error || "The browser scan could not be scored.");
        return;
      }
      setReport(payload);
    } catch {
      setError("Paste the JSON copied by the browser snippet.");
    } finally {
      setScoring(false);
    }
  }

  const fileStem = report
    ? `tracking-audit-${report.hostname.replace(/[^a-z0-9.-]+/gi, "-")}`
    : "tracking-audit";

  return (
    <div className="space-y-6">
      <form onSubmit={onSubmit} className="pixel-panel p-5 sm:p-6">
        <label htmlFor="tracking-audit-url" className="section-label">
          Domain or URL
        </label>
        <div className="flex flex-col gap-3 sm:flex-row">
          <input
            id="tracking-audit-url"
            name="url"
            type="text"
            inputMode="url"
            autoComplete="url"
            required
            value={url}
            onChange={(event) => setUrl(event.target.value)}
            placeholder="example.com"
            className="retro-input min-h-12 flex-1 px-3 text-base"
          />
          <Button type="submit" disabled={loading} className="sm:min-w-36">
            {loading ? (
              <>
                <LoaderCircle className="h-4 w-4 animate-spin" />
                Scanning
              </>
            ) : (
              "Run audit"
            )}
          </Button>
        </div>
        <p className="mt-3 text-sm leading-relaxed text-muted">
          The scan loads the public page from the outside. It records the page
          before consent, clicks Accept when it can find the banner, and records
          the page again. If the site answers with a bot challenge or an empty
          page, the report says the shop was not reached and offers Scan in your
          own browser. It does not log in or store the URL you enter. A browser
          scan can take up to a minute.
        </p>
        <noscript>
          <p className="mt-3 text-sm text-muted">
            This audit needs JavaScript to run the scan.
          </p>
        </noscript>
      </form>

      <BrowserScanPanel
        prominent={Boolean(report?.pageBlocked)}
        paste={paste}
        setPaste={setPaste}
        onScore={onScoreBrowserScan}
        scoring={scoring}
      />

      <div className="pixel-panel p-5 sm:p-6">
        <p className="section-label">Deep audit</p>
        <p className="mb-4 text-sm leading-relaxed text-muted">
          The outside scan cannot see checkout tags, server-side events, or the
          gap between GA4 and the order backend. The tracking-audit skill runs
          the same checklist inside GTM, GA4, Google Ads, Meta, and the consent
          setup, and it does not publish anything.
        </p>
        <a
          href="/skills/tracking-audit.md"
          download="tracking-audit.md"
          className="inline-flex min-h-11 items-center gap-2 text-sm text-ink underline decoration-highlight underline-offset-4"
        >
          <Download className="h-4 w-4" />
          Download the tracking-audit skill
        </a>
      </div>

      {error && (
        <p className="pixel-panel border-highlight p-4 text-sm text-ink" role="alert">
          {error}
        </p>
      )}

      {loading && (
        <p className="text-sm text-muted" aria-live="polite">
          Loading the page, recording tags before consent, accepting the banner
          when it can, then scoring both views.
        </p>
      )}

      {report && (
        <section
          id="tracking-audit-report"
          className="pixel-panel overflow-hidden"
          aria-live="polite"
        >
          <header className="border-b border-line bg-paper px-5 py-6 sm:px-8">
            <p className="section-label">Tracking audit</p>
            <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
              <div>
                <h2 className="font-serif text-4xl italic tracking-tight text-ink sm:text-5xl">
                  {report.hostname}
                </h2>
                <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted">
                  {report.title ? `${report.title} · ` : ""}
                  {report.finalUrl}
                </p>
                <p className="mt-2 text-sm text-muted">
                  {report.modeLabel}
                  {" · "}
                  {(report.durationMs / 1000).toFixed(1)}s
                  {" · "}
                  {new Date(report.scannedAt).toLocaleString("en-GB", {
                    dateStyle: "medium",
                    timeStyle: "short",
                  })}
                </p>
              </div>
              <div className="min-w-40 border border-line bg-surface px-5 py-4 text-center">
                <p className="font-serif text-5xl italic leading-none text-ink">
                  {report.score.scored === 0 ? "—" : report.score.percent}
                </p>
                <p className="mt-2 text-xs font-semibold uppercase tracking-[0.14em] text-muted">
                  {report.score.scored === 0 ? "Not scored" : "Score"}
                </p>
                <p className="mt-2 text-xs text-muted">
                  {report.score.points} / {report.score.scored} scored
                </p>
              </div>
            </div>
            <p className="mt-4 text-sm text-muted">
              Pass {report.score.passed} · Warn {report.score.warned} · Fail{" "}
              {report.score.failed} · Not detectable {report.score.blind}. A warn
              counts as half a point. Checks that cannot be seen from outside are
              left out of the score.
            </p>
            {report.degradedReason && (
              <p className="mt-3 bg-blush px-3 py-2 text-sm leading-relaxed text-ink">
                {report.degradedReason}
              </p>
            )}
            {report.pageBlocked && (
              <p className="mt-3 text-sm leading-relaxed text-ink">
                <a href="#scan-in-your-browser" className="underline decoration-highlight underline-offset-4">
                  Use Scan in your own browser
                </a>
                . Open the shop yourself, run the snippet before and after
                consent, and paste the JSON to score the same checklist.
              </p>
            )}
          </header>

          {report.consentComparison && (
            <div className="border-b border-line px-5 py-6 sm:px-8">
              <h3 className="mb-2 font-serif text-2xl italic text-ink">
                Before and after consent
              </h3>
              <p className="mb-4 text-sm leading-relaxed text-muted">
                {report.consentComparison.banner}. {report.consentComparison.accept}
              </p>
              <div className="overflow-x-auto">
                <table className="w-full table-fixed text-left text-sm">
                  <thead>
                    <tr className="border-b border-line text-xs uppercase tracking-[0.08em] text-muted">
                      <th className="w-[22%] py-2 pr-3 font-semibold">Signal</th>
                      <th className="py-2 pr-3 font-semibold">Before consent</th>
                      <th className="py-2 font-semibold">After consent</th>
                    </tr>
                  </thead>
                  <tbody>
                    {report.consentComparison.before.map((line) => (
                      <tr key={line.label} className="border-b border-line align-top">
                        <td className="py-2 pr-3 text-muted">{line.label}</td>
                        <td className="py-2 pr-3 break-words text-ink">{line.value}</td>
                        <td className="py-2 break-words text-ink">
                          {report.consentComparison?.after.find((item) => item.label === line.label)
                            ?.value ?? "not recorded"}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          <div className="grid gap-3 p-5 sm:grid-cols-2 sm:p-8 xl:grid-cols-3">
            {Object.values(report.panels).map((panel) => (
              <article key={panel.title} className="border border-line bg-paper p-4">
                <div className="mb-3 flex items-center justify-between gap-3">
                  <h3 className="font-display text-xl text-ink">{panel.title}</h3>
                  <StatusPill status={panel.status} />
                </div>
                <dl className="space-y-2">
                  {panel.lines.map((line) => (
                    <div key={line.label} className="text-sm">
                      <dt className="text-muted">{line.label}</dt>
                      <dd className="break-words text-ink">{line.value}</dd>
                    </div>
                  ))}
                </dl>
              </article>
            ))}
          </div>

          <div className="grid gap-6 border-t border-line px-5 py-6 sm:px-8 lg:grid-cols-2">
            <div>
              <h3 className="mb-3 font-serif text-2xl italic text-ink">Failed checks</h3>
              {report.checks.filter((check) => check.status === "fail").length === 0 ? (
                <p className="text-sm text-muted">No failed checks on this scan.</p>
              ) : (
                <ul className="space-y-3">
                  {report.checks
                    .filter((check) => check.status === "fail")
                    .map((check) => (
                      <li key={check.id} className="text-sm leading-relaxed">
                        <span className="font-semibold text-ink">{check.title}.</span>{" "}
                        <span className="text-muted">{check.detail}</span>
                      </li>
                    ))}
                </ul>
              )}
            </div>
            <div>
              <h3 className="mb-3 font-serif text-2xl italic text-ink">Fix list</h3>
              <ol className="list-decimal space-y-3 pl-5">
                {report.checks
                  .filter((check) => check.status === "fail" || check.status === "warn")
                  .map((check) => (
                    <li key={check.id} className="text-sm leading-relaxed text-muted">
                      <span className="font-semibold text-ink">{check.title}.</span>{" "}
                      {check.fix}
                    </li>
                  ))}
              </ol>
            </div>
          </div>

          <div className="border-t border-line px-5 py-6 sm:px-8">
            <h3 className="mb-4 font-serif text-2xl italic text-ink">Checklist</h3>
            <div className="space-y-6">
              {groups.map(({ group, checks }) => (
                <div key={group}>
                  <p className="section-label">{group}</p>
                  <ul className="divide-y divide-line border border-line">
                    {checks.map((check) => (
                      <li key={check.id} className="grid gap-2 px-4 py-3 sm:grid-cols-[8rem_1fr]">
                        <div className="flex flex-col gap-2">
                          <StatusPill status={check.status} />
                          <span className="text-[11px] uppercase tracking-[0.08em] text-muted">
                            {check.evidence === "not-detectable"
                              ? "Not detectable"
                              : check.evidence}
                          </span>
                        </div>
                        <div>
                          <p className="font-semibold text-ink">{check.title}</p>
                          <p className="mt-1 text-sm leading-relaxed text-muted">
                            {check.detail}
                          </p>
                          <p className="mt-1 text-sm leading-relaxed text-ink">
                            {check.fix}
                          </p>
                        </div>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </div>

          {report.cookies.length > 0 && (
            <div className="border-t border-line px-5 py-6 sm:px-8">
              <h3 className="mb-4 font-serif text-2xl italic text-ink">Cookies</h3>
              <div className="overflow-x-auto">
                <table className="w-full min-w-[40rem] text-left text-sm">
                  <thead>
                    <tr className="border-b border-line text-xs uppercase tracking-[0.08em] text-muted">
                      <th className="py-2 pr-3 font-semibold">Cookie</th>
                      <th className="py-2 pr-3 font-semibold">Writer</th>
                      <th className="py-2 pr-3 font-semibold">HttpOnly</th>
                      <th className="py-2 pr-3 font-semibold">Lifetime</th>
                      <th className="py-2 font-semibold">Safari estimate</th>
                    </tr>
                  </thead>
                  <tbody>
                    {report.cookies.map((cookie) => (
                      <tr key={`${cookie.name}-${cookie.domain}`} className="border-b border-line align-top">
                        <td className="py-2 pr-3 font-mono text-xs">{cookie.name}</td>
                        <td className="py-2 pr-3">{cookie.source}</td>
                        <td className="py-2 pr-3">{cookie.httpOnly ? "Yes" : "No"}</td>
                        <td className="py-2 pr-3">
                          {cookie.lifetimeDays == null ? "Session" : `${cookie.lifetimeDays} days`}
                        </td>
                        <td className="py-2 text-muted">
                          {cookie.safariCapDays == null
                            ? cookie.safariNote
                            : `${cookie.safariCapDays} days. ${cookie.safariNote}`}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          <div className="border-t border-line px-5 py-6 sm:px-8">
            <h3 className="mb-3 font-serif text-2xl italic text-ink">
              What this scan cannot see
            </h3>
            <ul className="list-disc space-y-2 pl-5 text-sm leading-relaxed text-muted">
              {report.blindSpots.map((spot) => (
                <li key={spot}>{spot}</li>
              ))}
            </ul>
            <p className="mt-4 text-sm leading-relaxed text-muted">
              Use the tracking-audit skill for the in-account audit. It checks the
              same list inside GTM, GA4, Google Ads, Meta, and consent, and it
              does not publish anything.
            </p>
          </div>

          <div className="flex flex-wrap gap-3 border-t border-line px-5 py-5 sm:px-8">
            <Button
              type="button"
              variant="outline"
              onClick={() =>
                downloadFile(
                  `${fileStem}.md`,
                  reportToMarkdown(report),
                  "text/markdown;charset=utf-8",
                )
              }
            >
              <Download className="h-4 w-4" />
              Download Markdown
            </Button>
            <Button
              type="button"
              variant="outline"
              onClick={() =>
                downloadFile(
                  `${fileStem}.json`,
                  reportToJson(report),
                  "application/json;charset=utf-8",
                )
              }
            >
              <Download className="h-4 w-4" />
              Download JSON
            </Button>
          </div>
        </section>
      )}
    </div>
  );
}
