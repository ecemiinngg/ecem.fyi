const WINDOW_MS = 10 * 60 * 1000;
const MAX_HITS = 6;
const MAX_BROWSER_SCORES = 20;

const hits = new Map<string, number[]>();
const browserScores = new Map<string, number[]>();

function allow(store: Map<string, number[]>, ip: string, max: number): boolean {
  const now = Date.now();
  const recent = (store.get(ip) ?? []).filter((time) => now - time < WINDOW_MS);
  if (recent.length >= max) {
    store.set(ip, recent);
    return false;
  }
  recent.push(now);
  store.set(ip, recent);
  return true;
}

export function allowScan(ip: string): boolean {
  return allow(hits, ip, MAX_HITS);
}

export function allowBrowserScore(ip: string): boolean {
  return allow(browserScores, ip, MAX_BROWSER_SCORES);
}

export function clientIp(request: Request): string {
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) {
    const first = forwarded.split(",")[0]?.trim();
    if (first) return first;
  }
  return request.headers.get("x-real-ip")?.trim() || "unknown";
}
