import { chromium } from "playwright";

const base = (process.env.NOXBOT_BASE_URL || "").replace(/\/$/, "");
if (!base) throw new Error("NOXBOT_BASE_URL is required for production browser smoke tests");
const browser = await chromium.launch({ headless: true });
const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
const pageErrors = [];
const failedCriticalRequests = [];
page.on("pageerror", error => pageErrors.push(error.message));
page.on("requestfailed", request => {
  const url = request.url();
  if (url.includes("esm.sh/@neon/auth") || url.includes("neonauth.")) {
    failedCriticalRequests.push(url + " :: " + (request.failure()?.errorText || "request failed"));
  }
});

try {
  const customer = await page.goto(base + "/account", { waitUntil: "domcontentloaded", timeout: 30000 });
  if (!customer?.ok()) throw new Error("Production customer page returned HTTP " + customer?.status());
  await page.waitForSelector("#loginPanel", { timeout: 15000 });
  await page.waitForSelector("#accountEmail", { timeout: 10000 });
  await page.waitForSelector("#accountPassword", { timeout: 10000 });
  await page.waitForTimeout(1200);
  if (pageErrors.length || failedCriticalRequests.length) {
    throw new Error("Customer authentication client failed to load: " + [...pageErrors, ...failedCriticalRequests].join(" | "));
  }
  const register = page.locator("#emailRegister");
  await register.click();
  const nameVisible = await page.locator("#nameField").isVisible();
  if (!nameVisible) throw new Error("Customer registration mode did not reveal the name field");
  await register.click();
  if (await page.locator("#nameField").isVisible()) throw new Error("Customer sign-in mode did not hide the name field");

  const collective = await page.goto(base + "/collective", { waitUntil: "domcontentloaded", timeout: 30000 });
  if (!collective?.ok()) throw new Error("Production collective page returned HTTP " + collective?.status());
  await page.waitForSelector("#serviceState", { timeout: 15000 });
  await page.waitForSelector("#feeWallet", { timeout: 10000 });
  await page.waitForFunction(() => {
    const value = document.querySelector("#feeWallet")?.textContent?.trim() || "";
    return value.length > 0 && value !== "جارٍ التحميل…";
  }, null, { timeout: 15000 });
  const poolWalletText = (await page.locator("#poolWallet").textContent() || "").trim();
  const feeWalletText = (await page.locator("#feeWallet").textContent() || "").trim();
  if (feeWalletText && feeWalletText !== "غير مضبوط — السحب مغلق" && feeWalletText === poolWalletText) {
    throw new Error("The platform fee wallet must be distinct from the customer pool wallet");
  }
  await page.waitForTimeout(500);
  if (pageErrors.length) throw new Error("Collective page browser errors: " + pageErrors.join(" | "));

  const owner = await page.goto(base + "/owner", { waitUntil: "domcontentloaded", timeout: 30000 });
  if (!owner?.ok()) throw new Error("Production owner page returned HTTP " + owner?.status());
  await page.waitForSelector("#loginBtn", { timeout: 15000 });
  await page.waitForSelector("#pass", { timeout: 10000 });
  if (await page.locator("#providerCheck").count() !== 1 || await page.locator("#reconcileLiveState").count() !== 1) {
    throw new Error("Owner diagnostic controls are missing from the production page");
  }
  if (pageErrors.length) throw new Error("Owner page browser errors: " + pageErrors.join(" | "));

  console.log(JSON.stringify({
    ok: true,
    production: base,
    customerLoginAndRegistrationUI: "passed",
    neonAuthClientLoad: "passed",
    collectivePage: "passed",
    ownerLoginPage: "passed",
    browserErrors: pageErrors.length,
  }, null, 2));
} finally {
  await browser.close();
}
