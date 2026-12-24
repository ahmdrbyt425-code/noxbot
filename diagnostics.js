/* Noxbot pre-release runtime diagnostics.
 * Captures sanitized browser errors and same-origin API/WebSocket health locally.
 * No credentials, request bodies, wallet addresses, or query strings are collected.
 */
(() => {
  "use strict";
  if (window.NoxbotDiagnostics) return;

  const MAX_EVENTS = 100;
  const startedAt = Date.now();
  const events = [];
  const state = { api: null, health: null, lastCheckAt: null, online: navigator.onLine };
  const scrub = value => String(value ?? "")
    .replace(/(authorization|x-admin-pass|api[_-]?key|private[_-]?key|token|secret)\s*[:=]\s*[^\s,;]+/gi, "$1=[redacted]")
    .replace(/https?:\/\/[^\s?]+\?[^\s]+/gi, "[url-redacted]")
    .slice(0, 240);
  const nativeFetch = window.fetch.bind(window);
  const errorKinds = new Set(["javascript-error", "unhandled-rejection", "api-failure", "api-http-error", "websocket-error", "health-check-failed", "status-check-failed"]);
  let nextEventId = 1;
  let lastUploadedEventId = 0;
  let flushTimer = 0;

  async function flushErrors() {
    flushTimer = 0;
    const batch = events.filter(event => event.id > lastUploadedEventId && errorKinds.has(event.kind)).slice(-20);
    if (!batch.length) return;
    try {
      const response = await nativeFetch("/api/diagnostics/client", {
        method: "POST",
        headers: { "Content-Type": "application/json", "Accept": "application/json" },
        credentials: "same-origin",
        cache: "no-store",
        body: JSON.stringify({ events: batch.map(({ id, at, kind, message, source, line, path, status, durationMs, host, code }) => ({ id, at, kind, message, source, line, path, status, durationMs, host, code })) }),
        signal: AbortSignal.timeout(4000),
      });
      if (response.ok) lastUploadedEventId = Math.max(lastUploadedEventId, ...batch.map(event => event.id));
    } catch {}
  }

  const record = (kind, detail = {}) => {
    const event = { id: nextEventId++, at: new Date().toISOString(), kind, ...detail };
    events.push(event);
    if (events.length > MAX_EVENTS) events.splice(0, events.length - MAX_EVENTS);
    if (errorKinds.has(kind) && !flushTimer) flushTimer = window.setTimeout(flushErrors, 700);
  };

  window.addEventListener("error", event => {
    record("javascript-error", {
      message: scrub(event.message || "Resource or script error"),
      source: event.filename ? String(event.filename).split("/").pop().split("?")[0] : "",
      line: Number(event.lineno || 0),
    });
  }, true);
  window.addEventListener("unhandledrejection", event => {
    record("unhandled-rejection", { message: scrub(event.reason?.message || event.reason || "Unhandled promise rejection") });
  });
  window.addEventListener("online", () => { state.online = true; record("network-online"); void runChecks(); });
  window.addEventListener("offline", () => { state.online = false; record("network-offline"); });

  window.fetch = async (...args) => {
    const raw = args[0] instanceof Request ? args[0].url : String(args[0] || "");
    const sameOriginApi = raw.startsWith("/api/") || raw.startsWith(location.origin + "/api/");
    const path = sameOriginApi ? (new URL(raw, location.href)).pathname : "";
    const started = performance.now();
    try {
      const response = await nativeFetch(...args);
      if (sameOriginApi) {
        const detail = { path, status: response.status, durationMs: Math.round(performance.now() - started) };
        record(response.status >= 500 ? "api-http-error" : "api-response", detail);
      }
      return response;
    } catch (error) {
      if (sameOriginApi) record("api-failure", { path, durationMs: Math.round(performance.now() - started), message: scrub(error?.message || error) });
      throw error;
    }
  };

  if (window.WebSocket) {
    const NativeWebSocket = window.WebSocket;
    window.WebSocket = class NoxbotObservedWebSocket extends NativeWebSocket {
      constructor(url, protocols) {
        super(url, protocols);
        const host = (() => { try { return new URL(String(url)).host; } catch { return "unknown"; } })();
        record("websocket-created", { host });
        this.addEventListener("open", () => record("websocket-open", { host }));
        this.addEventListener("close", event => record("websocket-close", { host, code: event.code }));
        this.addEventListener("error", () => record("websocket-error", { host, message: "WebSocket connection error" }));
      }
    };
  }

  async function runChecks() {
    if (!state.online) return { ok: false, reason: "browser-offline" };
    const checkedAt = new Date().toISOString();
    const result = { checkedAt, healthOk: false, statusOk: false, priceAvailable: false, tickCount: 0, chartCanvases: 0 };
    try {
      const healthResponse = await nativeFetch("/api/health", { cache: "no-store", credentials: "same-origin", signal: AbortSignal.timeout(5000) });
      state.health = await healthResponse.json();
      result.healthOk = healthResponse.ok && state.health?.ok === true;
    } catch (error) {
      record("health-check-failed", { message: scrub(error?.message || error) });
    }
    try {
      const statusResponse = await nativeFetch("/api/status?tf=1", { cache: "no-store", credentials: "same-origin", signal: AbortSignal.timeout(5000) });
      const data = await statusResponse.json();
      result.statusOk = statusResponse.ok && typeof data === "object";
      result.priceAvailable = Number(data?.lastPrice) > 0;
      result.tickCount = Array.isArray(data?.ticks) ? data.ticks.length : 0;
    } catch (error) {
      record("status-check-failed", { message: scrub(error?.message || error) });
    }
    result.chartCanvases = document.querySelectorAll("#nox-baseline-chart, #nox-candlestick-chart").length;
    result.ok = result.healthOk && result.statusOk;
    state.api = result;
    state.lastCheckAt = checkedAt;
    record("diagnostic-check", result);
    return result;
  }

  window.NoxbotDiagnostics = Object.freeze({
    runChecks,
    snapshot: () => ({
      startedAt: new Date(startedAt).toISOString(),
      online: state.online,
      lastCheckAt: state.lastCheckAt,
      api: state.api,
      health: state.health,
      events: events.slice(),
    }),
    flush: flushErrors,
    clear: () => { events.length = 0; record("diagnostics-cleared"); },
  });

  window.setTimeout(() => { void runChecks(); }, 1500);
  window.setInterval(() => { void runChecks(); }, 20000);
  record("diagnostics-ready");
})();
