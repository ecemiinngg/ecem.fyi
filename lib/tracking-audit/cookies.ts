import { cookieFamily } from "./parse";
import type { CookieRecord, CookieSource, FirstPartyShape } from "./types";
import { TEST_GCLID } from "./types";

export type RawCookie = {
  name: string;
  value: string;
  domain: string;
  path: string;
  httpOnly: boolean;
  secure: boolean;
  sameSite: string | null;
  expires: number | null;
  source: CookieSource;
};

export function lifetimeDays(expires: number | null, now = Date.now()): number | null {
  if (expires == null || expires < 0) return null;
  const ms = expires > 1e12 ? expires : expires * 1000;
  return Math.round(((ms - now) / 86_400_000) * 10) / 10;
}

export function safariEstimate(
  source: CookieSource,
  httpOnly: boolean,
  lifetime: number | null,
  firstParty: FirstPartyShape,
): { days: number | null; note: string } {
  if (source === "document.cookie") {
    return {
      days: lifetime == null ? 7 : Math.min(lifetime, 7),
      note: "Written by JavaScript. Safari ITP caps script-written cookies at 7 days.",
    };
  }
  if (firstParty.kind === "cname") {
    return {
      days: lifetime == null ? 7 : Math.min(lifetime, 7),
      note: "The tagging host is a CNAME. Safari treats CNAME cloaking as a tracker and caps the cookie at 7 days.",
    };
  }
  if (source === "set-cookie" && httpOnly) {
    return {
      days: lifetime,
      note: "Set by the server as HttpOnly. Safari does not apply the 7-day script cap to this cookie.",
    };
  }
  if (source === "set-cookie") {
    return {
      days: lifetime,
      note: "Set by a Set-Cookie header and readable by script. Safari may still shorten it if the host looks like a tracker.",
    };
  }
  return {
    days: lifetime == null ? 7 : Math.min(lifetime, 7),
    note: "The writer was not confirmed. Treat the Safari lifetime as 7 days until a server-set cookie is confirmed.",
  };
}

export function toCookieRecord(
  cookie: RawCookie,
  firstParty: FirstPartyShape,
  now = Date.now(),
): CookieRecord | null {
  const family = cookieFamily(cookie.name);
  if (!family) return null;
  const days = lifetimeDays(cookie.expires, now);
  const safari = safariEstimate(cookie.source, cookie.httpOnly, days, firstParty);
  return {
    name: cookie.name,
    family,
    domain: cookie.domain,
    path: cookie.path || "/",
    httpOnly: cookie.httpOnly,
    secure: cookie.secure,
    sameSite: cookie.sameSite,
    expiresAt:
      cookie.expires && cookie.expires > 0
        ? new Date((cookie.expires > 1e12 ? cookie.expires : cookie.expires * 1000)).toISOString()
        : null,
    lifetimeDays: days,
    source: cookie.source,
    safariCapDays: safari.days,
    safariNote: safari.note,
    holdsTestGclid: cookie.value.includes(TEST_GCLID),
  };
}

export function parseSetCookie(header: string, fallbackDomain: string): RawCookie | null {
  const parts = header.split(";").map((part) => part.trim());
  const [nameValue, ...attrs] = parts;
  if (!nameValue || !nameValue.includes("=")) return null;
  const eq = nameValue.indexOf("=");
  const name = nameValue.slice(0, eq).trim();
  const value = nameValue.slice(eq + 1).trim();
  if (!name) return null;

  let domain = fallbackDomain;
  let path = "/";
  let httpOnly = false;
  let secure = false;
  let sameSite: string | null = null;
  let expires: number | null = null;

  for (const attr of attrs) {
    const [rawKey, ...rest] = attr.split("=");
    const key = rawKey.trim().toLowerCase();
    const val = rest.join("=").trim();
    if (key === "domain" && val) domain = val.replace(/^\./, "");
    if (key === "path" && val) path = val;
    if (key === "httponly") httpOnly = true;
    if (key === "secure") secure = true;
    if (key === "samesite" && val) sameSite = val;
    if (key === "max-age" && val) {
      const seconds = Number(val);
      if (Number.isFinite(seconds)) expires = Date.now() / 1000 + seconds;
    }
    if (key === "expires" && val) {
      const time = Date.parse(val);
      if (!Number.isNaN(time)) expires = time / 1000;
    }
  }

  return {
    name,
    value,
    domain,
    path,
    httpOnly,
    secure,
    sameSite,
    expires,
    source: "set-cookie",
  };
}
