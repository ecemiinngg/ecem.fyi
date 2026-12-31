export type BlockedPageInput = {
  title: string | null;
  html: string;
  url: string;
  status: number | null;
  mitigated?: string | null;
};

const CHALLENGE_TITLE =
  /just a moment|bir dakika lütfen|bir dakika lutfen|attention required|access denied|security check/i;

const CHALLENGE_MARKERS =
  /performing security verification|güvenlik doğrulaması(?: yapılıyor)?|guvenlik dogrulamasi|kötü niyetli botlara|kotu niyetli botlara|you have been blocked|why have i been blocked|cf-browser-verification|challenge-platform|challenges\.cloudflare\.com|cf-mitigated|enable javascript and cookies to continue/i;

const HARD_BLOCK =
  /attention required|you have been blocked|why have i been blocked|sorry, you have been blocked/i;

export function blockedPageReason(input: BlockedPageInput): string | null {
  const title = input.title ?? "";
  const haystack = `${title}\n${input.html}\n${input.url}`;
  const challenged =
    Boolean(input.mitigated) ||
    /__cf_chl|cf_chl_/i.test(input.url) ||
    CHALLENGE_TITLE.test(title) ||
    CHALLENGE_MARKERS.test(haystack);

  if (!challenged) {
    const text = input.html
      .replace(/<script[\s\S]*?<\/script>/gi, " ")
      .replace(/<style[\s\S]*?<\/style>/gi, " ")
      .replace(/<[^>]+>/g, " ")
      .replace(/\s+/g, " ")
      .trim();
    const empty =
      text.length < 20 &&
      input.html.length < 1_500 &&
      !/GTM-[A-Z0-9]+|googletagmanager\.com|fbq\s*\(/i.test(input.html);
    if (empty && (input.status == null || input.status >= 400)) {
      return "The scan loaded an empty page, so tag and consent results are not detectable.";
    }
    return null;
  }

  if (HARD_BLOCK.test(haystack) || /attention required/i.test(title)) {
    return "The site blocked this scan with a bot-protection page, so the shop never loaded. Tag and consent results are not detectable. Use Scan in your own browser on this page to measure the shop from your own session.";
  }

  return "The site returned a bot-protection challenge, so the shop never loaded. Tag and consent results are not detectable. Use Scan in your own browser on this page to measure the shop from your own session.";
}
