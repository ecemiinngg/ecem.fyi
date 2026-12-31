import { lookup } from "node:dns/promises";
import { BlockList, isIP } from "node:net";

const blocked = new BlockList();
blocked.addSubnet("0.0.0.0", 8, "ipv4");
blocked.addSubnet("10.0.0.0", 8, "ipv4");
blocked.addSubnet("100.64.0.0", 10, "ipv4");
blocked.addSubnet("127.0.0.0", 8, "ipv4");
blocked.addSubnet("169.254.0.0", 16, "ipv4");
blocked.addSubnet("172.16.0.0", 12, "ipv4");
blocked.addSubnet("192.0.0.0", 24, "ipv4");
blocked.addSubnet("192.0.2.0", 24, "ipv4");
blocked.addSubnet("192.168.0.0", 16, "ipv4");
blocked.addSubnet("198.51.100.0", 24, "ipv4");
blocked.addSubnet("203.0.113.0", 24, "ipv4");
blocked.addSubnet("224.0.0.0", 4, "ipv4");
blocked.addSubnet("240.0.0.0", 4, "ipv4");
blocked.addAddress("255.255.255.255", "ipv4");
blocked.addSubnet("::", 128, "ipv6");
blocked.addSubnet("::1", 128, "ipv6");
blocked.addSubnet("fc00::", 7, "ipv6");
blocked.addSubnet("fe80::", 10, "ipv6");
blocked.addSubnet("ff00::", 8, "ipv6");

const hostCache = new Map<string, { ok: boolean; expires: number }>();

export class AuditInputError extends Error {
  status = 400;
  constructor(message: string) {
    super(message);
    this.name = "AuditInputError";
  }
}

function allowLocalForTests(): boolean {
  return process.env.TRACKING_AUDIT_ALLOW_LOCAL === "1" && process.env.VERCEL !== "1";
}

export function isPrivateAddress(address: string): boolean {
  const mapped = address.toLowerCase().startsWith("::ffff:")
    ? address.slice(7)
    : address;
  const version = isIP(mapped);
  if (version === 4) return blocked.check(mapped, "ipv4");
  if (version === 6) return blocked.check(mapped, "ipv6");
  return true;
}

function hostnameBlocked(hostname: string): boolean {
  const host = hostname.replace(/\.$/, "").toLowerCase();
  if (!host) return true;
  if (host === "localhost" || host === "metadata" || host === "metadata.google.internal") {
    return true;
  }
  if (
    host.endsWith(".localhost") ||
    host.endsWith(".local") ||
    host.endsWith(".internal") ||
    host.endsWith(".localdomain")
  ) {
    return true;
  }
  if (/^\d+$/.test(host) || /^0x[0-9a-f]+$/i.test(host)) return true;
  return false;
}

export function normalizeInputUrl(raw: string): URL {
  const trimmed = raw.trim();
  if (!trimmed) throw new AuditInputError("Enter a domain or URL.");
  if (trimmed.length > 2000) throw new AuditInputError("That URL is too long.");
  const withScheme = /^[a-zA-Z][a-zA-Z0-9+.-]*:/.test(trimmed)
    ? trimmed
    : `https://${trimmed}`;
  let url: URL;
  try {
    url = new URL(withScheme);
  } catch {
    throw new AuditInputError("Enter a valid domain or URL.");
  }
  if (url.protocol !== "http:" && url.protocol !== "https:") {
    throw new AuditInputError("Only http and https URLs can be scanned.");
  }
  if (url.username || url.password) {
    throw new AuditInputError("URLs with a username or password are not scanned.");
  }
  if (url.port && url.port !== "80" && url.port !== "443") {
    throw new AuditInputError("Only ports 80 and 443 can be scanned.");
  }
  return url;
}

export async function assertPublicUrl(url: URL): Promise<void> {
  if (url.protocol !== "http:" && url.protocol !== "https:") {
    throw new AuditInputError("Only http and https URLs can be scanned.");
  }
  const hostname = url.hostname.replace(/^\[|\]$/g, "");
  if (allowLocalForTests() && (hostname === "localhost" || hostname === "127.0.0.1")) {
    return;
  }
  if (hostnameBlocked(hostname)) {
    throw new AuditInputError("That host cannot be scanned.");
  }
  if (isIP(hostname)) {
    if (isPrivateAddress(hostname)) {
      throw new AuditInputError("Private and internal addresses cannot be scanned.");
    }
    return;
  }

  const cached = hostCache.get(hostname);
  if (cached && cached.expires > Date.now()) {
    if (!cached.ok) throw new AuditInputError("That host cannot be scanned.");
    return;
  }

  let addresses: { address: string }[];
  try {
    addresses = await lookup(hostname, { all: true, verbatim: true });
  } catch {
    throw new AuditInputError("That host could not be resolved.");
  }
  if (addresses.length === 0) {
    throw new AuditInputError("That host could not be resolved.");
  }
  const ok = addresses.every((entry) => !isPrivateAddress(entry.address));
  hostCache.set(hostname, { ok, expires: Date.now() + 30_000 });
  if (!ok) {
    throw new AuditInputError("Private and internal addresses cannot be scanned.");
  }
}

export async function resolvePublicUrl(raw: string): Promise<URL> {
  const url = normalizeInputUrl(raw);
  await assertPublicUrl(url);
  return url;
}

export async function assertPublicRequestUrl(raw: string): Promise<void> {
  let url: URL;
  try {
    url = new URL(raw);
  } catch {
    throw new AuditInputError("Blocked a request with an invalid URL.");
  }
  if (url.protocol === "data:" || url.protocol === "blob:" || url.protocol === "about:") {
    return;
  }
  await assertPublicUrl(url);
}
