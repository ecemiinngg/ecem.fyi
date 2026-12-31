import type { AuditReport } from "./types";

function statusLabel(status: string): string {
  if (status === "not-detectable") return "Not detectable";
  return status.slice(0, 1).toUpperCase() + status.slice(1);
}

export function reportToMarkdown(report: AuditReport): string {
  const lines: string[] = [
    `# Tracking audit: ${report.hostname}`,
    "",
    `- URL: ${report.finalUrl}`,
    `- Scanned: ${report.scannedAt}`,
    `- Method: ${report.modeLabel}`,
    report.score.scored === 0
      ? `- Score: not scored (${report.score.blind} checks not detectable)`
      : `- Score: ${report.score.percent} / 100 (${report.score.points} of ${report.score.scored} scored checks)`,
    `- Pass ${report.score.passed} · Warn ${report.score.warned} · Fail ${report.score.failed} · Not detectable ${report.score.blind}`,
    "",
  ];

  if (report.degradedReason) {
    lines.push(`> ${report.degradedReason}`, "");
  }

  if (report.consentComparison) {
    lines.push("## Before and after consent", "");
    lines.push(`- Banner: ${report.consentComparison.banner}`);
    lines.push(`- Accept: ${report.consentComparison.accept}`);
    lines.push("");
    lines.push("| Signal | Before consent | After consent |");
    lines.push("| --- | --- | --- |");
    const afterByLabel = new Map(report.consentComparison.after.map((line) => [line.label, line.value]));
    for (const line of report.consentComparison.before) {
      lines.push(`| ${line.label} | ${line.value} | ${afterByLabel.get(line.label) ?? "not recorded"} |`);
    }
    lines.push("");
  }

  lines.push("## Checks", "");
  for (const item of report.checks) {
    lines.push(`### ${item.title}`);
    lines.push("");
    lines.push(`- Result: ${statusLabel(item.status)}`);
    lines.push(`- Evidence: ${item.evidence}`);
    lines.push(`- Group: ${item.group}`);
    lines.push(`- Detail: ${item.detail}`);
    lines.push(`- How to fix: ${item.fix}`);
    lines.push("");
  }

  if (report.cookies.length > 0) {
    lines.push("## Cookies", "");
    lines.push("| Cookie | Writer | HttpOnly | Lifetime | Safari estimate |");
    lines.push("| --- | --- | --- | --- | --- |");
    for (const cookie of report.cookies) {
      const life = cookie.lifetimeDays == null ? "session" : `${cookie.lifetimeDays} days`;
      const safari = cookie.safariCapDays == null ? "stated expiry" : `${cookie.safariCapDays} days`;
      lines.push(
        `| ${cookie.name} | ${cookie.source} | ${cookie.httpOnly ? "yes" : "no"} | ${life} | ${safari} |`,
      );
    }
    lines.push("");
  }

  lines.push("## What this scan cannot see", "");
  for (const spot of report.blindSpots) lines.push(`- ${spot}`);
  lines.push("");
  lines.push(
    "For the in-account checklist, use the tracking-audit skill from the project page. It reads GTM, GA4, Google Ads, Meta, and consent, and it does not publish anything.",
  );
  lines.push("");
  return lines.join("\n");
}

export function reportToJson(report: AuditReport): string {
  return `${JSON.stringify(report, null, 2)}\n`;
}
