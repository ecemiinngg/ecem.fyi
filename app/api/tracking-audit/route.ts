import { allowBrowserScore, allowScan, clientIp } from "@/lib/tracking-audit/rate-limit";
import { runAudit, scoreBrowserScan } from "@/lib/tracking-audit/run";
import { AuditInputError } from "@/lib/tracking-audit/ssrf";

export const runtime = "nodejs";
export const maxDuration = 60;

const MAX_BROWSER_SCAN_CHARS = 100_000;

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return Response.json(
      { error: "Send a JSON body with a url field, or a browserScan snapshot." },
      { status: 400, headers: { "cache-control": "no-store" } },
    );
  }

  const ip = clientIp(request);
  const browserScan =
    body && typeof body === "object" && "browserScan" in body ? body.browserScan : undefined;

  if (browserScan !== undefined) {
    if (!allowBrowserScore(ip)) {
      return Response.json(
        { error: "Too many browser-scan reports from this network. Try again in a few minutes." },
        { status: 429, headers: { "cache-control": "no-store" } },
      );
    }
    const encoded = JSON.stringify(browserScan);
    if (encoded.length > MAX_BROWSER_SCAN_CHARS) {
      return Response.json(
        { error: "That browser scan JSON is too large." },
        { status: 400, headers: { "cache-control": "no-store" } },
      );
    }
    try {
      const report = await scoreBrowserScan(browserScan);
      return Response.json(report, { headers: { "cache-control": "no-store" } });
    } catch (error) {
      if (error instanceof AuditInputError) {
        return Response.json(
          { error: error.message },
          { status: error.status, headers: { "cache-control": "no-store" } },
        );
      }
      console.error("tracking-audit browser scan failed");
      return Response.json(
        { error: "The browser scan could not be scored. Check the JSON and try again." },
        { status: 502, headers: { "cache-control": "no-store" } },
      );
    }
  }

  if (!allowScan(ip)) {
    return Response.json(
      { error: "Too many scans from this network. Try again in a few minutes." },
      { status: 429, headers: { "cache-control": "no-store" } },
    );
  }

  const url =
    body && typeof body === "object" && "url" in body && typeof body.url === "string"
      ? body.url
      : "";

  try {
    const report = await runAudit(url);
    return Response.json(report, { headers: { "cache-control": "no-store" } });
  } catch (error) {
    if (error instanceof AuditInputError) {
      return Response.json(
        { error: error.message },
        { status: error.status, headers: { "cache-control": "no-store" } },
      );
    }
    console.error("tracking-audit scan failed");
    return Response.json(
      { error: "The scan could not be completed. Try again in a moment." },
      { status: 502, headers: { "cache-control": "no-store" } },
    );
  }
}
