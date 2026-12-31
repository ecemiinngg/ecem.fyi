import { assertPublicUrl, AuditInputError } from "./ssrf";

const MAX_BYTES = 1_500_000;
const MAX_REDIRECTS = 5;

export const SCAN_USER_AGENT =
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36";

export type PublicFetchResult = {
  finalUrl: string;
  status: number;
  body: string;
  setCookies: string[];
  contentType: string;
};

export async function fetchPublic(
  start: URL,
  timeoutMs: number,
): Promise<PublicFetchResult> {
  let current = start;
  const setCookies: string[] = [];
  const deadline = Date.now() + timeoutMs;

  for (let hop = 0; hop <= MAX_REDIRECTS; hop += 1) {
    await assertPublicUrl(current);
    const remaining = deadline - Date.now();
    if (remaining <= 0) throw new AuditInputError("The site took too long to respond.");

    const response = await fetch(current, {
      method: "GET",
      redirect: "manual",
      signal: AbortSignal.timeout(remaining),
      headers: {
        "user-agent": SCAN_USER_AGENT,
        accept: "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
      },
    });

    const cookieHeaders =
      typeof response.headers.getSetCookie === "function"
        ? response.headers.getSetCookie()
        : [];
    setCookies.push(...cookieHeaders);

    if ([301, 302, 303, 307, 308].includes(response.status)) {
      const location = response.headers.get("location");
      if (!location) {
        throw new AuditInputError("The site redirected without a destination.");
      }
      current = new URL(location, current);
      continue;
    }

    const contentType = response.headers.get("content-type") ?? "";
    const buffer = Buffer.from(await response.arrayBuffer());
    if (buffer.byteLength > MAX_BYTES) {
      throw new AuditInputError("The page is too large to scan.");
    }
    return {
      finalUrl: current.toString(),
      status: response.status,
      body: buffer.toString("utf8"),
      setCookies,
      contentType,
    };
  }

  throw new AuditInputError("The site redirected too many times.");
}

export async function fetchText(url: string, timeoutMs: number): Promise<string | null> {
  try {
    const response = await fetch(url, {
      method: "GET",
      redirect: "follow",
      signal: AbortSignal.timeout(timeoutMs),
      headers: { "user-agent": SCAN_USER_AGENT, accept: "*/*" },
    });
    if (!response.ok) return null;
    const buffer = Buffer.from(await response.arrayBuffer());
    if (buffer.byteLength > 2_000_000) return null;
    return buffer.toString("utf8");
  } catch {
    return null;
  }
}
