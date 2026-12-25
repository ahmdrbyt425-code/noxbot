import { CUSTOMER_PAGE } from "./customerPage.ts";
import { COLLECTIVE_PAGE } from "./collectivePage.ts";

const port = 3900 + Math.floor(Math.random() * 400);
const poolPort = port + 500;
const base = `http://127.0.0.1:${port}`;
const poolServer = Deno.serve({ port: poolPort }, async req => {
  const url = new URL(req.url);
  if (url.pathname === "/api/health") {
    return Response.json({ ok: true, database: "connected", rpc: "connected" });
  }
  if (url.pathname === "/api/pool-info") {
    return Response.json({ totalSol: "0", participantsCount: 0, depositsEnabled: false, withdrawalsEnabled: false, tradingEnabled: false });
  }
  if (url.pathname === "/") {
    return new Response(COLLECTIVE_PAGE, { headers: { "content-type": "text/html; charset=utf-8" } });
  }
  if (url.pathname === "/account") {
    return new Response(CUSTOMER_PAGE, { headers: { "content-type": "text/html; charset=utf-8" } });
  }
  if ((url.pathname === "/api/admin/audit" || url.pathname === "/api/bots/admin/settings") && req.method === "POST") {
    return req.headers.get("x-admin-pass") === "noxbot-predeploy-only"
      ? Response.json({ ok: true })
      : Response.json({ error: "missing admin header" }, { status: 401 });
  }
  return Response.json({ error: "mock route not found" }, { status: 404 });
});
const child = new Deno.Command(Deno.execPath(), {
  args: ["run", "--allow-net", "--allow-env", "--allow-read", "index.ts"],
  cwd: Deno.cwd(),
  env: {
    PORT: String(port),
    LIVE_TRADING_ENABLED: "false",
    PRIVATE_KEY: "",
    ADMIN_PASS: "noxbot-predeploy-only",
    COLLECTIVE_SERVICE_HOSTPORT: `127.0.0.1:${poolPort}`,
  },
  stdout: "null",
  stderr: "null",
}).spawn();

async function waitForServer(): Promise<void> {
  const deadline = Date.now() + 20_000;
  while (Date.now() < deadline) {
    try {
      const response = await fetch(`${base}/api/health`, { signal: AbortSignal.timeout(1000) });
      if (response.ok) return;
    } catch {}
    await new Promise(resolve => setTimeout(resolve, 250));
  }
  throw new Error("Noxbot HTTP server did not become healthy within 20 seconds");
}

Deno.test({
  name: "pre-deploy HTTP smoke test: frontend assets, market API and diagnostics",
  sanitizeOps: false,
  sanitizeResources: false,
  fn: async () => {
    try {
      await waitForServer();
      for (const path of ["/", "/owner", "/community", "/account", "/collective", "/live-room", "/ui.js", "/i18n.js", "/status-client.js", "/diagnostics.js"]) {
        const response = await fetch(`${base}${path}`, { signal: AbortSignal.timeout(5000) });
        if (!response.ok) throw new Error(`${path} returned HTTP ${response.status}`);
        const body = await response.text();
        if (!body.length) throw new Error(`${path} returned an empty response`);
        if ((path === "/owner" || path === "/community") && !body.includes("/diagnostics.js")) {
          throw new Error(`${path} is missing browser diagnostics instrumentation`);
        }
        if (path.endsWith(".js") && !response.headers.get("content-type")?.includes("javascript")) {
          throw new Error(`${path} has an invalid content type`);
        }
      }

      const healthResponse = await fetch(`${base}/api/health`);
      const health = await healthResponse.json();
      if (!healthResponse.ok || health.ok !== true || health.service !== "noxbot" ||
          health.dependencies?.collectiveAvailable !== true) {
        throw new Error("Public health endpoint did not verify the collective database/RPC dependency");
      }

      const accountPage = await fetch(`${base}/account`);
      const accountHtml = await accountPage.text();
      if (!accountPage.ok || !accountHtml.includes('id="loginPanel"') || !accountHtml.includes('id="emailLogin"')) {
        throw new Error("Same-origin customer account proxy did not serve the real customer login page");
      }
      const collectivePage = await fetch(`${base}/collective`);
      const collectiveHtml = await collectivePage.text();
      if (!collectivePage.ok || !collectiveHtml.includes("D9qydTe5mRQv2jHRYs313vcWLGnCtVb4qPT6pubBK6ww")) {
        throw new Error("Same-origin collective proxy did not serve the real pool page");
      }
      const poolInfo = await fetch(`${base}/api/collective-status`);
      const poolStatus = await poolInfo.json();
      if (!poolInfo.ok || poolStatus.available !== true || poolStatus.depositsEnabled !== false) {
        throw new Error("Same-origin collective status proxy failed");
      }
      if (!poolInfo.headers.get("cache-control")?.includes("no-store")) {
        throw new Error("Collective proxy responses must not be cached");
      }
      const auditProxy = await fetch(`${base}/api/admin/audit`, {
        method: "POST",
        headers: { "Content-Type": "application/json", "x-admin-pass": "noxbot-predeploy-only" },
        body: JSON.stringify({ action: "trading_pause_changed", details: { paused: true } })
      });
      if (!auditProxy.ok) throw new Error("Collective proxy did not forward the admin authorization header");
      const botSettingsProxy = await fetch(`${base}/api/bots/admin/settings`, {
        method: "POST",
        headers: { "Content-Type": "application/json", "x-admin-pass": "noxbot-predeploy-only" },
        body: JSON.stringify({ enabledBots: [] })
      });
      if (!botSettingsProxy.ok) throw new Error("Collective bot administration proxy did not forward owner authorization");

      const statusResponse = await fetch(`${base}/api/status?tf=1`);
      const status = await statusResponse.json();
      if (!statusResponse.ok || !Array.isArray(status.ticks) || !Array.isArray(status.zeroSecCandles) || !Array.isArray(status.candles)) {
        throw new Error("Market status endpoint is missing chart series");
      }
      for (const privateField of ["cfg", "usdcBalance", "solBalance", "liveTradingEnabled"]) {
        if (Object.hasOwn(status, privateField)) {
          throw new Error(`Public market status leaked private field: ${privateField}`);
        }
      }
      if (!statusResponse.headers.get("cache-control")?.includes("no-store")) {
        throw new Error("Private-capable market status must not be cached");
      }

      for (const [path, init] of [
        ["/api/admin/verify", { method: "GET" }],
        ["/api/wallet-check", { method: "GET" }],
        ["/api/admin/provider-check", { method: "GET" }],
        ["/api/admin/reconcile-live-state", { method: "POST", headers: { "Content-Type": "application/json" }, body: "{}" }],
        ["/api/bots/admin/settings", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ enabledBots: [] }) }],
        ["/api/control", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ action: "TOGGLE_PAUSE" }) }],
      ] as Array<[string, RequestInit]>) {
        const response = await fetch(`${base}${path}`, init);
        if (response.status !== 401) {
          throw new Error(`Unauthenticated protected endpoint ${path} returned HTTP ${response.status}`);
        }
      }

      const denied = await fetch(`${base}/api/admin/diagnostics`);
      if (denied.status !== 401) throw new Error("Admin diagnostics endpoint must reject unauthenticated requests");
      for (let attempt = 0; attempt < 8; attempt++) {
        const response = await fetch(`${base}/api/admin/verify`, { headers: { "x-real-ip": "203.0.113.77", "x-admin-pass": "incorrect-test-password" } });
        if (response.status !== 401) throw new Error("Invalid admin password was not rejected");
      }
      const rateLimited = await fetch(`${base}/api/admin/verify`, { headers: { "x-real-ip": "203.0.113.77", "x-admin-pass": "noxbot-predeploy-only" } });
      if (rateLimited.status !== 429 || !rateLimited.headers.get("retry-after")) throw new Error("Repeated admin authentication failures were not rate limited with a retry delay");

      const submitted = await fetch(`${base}/api/diagnostics/client`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ events: [{ kind: "javascript-error", message: "predeploy browser probe api_key=must-not-leak" }] }),
      });
      if (submitted.status !== 202) throw new Error("Client diagnostics collector did not accept a valid sanitized event");

      const admin = await fetch(`${base}/api/admin/diagnostics`, {
        headers: { "x-admin-pass": "noxbot-predeploy-only" },
      });
      const report = await admin.json();
      if (!admin.ok || report.ok !== true || report.configuration?.liveTradingEnabled !== false) {
        throw new Error("Admin diagnostics did not return a safe test-mode report");
      }
      if (report.configuration?.liveStateStoreReady !== false) {
        throw new Error("Live trading must fail closed when durable state storage is unavailable");
      }
      const reconcileUnavailable = await fetch(`${base}/api/admin/reconcile-live-state`, {
        method: "POST",
        headers: { "Content-Type": "application/json", "x-admin-pass": "noxbot-predeploy-only" },
        body: "{}"
      });
      if (reconcileUnavailable.status !== 503) {
        throw new Error("Wallet reconciliation must fail closed without the durable state database");
      }
      if (!Array.isArray(report.clientErrors) || !report.clientErrors.some((event: Record<string, unknown>) => String(event.message || "").startsWith("predeploy browser probe"))) {
        throw new Error("Admin diagnostics did not include the browser error probe");
      }
      if (JSON.stringify(report.clientErrors).includes("must-not-leak")) {
        throw new Error("Client diagnostics failed to redact a secret-like value");
      }
    } finally {
      try { child.kill("SIGTERM"); } catch {}
      await child.status;
      await poolServer.shutdown();
    }
  },
});
