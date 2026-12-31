const MULTI_PART_SUFFIXES = new Set([
  "ac.uk",
  "co.in",
  "co.jp",
  "co.kr",
  "co.nz",
  "co.uk",
  "co.za",
  "com.ar",
  "com.au",
  "com.br",
  "com.hk",
  "com.mx",
  "com.sg",
  "com.tr",
  "com.tw",
  "ne.jp",
  "or.jp",
  "org.uk",
]);

const GOOGLE_TAG_HOSTS = [
  "googletagmanager.com",
  "google-analytics.com",
  "analytics.google.com",
  "googleadservices.com",
  "googleads.g.doubleclick.net",
  "doubleclick.net",
  "googlesyndication.com",
  "google.com",
];

export function registrableDomain(hostname: string): string {
  const host = hostname.replace(/\.$/, "").toLowerCase();
  const parts = host.split(".").filter(Boolean);
  if (parts.length <= 2) return host;
  const lastTwo = parts.slice(-2).join(".");
  if (MULTI_PART_SUFFIXES.has(lastTwo) && parts.length >= 3) {
    return parts.slice(-3).join(".");
  }
  return lastTwo;
}

export function sameSite(pageHost: string, otherHost: string): boolean {
  const page = registrableDomain(pageHost);
  const other = registrableDomain(otherHost);
  return page.length > 0 && page === other;
}

export function isGoogleTagHost(hostname: string): boolean {
  const host = hostname.replace(/\.$/, "").toLowerCase();
  return GOOGLE_TAG_HOSTS.some(
    (suffix) => host === suffix || host.endsWith(`.${suffix}`),
  );
}

export function hostOf(url: string, base?: string): string | null {
  try {
    return new URL(url, base).hostname.toLowerCase();
  } catch {
    return null;
  }
}

export function unique(values: string[]): string[] {
  return [...new Set(values.filter(Boolean))];
}
