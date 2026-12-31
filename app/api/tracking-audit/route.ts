import { allowScan, clientIp } from "@/lib/tracking-audit/rate-limit";
import { runAudit } from "@/lib/tracking-audit/run";
import { AuditInputError } from "@/lib/tracking-audit/ssrf";

export const runtime = "nodejs";
export const maxDuration = 60;

export async function POST(request: Request) {
  if (!allowScan(clientIp(request))) {
    return Response.json(
      { error: "Too many scans from this network. Try again in a few minutes." },
      { status: 429, headers: { "cache-control": "no-store" } },
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return Response.json(
      { error: "Send a JSON body with a url field." },
      { status: 400, headers: { "cache-control": "no-store" } },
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
