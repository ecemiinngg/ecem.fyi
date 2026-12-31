import { blockedPageReason } from "./blocked";
import { clickConsentAccept, waitForConsentUi } from "./consent";
import { toCookieRecord, type RawCookie } from "./cookies";
import { inspectContainers } from "./gtm-container";
import { classifyHit, extractHtmlSignals } from "./parse";
import { assertPublicRequestUrl } from "./ssrf";
import type {
  ConsentObservation,
  CookieRecord,
  CookieSource,
  FirstPartyShape,
  HitRecord,
  ScanFacts,
} from "./types";
import { TEST_GCLID } from "./types";

const UNKNOWN_SHAPE: FirstPartyShape = {
  kind: "unknown",
  host: null,
  cnameTarget: null,
  note: "No Google tag host or collect endpoint was identified.",
};

let browserBusy = false;

export function isBrowserBusy(): boolean {
  return browserBusy;
}

async function readPostData(request: {
  postData(): string | undefined;
  hasPostData(): boolean;
  fetchPostData(): Promise<string | undefined>;
}): Promise<string | undefined> {
  const immediate = request.postData();
  if (immediate) return immediate;
  if (!request.hasPostData()) return undefined;
  try {
    return await request.fetchPostData();
  } catch {
    return undefined;
  }
}

function consentNote(bannerFound: boolean, cmp: string | null, acceptLabel: string | null): string {
  if (!bannerFound) {
    return "No consent banner was found, so the scan recorded one page view and did not click Accept.";
  }
  if (!acceptLabel) {
    return `${cmp ?? "A consent banner"} was found, but Accept could not be clicked. Post-consent checks are not detectable.`;
  }
  return `${cmp ?? "A consent banner"} was found. The scan recorded the page before consent, clicked "${acceptLabel}", and recorded the page again.`;
}

async function settle(page: { waitForNetworkIdle(options: { idleTime: number; timeout: number }): Promise<void> }) {
  try {
    await page.waitForNetworkIdle({ idleTime: 800, timeout: 5_000 });
  } catch {
    // Some sites keep a connection open. The checks still run on what loaded.
  }
}

async function waitForMeasurementHit(
  hits: HitRecord[],
  since: number,
  timeoutMs: number,
) {
  const started = Date.now();
  while (Date.now() - started < timeoutMs) {
    const seen = hits.slice(since).some((hit) => hit.vendor === "ga4" || hit.vendor === "google-ads" || hit.vendor === "meta");
    if (seen) return;
    await new Promise((resolve) => setTimeout(resolve, 250));
  }
}

async function readConsentDefault(page: {
  evaluate<T>(fn: () => T): Promise<T>;
}): Promise<boolean | null> {
  return page.evaluate(() => {
    const dataLayer = (window as unknown as { dataLayer?: unknown }).dataLayer;
    if (!Array.isArray(dataLayer)) return null;
    for (const entry of dataLayer) {
      const values = Array.isArray(entry)
        ? entry
        : entry && typeof entry === "object"
          ? Object.values(entry as Record<string, unknown>)
          : [];
      const text = JSON.stringify(entry);
      if (
        (values[0] === "consent" && values[1] === "default") ||
        text.includes('"consent","default"') ||
        text.includes("consent default")
      ) {
        if (/denied/.test(text) && !/granted/.test(text)) return true;
        if (/granted/.test(text)) return false;
      }
    }
    return null;
  });
}

async function snapshotCookies(
  page: { evaluate<T>(fn: () => T): Promise<T> },
  browser: { cookies(): Promise<Array<{
    name: string;
    value: string;
    domain: string;
    path?: string;
    httpOnly?: boolean;
    secure?: boolean;
    sameSite?: string;
    expires?: number;
  }>> },
  setCookieNames: Set<string>,
): Promise<CookieRecord[]> {
  const documentCookie = await page.evaluate(() => document.cookie);
  const browserCookies = await browser.cookies();
  const jsNames = new Set(
    documentCookie
      .split(";")
      .map((part) => part.split("=")[0]?.trim())
      .filter(Boolean),
  );
  const rawCookies: RawCookie[] = browserCookies.map((cookie) => {
    let source: CookieSource = "unknown";
    if (cookie.httpOnly || setCookieNames.has(cookie.name)) source = "set-cookie";
    else if (jsNames.has(cookie.name)) source = "document.cookie";
    return {
      name: cookie.name,
      value: cookie.value,
      domain: cookie.domain,
      path: cookie.path || "/",
      httpOnly: Boolean(cookie.httpOnly),
      secure: Boolean(cookie.secure),
      sameSite: cookie.sameSite ?? null,
      expires: cookie.expires ?? null,
      source,
    };
  });
  return rawCookies
    .map((cookie) => toCookieRecord(cookie, UNKNOWN_SHAPE))
    .filter((cookie) => cookie !== null);
}

function withTestGclid(url: URL): URL {
  const next = new URL(url.toString());
  next.searchParams.set("gclid", TEST_GCLID);
  return next;
}

function chromeMajor(version: string): string {
  return version.match(/(\d+)\./)?.[1] ?? "131";
}

function platformFromUserAgent(userAgent: string): {
  platform: string;
  platformVersion: string;
  navigatorPlatform: string;
} {
  if (/Windows/i.test(userAgent)) {
    return { platform: "Windows", platformVersion: "15.0.0", navigatorPlatform: "Win32" };
  }
  if (/Mac OS X|Macintosh/i.test(userAgent)) {
    return { platform: "macOS", platformVersion: "14.0.0", navigatorPlatform: "MacIntel" };
  }
  return { platform: "Linux", platformVersion: "6.5.0", navigatorPlatform: "Linux x86_64" };
}

async function applyBrowserProfile(
  page: {
    setUserAgent(options: {
      userAgent: string;
      platform?: string;
      userAgentMetadata?: {
        brands: { brand: string; version: string }[];
        fullVersionList?: { brand: string; version: string }[];
        fullVersion: string;
        platform: string;
        platformVersion: string;
        architecture: string;
        model: string;
        mobile: boolean;
      };
    }): Promise<void>;
    setExtraHTTPHeaders(headers: Record<string, string>): Promise<void>;
    emulateTimezone(timezone: string): Promise<void>;
    evaluateOnNewDocument(fn: () => void): Promise<unknown>;
    createCDPSession(): Promise<{ send(method: string, params?: Record<string, string>): Promise<unknown> }>;
  },
  browser: { version(): Promise<string>; userAgent(): Promise<string> },
) {
  const version = await browser.version();
  const major = chromeMajor(version);
  const fullVersion = version.match(/\d+\.\d+\.\d+\.\d+/)?.[0] ?? `${major}.0.0.0`;
  const rawUserAgent = (await browser.userAgent()).replace(/HeadlessChrome\//g, "Chrome/");
  const platform = platformFromUserAgent(rawUserAgent);
  const brands = [
    { brand: "Google Chrome", version: major },
    { brand: "Chromium", version: major },
    { brand: "Not_A Brand", version: "24" },
  ];
  await page.setUserAgent({
    userAgent: rawUserAgent,
    platform: platform.navigatorPlatform,
    userAgentMetadata: {
      brands,
      fullVersionList: [
        { brand: "Google Chrome", version: fullVersion },
        { brand: "Chromium", version: fullVersion },
        { brand: "Not_A Brand", version: "10.0.0.0" },
      ],
      fullVersion,
      platform: platform.platform,
      platformVersion: platform.platformVersion,
      architecture: "x86",
      model: "",
      mobile: false,
    },
  });
  await page.setExtraHTTPHeaders({
    "Accept-Language": "tr-TR,tr;q=0.9,en-US;q=0.8,en;q=0.7",
  });
  await page.emulateTimezone("Europe/Istanbul");
  try {
    const session = await page.createCDPSession();
    await session.send("Emulation.setLocaleOverride", { locale: "tr-TR" });
  } catch {
    // Locale override is best-effort. Accept-Language and navigator.language still apply.
  }
  await page.evaluateOnNewDocument(() => {
    Object.defineProperty(navigator, "language", { get: () => "tr-TR" });
    Object.defineProperty(navigator, "languages", { get: () => ["tr-TR", "tr", "en-US", "en"] });
    Object.defineProperty(Navigator.prototype, "webdriver", { get: () => undefined });
    const chromeWindow = window as unknown as { chrome?: { runtime?: unknown } };
    if (!chromeWindow.chrome) chromeWindow.chrome = { runtime: {} };
  });
}

async function launchBrowser() {
  const puppeteer = await import("puppeteer-core");
  const onServerless = Boolean(process.env.VERCEL || process.env.AWS_LAMBDA_FUNCTION_NAME);

  if (onServerless) {
    const chromium = (await import("@sparticuz/chromium")).default;
    chromium.setGraphicsMode = false;
    return puppeteer.default.launch({
      args: await puppeteer.default.defaultArgs({
        args: [
          ...chromium.args,
          "--lang=tr-TR",
          "--disable-blink-features=AutomationControlled",
        ],
        headless: "shell",
      }),
      defaultViewport: {
        width: 1366,
        height: 768,
        deviceScaleFactor: 1,
        hasTouch: false,
        isLandscape: true,
        isMobile: false,
      },
      executablePath: await chromium.executablePath(),
      headless: "shell",
    });
  }

  const executablePath = process.env.CHROME_PATH || "/usr/bin/google-chrome";
  return puppeteer.default.launch({
    executablePath,
    headless: true,
    args: [
      "--no-sandbox",
      "--disable-setuid-sandbox",
      "--disable-dev-shm-usage",
      "--disable-gpu",
      "--lang=tr-TR",
      "--window-size=1366,768",
      "--disable-blink-features=AutomationControlled",
    ],
    defaultViewport: { width: 1366, height: 768 },
  });
}

export async function scanBrowser(url: URL): Promise<ScanFacts> {
  if (browserBusy) {
    throw new Error("browser-busy");
  }
  browserBusy = true;
  const started = Date.now();
  let browser: Awaited<ReturnType<typeof launchBrowser>> | undefined;

  try {
    browser = await launchBrowser();
    const page = await browser.newPage();
    await applyBrowserProfile(page, browser);
    await page.setRequestInterception(true);

    const hits: HitRecord[] = [];
    const setCookieNames = new Set<string>();
    let httpStatus: number | null = null;
    let challengeHeader: string | null = null;

    page.on("request", (request) => {
      void (async () => {
        try {
          const requestUrl = request.url();
          if (
            requestUrl.startsWith("data:") ||
            requestUrl.startsWith("blob:") ||
            requestUrl.startsWith("about:")
          ) {
            await request.continue();
            return;
          }
          await assertPublicRequestUrl(requestUrl);
          const hit = classifyHit(requestUrl, await readPostData(request));
          if (hit) hits.push(hit);
          await request.continue();
        } catch {
          try {
            await request.abort();
          } catch {
            // The request may already have been handled.
          }
        }
      })();
    });

    page.on("response", (response) => {
      const headers = response.headers();
      const raw = headers["set-cookie"];
      if (raw) {
        for (const line of raw.split("\n")) {
          const name = line.split("=")[0]?.trim();
          if (name) setCookieNames.add(name);
        }
      }
      if (response.request().isNavigationRequest() && response.frame() === page.mainFrame()) {
        httpStatus = response.status();
        challengeHeader = headers["cf-mitigated"] ?? null;
      }
    });

    const target = withTestGclid(url);
    const navigation = await page.goto(target.toString(), {
      waitUntil: "domcontentloaded",
      timeout: 12_000,
    });
    const rawHtml = navigation ? await navigation.text().catch(() => "") : "";
    await settle(page);

    const readBlock = async () =>
      blockedPageReason({
        title: await page.title().catch(() => null),
        html: await page.content().catch(() => rawHtml),
        url: page.url(),
        status: httpStatus,
        mitigated: challengeHeader,
      });

    let blockedReason = await readBlock();
    if (blockedReason) {
      const deadline = Date.now() + 18_000;
      while (blockedReason && Date.now() < deadline) {
        await new Promise((resolve) => setTimeout(resolve, 500));
        blockedReason = await readBlock();
      }
    }

    if (blockedReason) {
      const finalUrl = page.url();
      await assertPublicRequestUrl(finalUrl);
      const htmlSource = await page.content().catch(() => rawHtml);
      const title = await page.title().catch(() => null);
      const hostname = new URL(finalUrl).hostname;
      const cookies = await snapshotCookies(page, browser, setCookieNames);
      const html = extractHtmlSignals(htmlSource || rawHtml, finalUrl);
      const consent: ConsentObservation = {
        bannerFound: false,
        cmp: null,
        acceptClicked: false,
        acceptLabel: null,
        note: blockedReason,
        before: { hits: hits.slice(), cookies },
        after: null,
      };
      return {
        mode: "browser",
        requestedUrl: url.toString(),
        finalUrl,
        hostname,
        title: title || null,
        httpStatus,
        gclidTested: true,
        gclidSurvived: false,
        html,
        containers: [],
        cookies,
        hits: hits.slice(),
        firstParty: UNKNOWN_SHAPE,
        observedConsentDenied: null,
        consent,
        notes: [
          "The page was loaded in a browser with a test gclid.",
          blockedReason,
        ],
        degradedReason: blockedReason,
        pageBlocked: true,
        visitorScan: false,
        durationMs: Date.now() - started,
      };
    }

    const htmlBefore = await page.content();
    const consentUi = await waitForConsentUi(page, htmlBefore, 6_000);
    const beforeHits = hits.slice();
    const beforeCookies = await snapshotCookies(page, browser, setCookieNames);
    let acceptLabel: string | null = null;
    if (consentUi.bannerFound) {
      acceptLabel = await clickConsentAccept(page);
      if (acceptLabel) {
        await settle(page);
        await waitForMeasurementHit(hits, beforeHits.length, 2_500);
        try {
          await page.reload({ waitUntil: "domcontentloaded", timeout: 12_000 });
        } catch {
          // A reload can fail after consent. The hits already collected still count.
        }
        await settle(page);
        await waitForMeasurementHit(hits, beforeHits.length, 3_000);
      }
    }

    const finalUrl = page.url();
    await assertPublicRequestUrl(finalUrl);
    const htmlSource = await page.content();
    const title = await page.title();
    const observedConsentDenied = await readConsentDefault(page);
    const afterCookies = acceptLabel
      ? await snapshotCookies(page, browser, setCookieNames)
      : beforeCookies;
    const consent: ConsentObservation = {
      bannerFound: consentUi.bannerFound,
      cmp: consentUi.cmp,
      acceptClicked: Boolean(acceptLabel),
      acceptLabel,
      note: consentNote(consentUi.bannerFound, consentUi.cmp, acceptLabel),
      before: { hits: beforeHits, cookies: beforeCookies },
      after: acceptLabel ? { hits: hits.slice(beforeHits.length), cookies: afterCookies } : null,
    };

    const sourceHtml = extractHtmlSignals(rawHtml || htmlSource, finalUrl);
    const renderedHtml = extractHtmlSignals(htmlSource, finalUrl);
    const sourceUsable = rawHtml.length > 500 && sourceHtml.gtmIds.length + sourceHtml.gtagScriptHosts.length > 0;
    const html = {
      ...sourceHtml,
      gtmLoader: sourceHtml.gtmLoader || renderedHtml.gtmLoader,
      gtmScriptHosts: sourceHtml.gtmScriptHosts.length
        ? sourceHtml.gtmScriptHosts
        : renderedHtml.gtmScriptHosts,
      gtagScriptHosts: sourceUsable
        ? sourceHtml.gtagScriptHosts
        : renderedHtml.gtagScriptHosts,
      hardcodedGtag: sourceHtml.hardcodedGtag,
      pixelInitIds: renderedHtml.pixelInitIds.length
        ? renderedHtml.pixelInitIds
        : sourceHtml.pixelInitIds,
      pixelInitCounts:
        Object.keys(renderedHtml.pixelInitCounts).length > 0
          ? renderedHtml.pixelInitCounts
          : sourceHtml.pixelInitCounts,
      cmp: consent.cmp ?? sourceHtml.cmp ?? renderedHtml.cmp,
      consentDefault: sourceHtml.consentDefault ?? renderedHtml.consentDefault,
      ga4Ids: [...new Set([...sourceHtml.ga4Ids, ...renderedHtml.ga4Ids])],
      adsIds: [...new Set([...sourceHtml.adsIds, ...renderedHtml.adsIds])],
      gtmIds: sourceHtml.gtmIds.length ? sourceHtml.gtmIds : renderedHtml.gtmIds,
      gtagConfigIds: sourceHtml.gtagConfigIds.length
        ? sourceHtml.gtagConfigIds
        : renderedHtml.gtagConfigIds,
      gtagConfigCounts:
        Object.keys(sourceHtml.gtagConfigCounts).length > 0
          ? sourceHtml.gtagConfigCounts
          : renderedHtml.gtagConfigCounts,
    };
    const containers = await inspectContainers(html.gtmIds);
    const hostname = new URL(finalUrl).hostname;
    const cookies = acceptLabel ? afterCookies : beforeCookies;

    let gclidSurvived = false;
    try {
      gclidSurvived = new URL(finalUrl).searchParams.get("gclid") === TEST_GCLID;
    } catch {
      gclidSurvived = false;
    }

    const notes = [
      "The page was loaded in a browser with a test gclid.",
      consent.note,
    ];
    if (httpStatus && httpStatus >= 400) {
      notes.push(`The page responded with HTTP ${httpStatus}.`);
    }

    return {
      mode: "browser",
      requestedUrl: url.toString(),
      finalUrl,
      hostname,
      title: title || null,
      httpStatus,
      gclidTested: true,
      gclidSurvived,
      html,
      containers,
      cookies,
      hits: consent.after ? consent.after.hits : beforeHits,
      firstParty: UNKNOWN_SHAPE,
      observedConsentDenied,
      consent,
      notes,
      degradedReason: null,
      pageBlocked: false,
      visitorScan: false,
      durationMs: Date.now() - started,
    };
  } finally {
    browserBusy = false;
    await browser?.close().catch(() => undefined);
  }
}
