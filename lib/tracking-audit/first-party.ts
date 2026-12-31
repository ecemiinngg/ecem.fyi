import { resolveCname } from "node:dns/promises";
import { isGoogleTagHost, sameSite } from "./hosts";
import type { FirstPartyShape, ScanFacts } from "./types";

function hostFromUrl(value: string): string | null {
  try {
    return new URL(value).hostname.toLowerCase();
  } catch {
    return null;
  }
}

export async function classifyFirstParty(facts: ScanFacts): Promise<FirstPartyShape> {
  const candidateHosts = [
    ...facts.hits
      .filter((hit) => hit.vendor === "ga4" || hit.vendor === "gtm" || hit.vendor === "gtag")
      .map((hit) => hit.host),
    ...facts.html.gtmScriptHosts,
    ...facts.html.gtagScriptHosts,
    ...facts.containers.flatMap((container) =>
      container.transportUrls.map((url) => hostFromUrl(url) ?? ""),
    ),
  ].filter(Boolean);

  const firstPartyHost = candidateHosts.find(
    (host) => sameSite(facts.hostname, host) && !isGoogleTagHost(host),
  );
  const googleHost = candidateHosts.find((host) => isGoogleTagHost(host));

  if (firstPartyHost) {
    const transport = facts.containers
      .flatMap((container) => container.transportUrls)
      .find((url) => hostFromUrl(url) === firstPartyHost);
    let path = "";
    if (transport) {
      try {
        path = new URL(transport).pathname;
      } catch {
        path = "";
      }
    }
    const hitPath = facts.hits.find((hit) => hit.host === firstPartyHost)?.path ?? path;
    const sameOrigin =
      firstPartyHost === facts.hostname ||
      firstPartyHost === `www.${facts.hostname}` ||
      facts.hostname === `www.${firstPartyHost}`;

    if (sameOrigin && hitPath && hitPath !== "/" && !hitPath.endsWith("/gtm.js") && !hitPath.includes("/gtag/js")) {
      return {
        kind: "same-origin-path",
        host: firstPartyHost,
        cnameTarget: null,
        note: `Measurement traffic used a path on ${firstPartyHost} (${hitPath}). A same-origin path is the setup Safari is least likely to cap.`,
      };
    }

    let cnameTarget: string | null = null;
    try {
      const cnames = await resolveCname(firstPartyHost);
      cnameTarget = cnames[0] ?? null;
    } catch {
      cnameTarget = null;
    }

    if (cnameTarget && isGoogleTagHost(cnameTarget.replace(/\.$/, ""))) {
      return {
        kind: "cname",
        host: firstPartyHost,
        cnameTarget,
        note: `${firstPartyHost} is a CNAME to ${cnameTarget}. Safari treats that as CNAME cloaking and caps the cookie at 7 days.`,
      };
    }

    if (sameOrigin) {
      return {
        kind: "same-origin-path",
        host: firstPartyHost,
        cnameTarget,
        note: `The tagging host matches the site host (${firstPartyHost}).`,
      };
    }

    return {
      kind: "first-party-subdomain",
      host: firstPartyHost,
      cnameTarget,
      note: cnameTarget
        ? `${firstPartyHost} is a first-party subdomain and a CNAME to ${cnameTarget}.`
        : `${firstPartyHost} is a first-party subdomain. Safari may still shorten cookies on a tagging subdomain.`,
    };
  }

  if (googleHost || candidateHosts.length > 0) {
    return {
      kind: "third-party",
      host: googleHost ?? candidateHosts[0] ?? null,
      cnameTarget: null,
      note: "Google tags and hits used a Google host, not a first-party host.",
    };
  }

  return {
    kind: "unknown",
    host: null,
    cnameTarget: null,
    note: "No Google tag host or collect endpoint was identified.",
  };
}
