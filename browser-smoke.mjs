import { spawn } from "node:child_process";
import { chromium } from "playwright";

const port = 4400 + Math.floor(Math.random() * 500);
const base = `http://127.0.0.1:${port}`;
const server = spawn("deno", ["run", "--allow-net", "--allow-env", "--allow-read", "index.ts"], {
  env: {
    ...process.env,
    PORT: String(port),
    LIVE_TRADING_ENABLED: "false",
    PRIVATE_KEY: "",
    ADMIN_PASS: "noxbot-browser-test-only",
    COLLECTIVE_SERVICE_HOSTPORT: "",
  },
  stdio: "ignore",
});

let browser;
try {
  let ready = false;
  const deadline = Date.now() + 25000;
  while (Date.now() < deadline) {
    try {
      const response = await fetch(`${base}/api/health`, { signal: AbortSignal.timeout(1000) });
      if (response.ok) { ready = true; break; }
    } catch {}
    await new Promise(resolve => setTimeout(resolve, 300));
  }
  if (!ready) throw new Error("Noxbot did not start for browser smoke test");

  browser = await chromium.launch({ headless: true });
  const page = await browser.newPage({ viewport: { width: 1440, height: 1000 } });
  const pageErrors = [];
  page.on("pageerror", error => pageErrors.push(error.message));
  await page.route("**/api/health", async route => {
    const response = await route.fetch();
    const health = await response.json();
    health.market = { ...health.market, available: true, tickCount: 3, lastTickAgeMs: 0 };
    await route.fulfill({ response, body: JSON.stringify(health) });
  });
  await page.route("**/api/status**", async route => {
    const response = await route.fetch();
    const status = await response.json();
    const now = Date.now();
    const bearish = new URL(route.request().url()).searchParams.get("tf") === "5";
    status.candles = Array.from({ length: 30 }, (_, offset) => {
      const open = bearish ? 160 - offset * 0.1 : 150 + offset * 0.1;
      const close = open + (bearish ? -0.04 : 0.04);
      return { time: Math.floor((now - (29 - offset) * 60000) / 1000), open, high: Math.max(open, close) + 0.1, low: Math.min(open, close) - 0.1, close };
    });
    status.lastPrice = status.candles.at(-1).close;
    status.ticks = [0, 1, 2].map(offset => ({ time: now - (2 - offset) * 1000, price: status.lastPrice + offset / 100 }));
    status.ema9 = bearish ? 155 : 156;
    status.ema21 = bearish ? 156 : 155;
    status.zeroSecCandles = status.candles;
    await route.fulfill({ response, body: JSON.stringify(status) });
  });

  const response = await page.goto(base, { waitUntil: "domcontentloaded", timeout: 20000 });
  if (!response?.ok()) throw new Error(`Dashboard returned HTTP ${response?.status()}`);
  await page.waitForSelector("#nox-baseline-chart", { timeout: 15000 });
  await page.waitForSelector("#nox-candlestick-chart", { timeout: 15000 });
  await page.waitForTimeout(5000);
  if (await page.locator(".pro-navbar button, .pro-navbar a, .nox-hero .nox-hero-actions a").count()) {
    throw new Error("Primary navigation actions must remain in the floating side menu, not the top of the page");
  }
  const globalMenuButton = page.locator("#noxGlobalMenuButton");
  await globalMenuButton.evaluate(node => node.click());
  if (!(await page.locator("#noxGlobalMenu").evaluate(node => node.classList.contains("is-open"))) ||
      !(await page.locator(".nox-home-global-menu-panel .pro-nav-actions button").count()) ||
      !(await page.locator(".nox-home-global-menu-panel .nox-hero-actions a").count())) {
    throw new Error("Floating menu did not retain the workspace actions");
  }
  await globalMenuButton.evaluate(node => node.click());

  const report = await page.evaluate(async () => {
    const diagnostics = window.NoxbotDiagnostics;
    const check = diagnostics ? await diagnostics.runChecks() : null;
    const canvases = ["nox-baseline-chart", "nox-candlestick-chart"].map(id => {
      const canvas = document.getElementById(id);
      if (!(canvas instanceof HTMLCanvasElement)) return { id, found: false };
      const ctx = canvas.getContext("2d");
      const width = canvas.width, height = canvas.height;
      let nonEmpty = false;
      if (ctx && width > 0 && height > 0) {
        const pixels = ctx.getImageData(0, 0, width, height).data;
        nonEmpty = pixels.some((value, index) => index % 4 === 3 && value > 0);
      }
      return { id, found: true, width, height, nonEmpty };
    });
    return { check, canvases, diagnostics: diagnostics?.snapshot?.() ?? null };
  });

  console.log("BROWSER_DIAGNOSTICS:", JSON.stringify({ report, pageErrors }, null, 2));
  if (!report.check?.healthOk || !report.check?.statusOk) {
    throw new Error("Browser diagnostics could not verify frontend-to-backend API communication");
  }
  if (!report.check.priceAvailable || report.check.tickCount < 2) {
    throw new Error("Live market feed did not deliver successive server ticks");
  }
  if (report.canvases.some(canvas => !canvas.found || canvas.width < 100 || canvas.height < 50 || !canvas.nonEmpty)) {
    console.error("Chart render diagnostics:", JSON.stringify(report.canvases));
    throw new Error("One or more live chart canvases failed to render");
  }
  if (pageErrors.length) throw new Error("Browser JavaScript errors: " + pageErrors.join(" | "));

  const oneMinute = page.locator(".pro-nav-actions button").filter({ hasText: "1 د" }).first();
  await oneMinute.evaluate(node => node.click());
  if (!(await oneMinute.evaluate(node => node.classList.contains("active") && node.getAttribute("aria-pressed") === "true"))) {
    throw new Error("One-minute chart timeframe control did not activate");
  }
  await page.waitForFunction(() => {
    const card = [...document.querySelectorAll(".pro-mini-card")].find(node => node.querySelector(".pro-mini-label")?.textContent.includes("إشارة EMA 9/21"));
    return card?.querySelector(".pro-mini-val")?.textContent.includes("صاعد");
  });
  const fiveMinute = page.locator(".pro-nav-actions button").filter({ hasText: "5 د" }).first();
  await fiveMinute.evaluate(node => node.click());
  await page.waitForFunction(() => {
    const card = [...document.querySelectorAll(".pro-mini-card")].find(node => node.querySelector(".pro-mini-label")?.textContent.includes("إشارة EMA 9/21"));
    return card?.querySelector(".pro-mini-val")?.textContent.includes("هابط");
  });
  if (!(await fiveMinute.evaluate(node => node.getAttribute("aria-pressed") === "true"))) {
    throw new Error("Five-minute timeframe did not expose its selected state");
  }
  const instant = page.locator(".pro-nav-actions button").filter({ hasText: "0 ثانية" }).first();
  await instant.evaluate(node => node.click());
  if (!(await instant.evaluate(node => node.classList.contains("active") && node.getAttribute("aria-pressed") === "true"))) {
    throw new Error("Instant chart timeframe control did not activate");
  }
  await page.setViewportSize({ width: 390, height: 844 });
  const controlLayout = await page.locator(".chart-control-row").evaluate(row => {
    const bounds = row.getBoundingClientRect();
    const buttons = [...row.querySelectorAll("button")].map(button => button.getBoundingClientRect());
    return { rowWidth: bounds.width, maxRight: Math.max(...buttons.map(button => button.right)), minLeft: Math.min(...buttons.map(button => button.left)) };
  });
  if (controlLayout.maxRight > controlLayout.minLeft + controlLayout.rowWidth + 1) {
    throw new Error("Chart controls overflow their row on a mobile viewport");
  }

  for (const route of ["/owner", "/community", "/account", "/collective", "/live-room"]) {
    const errorsBeforeRoute = pageErrors.length;
    const routeResponse = await page.goto(base + route, { waitUntil: "domcontentloaded", timeout: 15000 });
    if (!routeResponse?.ok()) throw new Error(route + " returned HTTP " + routeResponse?.status());
    if (route !== "/live-room") {
      await page.waitForFunction(() => Boolean(window.NoxbotDiagnostics), { timeout: 10000 });
    }
    await page.waitForTimeout(500);
    if (route === "/account" && await page.locator("#loginPanel, #emailLogin").count() !== 2) {
      throw new Error("Customer login page controls are missing");
    }
    if (["/account", "/collective", "/owner", "/community"].includes(route) &&
        await page.locator("header.top a, header.top button:not(#openGuide), header.top nav").count() > 0) {
      throw new Error(route + " still exposes navigation controls in the top header");
    }
    if (route === "/collective" && await page.locator("#poolWallet, #copyWallet, #withdraw").count() !== 3) {
      throw new Error("Collective deposit and withdrawal controls are missing");
    }
    if (route === "/live-room" && await page.locator(".frame-wrap iframe").count() !== 1) {
      throw new Error("Live room iframe is missing");
    }
    if (pageErrors.length > errorsBeforeRoute) {
      throw new Error(route + " browser errors: " + pageErrors.slice(errorsBeforeRoute).join(" | "));
    }
  }

  console.log(JSON.stringify({
    ok: true,
    browser: "chromium",
    health: report.check,
    canvases: report.canvases,
    browserErrors: pageErrors.length,
    timeframeControls: "passed",
  }, null, 2));
} finally {
  if (browser) await browser.close();
  server.kill("SIGTERM");
}
