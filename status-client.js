/* Noxbot resilient market status bridge.
 * Runs independently from the main dashboard bundle and only takes over
 * when the primary UI has left its market cards in the startup state.
 */
(() => {
  "use strict";
  const STARTUP_GRACE_MS = 4500;
  const RETRY_MS = 3000;
  const labels = new Map([
    ["سعر SOL اللحظي", "price"],
    ["RSI (14) فوري", "rsi"],
    ["إشارة EMA 9/21", "ema"],
    ["وضع البوت", "mode"],
    ["ربح الصفقة الحالية", "activePnl"],
    ["إجمالي الربح الصافي", "netPnl"],
    ["نسبة النجاح", "winRate"],
    ["إجمالي المحفظة", "totalBalance"],
    ["رصيد USDC", "usdc"],
    ["رصيد SOL", "sol"]
  ]);
  let timer = 0;
  let busy = false;
  let active = false;

  const cards = () => {
    const found = new Map();
    document.querySelectorAll(".pro-mini-card").forEach(card => {
      const label = card.querySelector(".pro-mini-label");
      const value = card.querySelector(".pro-mini-val");
      const key = label && labels.get(label.textContent.trim());
      if (key && value) found.set(key, value);
    });
    return found;
  };

  const stillLoading = () => {
    const values = cards();
    if (values.size < 6) return false;
    return [...values.values()].some(node => /جارٍ الاتصال|جاري الاتصال|Loading/i.test(node.textContent || ""));
  };

  const put = (values, key, value, color) => {
    const node = values.get(key);
    if (!node) return;
    node.textContent = String(value);
    if (color) node.style.color = color;
  };

  const money = value => (Number(value) < 0 ? "-$" : "$") + Math.abs(Number(value)).toFixed(2);

  async function refresh() {
    if (busy) return;
    busy = true;
    try {
      const response = await fetch("/api/status?tf=1", {
        method: "GET",
        headers: { "Accept": "application/json" },
        cache: "no-store",
        credentials: "same-origin",
        signal: AbortSignal.timeout(6500)
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(data.error || ("HTTP " + response.status));

      const values = cards();
      const price = Number(data.lastPrice);
      const rsi = Number(data.rsi);
      const ema9 = Number(data.ema9);
      const ema21 = Number(data.ema21);
      const pnl = Number(data.netPnl || 0);
      const entry = Number(data.entryPrice || 0);
      const position = data.position || "USDC";

      put(values, "price", price > 0 ? "$" + price.toFixed(3) : "السعر غير متاح", "#38bdf8");
      put(values, "rsi", Number.isFinite(rsi) && rsi >= 0 && rsi <= 100 ? rsi.toFixed(1) : "تجميع البيانات...", "#fbbf24");
      put(values, "ema", ema9 > 0 && ema21 > 0 ? (ema9 >= ema21 ? "صاعد ▲" : "هابط ▼") : "تجميع 21 شمعة...", ema9 >= ema21 ? "#20c997" : "#ff647c");
      put(values, "mode", data.paused ? "متوقف مؤقتًا" : ("تجريبي · " + position), "#a78bfa");
      const activePnl = position === "SOL" && entry > 0 && price > 0 ? ((price - entry) / entry) * 100 : null;
      put(values, "activePnl", activePnl === null ? "لا توجد صفقة" : ((activePnl >= 0 ? "+" : "") + activePnl.toFixed(2) + "%"), activePnl === null ? "#94a3b8" : activePnl >= 0 ? "#20c997" : "#ff647c");
      put(values, "netPnl", (pnl >= 0 ? "+" : "-") + money(Math.abs(pnl)), pnl >= 0 ? "#20c997" : "#ff647c");
      put(values, "winRate", Number(data.winRate || 0).toFixed(0) + "%", "#8b5cf6");

      const hasBalances = data.usdcBalance !== undefined && data.solBalance !== undefined;
      if (hasBalances && price > 0) {
        const usdc = Number(data.usdcBalance || 0);
        const sol = Number(data.solBalance || 0);
        put(values, "usdc", "$" + usdc.toFixed(2), "#34d399");
        put(values, "sol", sol.toFixed(4), "#c084fc");
        put(values, "totalBalance", "$" + (usdc + sol * price).toFixed(2), "#38bdf8");
      } else {
        put(values, "usdc", "🔒 محمي");
        put(values, "sol", "🔒 محمي");
        put(values, "totalBalance", "🔒 دخول المالك");
      }

      const badge = document.querySelector(".pro-navbar .pro-nav-actions > span.pro-btn");
      if (badge) {
        badge.textContent = "🟢 بيانات السوق متصلة";
        badge.title = "تم تحديث مؤشرات السوق من واجهة الخادم.";
      }
      document.documentElement.dataset.noxbotStatusFallback = "active";
      active = true;
    } catch (error) {
      const values = cards();
      for (const node of values.values()) {
        if (/جارٍ الاتصال|جاري الاتصال|Loading/i.test(node.textContent || "")) {
          node.textContent = "تعذر جلب البيانات — إعادة المحاولة";
        }
      }
      const badge = document.querySelector(".pro-navbar .pro-nav-actions > span.pro-btn");
      if (badge) {
        badge.textContent = "⚠️ تعذر تحديث البيانات";
        badge.title = error instanceof Error ? error.message : "Market API unavailable";
      }
    } finally {
      busy = false;
    }
  }

  function start() {
    if (active || !stillLoading()) return;
    refresh();
    timer = window.setInterval(refresh, RETRY_MS);
  }

  window.setTimeout(start, STARTUP_GRACE_MS);
  window.addEventListener("pageshow", () => {
    if (!active && stillLoading()) start();
  });
  window.addEventListener("online", () => {
    if (active) refresh();
  });
  window.addEventListener("pagehide", () => {
    if (timer) window.clearInterval(timer);
  });
})();
