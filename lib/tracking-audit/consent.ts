import type { Frame, Page } from "puppeteer-core";
import { detectCmp } from "./parse";

const ACCEPT_SELECTORS = [
  "#onetrust-accept-btn-handler",
  "#accept-recommended-btn-handler",
  "#CybotCookiebotDialogBodyLevelButtonLevelOptinAllowAll",
  "#CybotCookiebotDialogBodyButtonAccept",
  "#didomi-notice-agree-button",
  "[data-testid='uc-accept-all-button']",
  "#uc-btn-accept-banner",
  ".iubenda-cs-accept-btn",
  "#iubenda-cs-banner .iubenda-cs-accept-btn",
  ".cmplz-accept",
  ".cky-btn-accept",
  "[data-cky-tag='accept-button']",
  ".osano-cm-accept-all",
  "#truste-consent-button",
  ".truste-button1",
  ".qc-cmp2-summary-buttons button[mode='primary']",
  "button.fc-cta-consent",
  ".fc-cta-consent",
  "#tarteaucitronPersonalize2",
  "[data-tid='banner-accept']",
  "#cookieseal-banner-accept",
  "#cookieseal-banner-accept-all",
];

const CMP_FROM_PAGE = `
(() => {
  const html = document.documentElement ? document.documentElement.outerHTML : "";
  const signatures = [
    ["OneTrust", /cdn\\.cookielaw\\.org|optanon|onetrust/i],
    ["Cookiebot", /consent\\.cookiebot\\.com|cookiebot/i],
    ["CookieYes", /cookieyes\\.com|cookieyes/i],
    ["Osano", /osano\\.com|osano/i],
    ["Termly", /termly\\.io|termly/i],
    ["Didomi", /didomi|sdk\\.privacy-center\\.org/i],
    ["Usercentrics", /usercentrics/i],
    ["Quantcast Choice", /quantcast\\.mgr\\.consensu\\.org|quantcast choice/i],
    ["TrustArc", /trustarc\\.com|truste\\.com/i],
    ["iubenda", /iubenda/i],
    ["Complianz", /complianz/i],
    ["Google Funding Choices", /fundingchoicesmessages\\.google\\.com|googlefc|fc-consent-root/i],
    ["Efilli", /efilli|efilli-layout/i],
    ["CookieSeal", /cookieseal|cookie-seal|assets\\.cookieseal\\.com/i],
  ];
  for (const [name, pattern] of signatures) {
    if (pattern.test(html) || pattern.test(location.href)) return name;
  }
  return null;
})()
`;

type ConsentUi = {
  cmp: string | null;
  bannerFound: boolean;
  acceptLabel: string | null;
};

function consentUiScript(): string {
  return `(() => {
    const acceptSelectors = ${JSON.stringify(ACCEPT_SELECTORS)};
    const reject = /reject|decline|deny|manage|settings|preferences|customize|customise|necessary only|only necessary|reddet|ayar|tercih|yönet|yonet|sadece gerekli/i;
    const accept = /accept all|allow all|accept cookies|accept and close|i agree|agree and|kabul et|tümünü kabul|tumunu kabul|hepsini kabul|çerezleri kabul|cerezleri kabul|onayla|kabul ediyorum|^accept$|^agree$|^allow$/i;
    const preferAll = /accept all|allow all|tümünü kabul|tumunu kabul|hepsini kabul|çerezleri kabul|cerezleri kabul/i;

    const visible = (element) => {
      const style = window.getComputedStyle(element);
      const rect = element.getBoundingClientRect();
      return style.display !== "none" && style.visibility !== "hidden" && rect.width > 0 && rect.height > 0;
    };

    const roots = [];
    const walk = (root) => {
      roots.push(root);
      const nodes = root.querySelectorAll ? root.querySelectorAll("*") : [];
      for (const node of nodes) {
        if (node.shadowRoot) walk(node.shadowRoot);
      }
    };
    walk(document);

    const labelOf = (element) => (element.innerText || element.value || element.getAttribute("aria-label") || element.textContent || "").replace(/\\s+/g, " ").trim();
    const innermost = (element, label) => {
      const children = element.querySelectorAll ? element.querySelectorAll("button, a, [role='button'], div, span") : [];
      for (const child of children) {
        if (child === element) continue;
        const childLabel = labelOf(child);
        if (childLabel && childLabel.length <= 48 && childLabel === label) return false;
      }
      return true;
    };

    let bannerFound = false;
    let acceptLabel = null;
    for (const root of roots) {
      for (const selector of acceptSelectors) {
        const button = root.querySelector(selector);
        if (button && visible(button)) {
          bannerFound = true;
          acceptLabel = labelOf(button).slice(0, 80) || selector;
          return { bannerFound, acceptLabel };
        }
      }
      const candidates = root.querySelectorAll("button, a, [role='button'], input[type='button'], input[type='submit'], div, span");
      for (const candidate of candidates) {
        const label = labelOf(candidate);
        if (!label || label.length > 48 || reject.test(label) || !accept.test(label) || !visible(candidate) || !innermost(candidate, label)) continue;
        bannerFound = true;
        if (!acceptLabel || (preferAll.test(label) && !preferAll.test(acceptLabel))) acceptLabel = label;
      }
      const banner = root.querySelector("[id*='cookie' i], [class*='cookie' i], [id*='consent' i], [class*='consent' i], [aria-label*='cookie' i], [aria-label*='consent' i], efilli-layout-dynamic, #cookieseal-banner, #onetrust-banner-sdk");
      if (banner && (visible(banner) || (banner.shadowRoot && banner.shadowRoot.textContent && banner.shadowRoot.textContent.trim()))) bannerFound = true;
    }
    return { bannerFound, acceptLabel };
  })()`;
}

function clickScript(): string {
  return `(() => {
    const acceptSelectors = ${JSON.stringify(ACCEPT_SELECTORS)};
    const reject = /reject|decline|deny|manage|settings|preferences|customize|customise|necessary only|only necessary|reddet|ayar|tercih|yönet|yonet|sadece gerekli/i;
    const accept = /accept all|allow all|accept cookies|accept and close|i agree|agree and|kabul et|tümünü kabul|tumunu kabul|hepsini kabul|çerezleri kabul|cerezleri kabul|onayla|kabul ediyorum|^accept$|^agree$|^allow$/i;
    const visible = (element) => {
      const style = window.getComputedStyle(element);
      const rect = element.getBoundingClientRect();
      return style.display !== "none" && style.visibility !== "hidden" && rect.width > 0 && rect.height > 0;
    };
    const roots = [];
    const walk = (root) => {
      roots.push(root);
      const nodes = root.querySelectorAll ? root.querySelectorAll("*") : [];
      for (const node of nodes) {
        if (node.shadowRoot) walk(node.shadowRoot);
      }
    };
    walk(document);
    const preferAll = /accept all|allow all|tümünü kabul|tumunu kabul|hepsini kabul|çerezleri kabul|cerezleri kabul/i;
    const labelOf = (element) => (element.innerText || element.value || element.getAttribute("aria-label") || element.textContent || "").replace(/\\s+/g, " ").trim();
    const innermost = (element, label) => {
      const children = element.querySelectorAll ? element.querySelectorAll("button, a, [role='button'], div, span") : [];
      for (const child of children) {
        if (child === element) continue;
        const childLabel = labelOf(child);
        if (childLabel && childLabel.length <= 48 && childLabel === label) return false;
      }
      return true;
    };
    const click = (element) => {
      element.click();
      return labelOf(element).slice(0, 80) || "Accept";
    };
    for (const root of roots) {
      for (const selector of acceptSelectors) {
        const button = root.querySelector(selector);
        if (button && visible(button)) return click(button);
      }
    }
    let chosen = null;
    let chosenLabel = null;
    for (const root of roots) {
      const candidates = root.querySelectorAll("button, a, [role='button'], input[type='button'], input[type='submit'], div, span");
      for (const candidate of candidates) {
        const label = labelOf(candidate);
        if (!label || label.length > 48 || reject.test(label) || !accept.test(label) || !visible(candidate) || !innermost(candidate, label)) continue;
        if (!chosen || (preferAll.test(label) && !preferAll.test(chosenLabel || ""))) {
          chosen = candidate;
          chosenLabel = label;
        }
      }
    }
    return chosen ? click(chosen) : null;
  })()`;
}

async function readFrame(frame: Frame): Promise<ConsentUi> {
  try {
    const cmp = (await frame.evaluate(CMP_FROM_PAGE)) as string | null;
    const ui = (await frame.evaluate(consentUiScript())) as { bannerFound: boolean; acceptLabel: string | null };
    return { cmp, bannerFound: ui.bannerFound || Boolean(ui.acceptLabel), acceptLabel: ui.acceptLabel };
  } catch {
    return { cmp: null, bannerFound: false, acceptLabel: null };
  }
}

export async function inspectConsentUi(page: Page, html: string): Promise<ConsentUi> {
  const frames = page.frames();
  const readings = await Promise.all(frames.map((frame) => readFrame(frame)));
  const cmp =
    detectCmp(html) ??
    readings.map((reading) => reading.cmp).find((name) => Boolean(name)) ??
    null;
  const acceptLabel = readings.map((reading) => reading.acceptLabel).find((label) => Boolean(label)) ?? null;
  const bannerFound = Boolean(cmp) || readings.some((reading) => reading.bannerFound) || Boolean(acceptLabel);
  return { cmp, bannerFound, acceptLabel };
}

export async function clickConsentAccept(page: Page): Promise<string | null> {
  for (const frame of page.frames()) {
    try {
      const label = (await frame.evaluate(clickScript())) as string | null;
      if (label) return label;
    } catch {
      // Cross-origin frames that block evaluation are skipped.
    }
  }
  return null;
}

export async function waitForConsentUi(page: Page, html: string, timeoutMs: number): Promise<ConsentUi> {
  const started = Date.now();
  let latest = await inspectConsentUi(page, html);
  while (!latest.acceptLabel && Date.now() - started < timeoutMs) {
    await new Promise((resolve) => setTimeout(resolve, 400));
    latest = await inspectConsentUi(page, await page.content().catch(() => html));
  }
  return latest;
}
