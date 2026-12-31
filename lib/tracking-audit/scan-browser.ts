import { toCookieRecord, type RawCookie } from "./cookies";
import { inspectContainers } from "./gtm-container";
import { classifyHit, extractHtmlSignals } from "./parse";
import { assertPublicRequestUrl } from "./ssrf";
import type { CookieSource, FirstPartyShape, HitRecord, ScanFacts } from "./types";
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

function withTestGclid(url: URL): URL {
  const next = new URL(url.toString());
  next.searchParams.set("gclid", TEST_GCLID);
  return next;
}

async function launchBrowser() {
  const puppeteer = await import("puppeteer-core");
  const onServerless = Boolean(process.env.VERCEL || process.env.AWS_LAMBDA_FUNCTION_NAME);

  if (onServerless) {
    const chromium = (await import("@sparticuz/chromium")).default;
    chromium.setGraphicsMode = false;
    return puppeteer.default.launch({
      args: await puppeteer.default.defaultArgs({
        args: chromium.args,
        headless: "shell",
      }),
      defaultViewport: {
        width: 1280,
        height: 800,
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
    ],
    defaultViewport: { width: 1280, height: 800 },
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
    await page.setUserAgent(
      "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36",
    );
    await page.setRequestInterception(true);

    const hits: HitRecord[] = [];
    const setCookieNames = new Set<string>();
    let httpStatus: number | null = null;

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
      }
    });

    const target = withTestGclid(url);
    const navigation = await page.goto(target.toString(), {
      waitUntil: "domcontentloaded",
      timeout: 15_000,
    });
    const rawHtml = navigation ? await navigation.text().catch(() => "") : "";
    try {
      await page.waitForNetworkIdle({ idleTime: 700, timeout: 6_000 });
    } catch {
      // Some sites keep a connection open. The checks still run on what loaded.
    }

    const finalUrl = page.url();
    await assertPublicRequestUrl(finalUrl);
    const htmlSource = await page.content();
    const title = await page.title();
    const documentCookie = await page.evaluate(() => document.cookie);
    const observedConsentDenied = await page.evaluate(() => {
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
      cmp: sourceHtml.cmp ?? renderedHtml.cmp,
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
    const cookies = rawCookies
      .map((cookie) => toCookieRecord(cookie, UNKNOWN_SHAPE))
      .filter((cookie) => cookie !== null);

    let gclidSurvived = false;
    try {
      gclidSurvived = new URL(finalUrl).searchParams.get("gclid") === TEST_GCLID;
    } catch {
      gclidSurvived = false;
    }

    const notes = [
      "The page was loaded in a browser with a test gclid. The consent banner was not clicked.",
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
      hits,
      firstParty: UNKNOWN_SHAPE,
      observedConsentDenied,
      notes,
      degradedReason: null,
      durationMs: Date.now() - started,
    };
  } finally {
    browserBusy = false;
    await browser?.close().catch(() => undefined);
  }
}
