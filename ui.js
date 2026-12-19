/* Pro Terminal Theme & Layout */
const terminalStyle = document.createElement("style");
terminalStyle.textContent = `
:root {
  color-scheme: dark;
  --bg-main: #060913;
  --bg-card: #0c1120;
  --bg-card-inner: #12192e;
  --border-subtle: rgba(148, 163, 184, 0.12);
  --text-primary: #f1f5f9;
  --text-muted: #7c89a6;
  --accent-mint: #4fd1c5;
  --accent-coral: #f56565;
  --accent-blue: #38bdf8;
  --accent-purple: #8b5cf6;
}

* { box-sizing: border-box; }
html, body {
  margin: 0;
  padding: 0;
  min-height: 100vh;
  background: radial-gradient(circle at 20% 0%, #111936 0%, var(--bg-main) 55%) !important;
  color: var(--text-primary) !important;
  font-family: 'Inter', system-ui, -apple-system, sans-serif !important;
}

body {
  max-width: 1580px;
  margin: 0 auto !important;
  padding: 14px 18px !important;
  display: flex;
  flex-direction: column;
  gap: 14px;
}

/* Themes */
body[data-theme="light"] {
  --bg-main: #eef2f6;
  --bg-card: #ffffff;
  --bg-card-inner: #f8fafc;
  --border-subtle: #cbd5e1;
  --text-primary: #0f172a;
  --text-muted: #64748b;
  background: #eef2f6 !important;
}
body[data-theme="emerald"] {
  --bg-main: #04100e;
  --bg-card: #081c18;
  --bg-card-inner: #0d2923;
  background: radial-gradient(circle at 20% 0%, #09362c 0%, #04100e 60%) !important;
}
body[data-theme="cyber"] {
  --bg-main: #090514;
  --bg-card: #120a24;
  --bg-card-inner: #1b1036;
  background: radial-gradient(circle at 20% 0%, #2b1055 0%, #090514 60%) !important;
}

/* Top Navbar */
.pro-navbar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  background: var(--bg-card);
  border: 1px solid var(--border-subtle);
  border-radius: 14px;
  padding: 10px 18px;
  flex-wrap: wrap;
  gap: 10px;
}
.pro-brand {
  display: flex;
  align-items: center;
  gap: 10px;
  font-weight: 700;
  font-size: 16px;
}
.pro-logo-dot {
  width: 26px;
  height: 26px;
  border-radius: 50%;
  background: linear-gradient(135deg, #f97316, #ec4899);
  display: grid;
  place-items: center;
  font-size: 13px;
  color: #fff;
}
.pro-nav-actions {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;
}

/* Main Grid Structure matching the reference image */
.pro-top-row {
  display: grid;
  grid-template-columns: 1.65fr 1fr;
  gap: 14px;
}
.pro-bottom-row {
  display: grid;
  grid-template-columns: 0.9fr 1.75fr;
  gap: 14px;
}

.pro-panel {
  background: var(--bg-card);
  border: 1px solid var(--border-subtle);
  border-radius: 16px;
  padding: 16px;
  display: flex;
  flex-direction: column;
}
.pro-panel-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 12px;
  gap: 8px;
  flex-wrap: wrap;
}
.pro-panel-title {
  font-size: 13px;
  font-weight: 600;
  color: var(--text-primary);
}

/* Stats Mini Grid (Top Left in RTL / Top Right in LTR) */
.pro-stats-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 8px;
  margin-top: 4px;
}
.pro-mini-card {
  background: var(--bg-card-inner);
  border: 1px solid var(--border-subtle);
  border-radius: 10px;
  padding: 10px 8px;
  text-align: center;
  display: flex;
  flex-direction: column;
  justify-content: center;
  gap: 4px;
}
.pro-mini-label {
  font-size: 10px;
  color: var(--text-muted);
}
.pro-mini-val {
  font-size: 13px;
  font-weight: 700;
  font-family: 'JetBrains Mono', monospace;
}

/* Action Buttons matching the Mint & Coral pills in image */
.pro-trade-pills {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 10px;
  margin: 12px 0;
}
.btn-mint {
  background: var(--accent-mint) !important;
  color: #042f2e !important;
  border: none !important;
  border-radius: 999px !important;
  padding: 11px !important;
  font-weight: 700 !important;
  font-size: 13px !important;
  cursor: pointer;
}
.btn-coral {
  background: var(--accent-coral) !important;
  color: #fff !important;
  border: none !important;
  border-radius: 999px !important;
  padding: 11px !important;
  font-weight: 700 !important;
  font-size: 13px !important;
  cursor: pointer;
}

/* Secondary Buttons */
.pro-btn {
  background: var(--bg-card-inner);
  border: 1px solid var(--border-subtle);
  color: var(--text-primary);
  border-radius: 8px;
  padding: 6px 11px;
  font-size: 12px;
  font-weight: 600;
  cursor: pointer;
  transition: 0.15s ease;
}
.pro-btn:hover { filter: brightness(1.15); }
.pro-btn.active {
  background: rgba(56, 189, 248, 0.15);
  border-color: var(--accent-blue);
  color: var(--accent-blue);
}

/* Inputs & Settings */
input, select {
  width: 100%;
  background: var(--bg-card-inner);
  border: 1px solid var(--border-subtle);
  color: var(--text-primary);
  border-radius: 8px;
  padding: 7px 10px;
  font-size: 12px;
  margin-top: 4px;
}

/* Log Table Style */
.pro-log-table {
  width: 100%;
  max-height: 290px;
  overflow-y: auto;
  font-family: 'JetBrains Mono', monospace;
  font-size: 11.5px;
}
.pro-log-row {
  padding: 8px 10px;
  border-bottom: 1px solid var(--border-subtle);
  display: flex;
  justify-content: space-between;
  align-items: center;
}
.pro-log-row:hover {
  background: rgba(255, 255, 255, 0.02);
}

/* Responsive */
@media (max-width: 1080px) {
  .pro-top-row, .pro-bottom-row { grid-template-columns: 1fr; }
}
@media (max-width: 600px) {
  .pro-stats-grid { grid-template-columns: repeat(2, 1fr); }
}
`;
document.head.append(terminalStyle);

document.documentElement.dir = "rtl";
const el = (tag, cls = "", txt = "") => {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (txt) e.innerText = txt;
  return e;
};

/* 1. TOP NAVBAR */
const navbar = el("header", "pro-navbar");
const brand = el("div", "pro-brand");
brand.append(el("div", "pro-logo-dot", "⚡"), el("span", "", "SOLANA PRO TERMINAL"));

const navActions = el("div", "pro-nav-actions");
const bdg = el("span", "pro-btn", "جاري الاتصال...");
bdg.style.color = "#4fd1c5";

const themes = [
  ["midnight", "ليلي"],
  ["light", "فاتح"],
  ["emerald", "زمردي"],
  ["cyber", "سايبر"]
];
let activeTheme = localStorage.getItem("noxbot_theme") || "midnight";
const themeBtns = [];
function applyTheme(name) {
  activeTheme = name;
  document.body.dataset.theme = name;
  localStorage.setItem("noxbot_theme", name);
  themeBtns.forEach(b => b.classList.toggle("active", b.dataset.theme === name));
}
themes.forEach(([id, label]) => {
  const b = el("button", "pro-btn", label);
  b.dataset.theme = id;
  b.onclick = () => applyTheme(id);
  themeBtns.push(b);
  navActions.append(b);
});

const unlockBtn = el("button", "pro-btn active", "🔑 فتح القفل");
navActions.append(bdg, unlockBtn);
navbar.append(brand, navActions);
applyTheme(activeTheme);

/* 2. TOP ROW: CHART (Left/Main) + MINI STATS CARDS (Right/Side) */
const topRow = el("div", "pro-top-row");

// Chart Panel
const chartPanel = el("section", "pro-panel");
chartPanel.style.position = "relative";
const chartHead = el("div", "pro-panel-header");
chartHead.append(
  el("span", "pro-panel-title", "مؤشر السعر المباشر والشموع (SOL / USDC)"),
  el("span", "pro-mini-label", "EMA 20 • الهدف • وقف الخسارة")
);

const tfBar = el("div", "pro-nav-actions");
tfBar.style.marginBottom = "10px";
let selectedTimeframe = 1;
const tfBtns = new Map();
for (const tf of [1, 5, 15, 60]) {
  const b = el("button", "pro-btn" + (tf === 1 ? " active" : ""), tf === 60 ? "1 ساعة" : `${tf} د`);
  b.onclick = () => {
    selectedTimeframe = tf;
    tfBtns.forEach((btn, k) => btn.classList.toggle("active", k === tf));
    ref();
  };
  tfBtns.set(tf, b);
  tfBar.append(b);
}

const tip = el("div", "");
tip.style.cssText = "position:absolute;top:75px;right:24px;background:rgba(12,17,32,0.95);border:1px solid #38bdf8;padding:6px 10px;border-radius:8px;font-size:11px;font-family:monospace;pointer-events:none;display:none;direction:ltr;z-index:10";

const cvs = document.createElement("canvas");
cvs.style.cssText = "width:100%;height:310px;display:block;border-radius:10px;background:rgba(6,9,19,0.65);cursor:crosshair";
chartPanel.append(chartHead, tfBar, tip, cvs);

// Stats Mini-Cards Panel (Matches the top-right grid of cards in image)
const statsPanel = el("section", "pro-panel");
statsPanel.append(el("div", "pro-panel-header", "ملخص السوق والمحفظة"));
const statsGrid = el("div", "pro-stats-grid");

const mkMiniCard = (label, color = "var(--text-primary)") => {
  const card = el("div", "pro-mini-card");
  const val = el("div", "pro-mini-val", "-");
  val.style.color = color;
  card.append(el("div", "pro-mini-label", label), val);
  statsGrid.append(card);
  return val;
};

const pV = mkMiniCard("سعر SOL", "#38bdf8");
const rsiV = mkMiniCard("مؤشر RSI", "#fbbf24");
const posV = mkMiniCard("الحالة", "#4fd1c5");
const pnlV = mkMiniCard("صافي الربح", "#4fd1c5");
const winV = mkMiniCard("نسبة النجاح", "#8b5cf6");
const uV = mkMiniCard("رصيد USDC", "#34d399");
const sV = mkMiniCard("رصيد SOL", "#c084fc");
const dexV = mkMiniCard("المنفذ", "#94a3b8");

statsPanel.append(statsGrid);
topRow.append(chartPanel, statsPanel);

/* 3. BOTTOM ROW: EXECUTION CONTROLS + LIVE LOGS TABLE */
const bottomRow = el("div", "pro-bottom-row");

// Left Control Panel (Matches the Buy/Sell pills & parameters box in image)
const ctrlPanel = el("section", "pro-panel");
const ctrlHead = el("div", "pro-panel-header");
const lockInfo = el("span", "pro-mini-label", "🔒 أدخل كلمة المرور لتفعيل التداول");
ctrlHead.append(el("span", "pro-panel-title", "لوحة التنفيذ السريع"), lockInfo);

const tradePills = el("div", "pro-trade-pills");
const buyBtn = el("button", "btn-mint", "شراء فوري (BUY)");
const sellBtn = el("button", "btn-coral", "بيع طارئ (SELL)");
tradePills.append(buyBtn, sellBtn);

const quickTools = el("div", "pro-nav-actions");
quickTools.style.marginTop = "6px";
const pauseBtn = el("button", "pro-btn", "⏯️ تشغيل / إيقاف");
const settingsToggleBtn = el("button", "pro-btn", "⚙️ الإعدادات المتقدمة");
const reclaimBtn = el("button", "pro-btn", "♻️ استرداد الإيجار");
const resetBtn = el("button", "pro-btn", "🧹 مسح السجل");
quickTools.append(pauseBtn, settingsToggleBtn, reclaimBtn, resetBtn);

const adminEls = [tradePills, quickTools];
adminEls.forEach(e => e.style.display = "none");

// Settings Drawer
const settingsPanel = el("div", "");
settingsPanel.style.cssText = "display:none;margin-top:14px;padding-top:12px;border-top:1px solid var(--border-subtle)";
const spGrid = el("div", "");
spGrid.style.cssText = "display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-bottom:10px";

const mkField = (label, type = "number", step = "0.01", options = null) => {
  const box = el("div", "");
  box.append(el("label", "pro-mini-label", label));
  let inp;
  if (options) {
    inp = document.createElement("select");
    options.forEach(o => {
      const opt = document.createElement("option");
      opt.value = o.val; opt.innerText = o.txt;
      inp.append(opt);
    });
  } else {
    inp = document.createElement("input");
    inp.type = type; inp.step = step;
  }
  box.append(inp);
  spGrid.append(box);
  return inp;
};

const inDex = mkField("منفذ DEX", "select", "", [{ val: "JUPITER", txt: "Jupiter" }, { val: "RAYDIUM", txt: "Raydium" }]);
const inFee = mkField("رسوم الغاز", "select", "", [{ val: "20000", txt: "اقتصادي" }, { val: "35000", txt: "متوازن" }, { val: "80000", txt: "سريع" }]);
const inTradeSol = mkField("حجم الصفقة (SOL)");
const inSlippage = mkField("الانزلاق (%)");
const inDip = mkField("نسبة الهبوط (%)");
const inBounce = mkField("نسبة الارتداد (%)");
const inRsi = mkField("حد RSI", "number", "1");
const inTp = mkField("جني الربح (%)");
const inTrail = mkField("التتبع (%)");
const inSl = mkField("وقف الخسارة (%)");

const saveCfgBtn = el("button", "btn-mint", "💾 حفظ وتطبيق الإعدادات");
saveCfgBtn.style.width = "100%";
settingsPanel.append(spGrid, saveCfgBtn);

ctrlPanel.append(ctrlHead, tradePills, quickTools, settingsPanel);

// Right Log Panel (Matches the data table at bottom right of image)
const logPanel = el("section", "pro-panel");
const logHead = el("div", "pro-panel-header");
logHead.append(
  el("span", "pro-panel-title", "سجل العمليات والمؤشرات الحية"),
  el("span", "pro-mini-label", "تحديث لحظي • RAM")
);
const lLst = el("div", "pro-log-table");
logPanel.append(logHead, lLst);

bottomRow.append(ctrlPanel, logPanel);
document.body.append(navbar, topRow, bottomRow);

/* 4. LOGIC & INTERACTION */
let adminPass = sessionStorage.getItem("sol_admin_pass") || "";
function updateLockUI() {
  const unlocked = Boolean(adminPass);
  unlockBtn.innerText = unlocked ? "🔒 قفل" : "🔑 فتح القفل";
  lockInfo.innerText = unlocked ? "🛡️ الوضع الكامل مفعل" : "🔒 مقفل بكلمة مرور";
  lockInfo.style.color = unlocked ? "#4fd1c5" : "var(--text-muted)";
  adminEls.forEach(e => e.style.display = unlocked ? "grid" : "none");
  if (unlocked) quickTools.style.display = "flex";
  if (!unlocked) settingsPanel.style.display = "none";
}
updateLockUI();

unlockBtn.onclick = () => {
  if (adminPass) {
    adminPass = "";
    sessionStorage.removeItem("sol_admin_pass");
    updateLockUI();
    return;
  }
  const p = prompt("أدخل كلمة المرور (ADMIN_PASS):");
  if (p && p.trim()) {
    adminPass = p.trim();
    sessionStorage.setItem("sol_admin_pass", adminPass);
    updateLockUI();
  }
};

settingsToggleBtn.onclick = () => {
  const show = settingsPanel.style.display === "none";
  settingsPanel.style.display = show ? "block" : "none";
  if (show && latestData?.cfg) {
    const c = latestData.cfg;
    inDex.value = c.dexEngine;
    inFee.value = String(c.maxFeeMicroLamports);
    inTradeSol.value = c.tradeSol;
    inSlippage.value = (c.slippageBps / 100).toFixed(2);
    inDip.value = c.dipTrigger;
    inBounce.value = c.buyBounce;
    inRsi.value = c.rsiMaxBuy;
    inTp.value = c.profitTrigger;
    inTrail.value = c.trailDrop;
    inSl.value = c.stopLoss;
  }
};

async function sendCmd(action, payload = {}) {
  if (!adminPass) return alert("يرجى فتح القفل أولاً");
  if (["BUY", "SELL", "RESET_STATS", "RECLAIM_RENT"].includes(action) && !confirm("تأكيد تنفيذ: " + action + "؟")) return;
  try {
    const res = await fetch("/api/control", {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-admin-pass": adminPass },
      body: JSON.stringify({ action, ...payload })
    });
    const j = await res.json();
    if (!res.ok) {
      alert("❌ " + (j.error || "خطأ"));
      if (res.status === 401) {
        adminPass = "";
        sessionStorage.removeItem("sol_admin_pass");
        updateLockUI();
      }
      return;
    }
    if (j.msg) alert(j.msg);
    ref();
  } catch {
    alert("⚠️ تعذر الاتصال بالخادم");
  }
}

pauseBtn.onclick = () => sendCmd("TOGGLE_PAUSE");
buyBtn.onclick = () => sendCmd("BUY");
sellBtn.onclick = () => sendCmd("SELL");
reclaimBtn.onclick = () => sendCmd("RECLAIM_RENT");
resetBtn.onclick = () => sendCmd("RESET_STATS");

saveCfgBtn.onclick = () => sendCmd("UPDATE_CFG", {
  dexEngine: inDex.value,
  maxFeeMicroLamports: Number(inFee.value),
  tradeSol: Number(inTradeSol.value),
  slippageBps: Math.round(Number(inSlippage.value) * 100),
  dipTrigger: Number(inDip.value),
  buyBounce: Number(inBounce.value),
  rsiMaxBuy: Number(inRsi.value),
  profitTrigger: Number(inTp.value),
  trailDrop: Number(inTrail.value),
  stopLoss: Number(inSl.value)
});

/* 5. CANVAS RENDERING */
let latestData = null, smoothPrice = 0, hoverX = -1, chartDirty = true;

cvs.addEventListener("mousemove", e => { const r = cvs.getBoundingClientRect(); hoverX = e.clientX - r.left; chartDirty = true; });
cvs.addEventListener("mouseleave", () => { hoverX = -1; tip.style.display = "none"; chartDirty = true; });

function resizeCanvas() {
  const dpr = window.devicePixelRatio || 1;
  const W = cvs.clientWidth, H = cvs.clientHeight || 310;
  if (cvs.width !== Math.round(W * dpr) || cvs.height !== Math.round(H * dpr)) {
    cvs.width = W * dpr; cvs.height = H * dpr;
    chartDirty = true;
  }
}
window.addEventListener("resize", resizeCanvas);

function renderLoop() {
  requestAnimationFrame(renderLoop);
  if (!latestData || !latestData.candles || !latestData.candles.length) return;

  const targetP = Number(latestData.lastPrice || 0);
  if (smoothPrice === 0) smoothPrice = targetP;
  else smoothPrice += (targetP - smoothPrice) * 0.15;

  pV.innerText = "$" + smoothPrice.toFixed(2);
  if (!chartDirty && Math.abs(targetP - smoothPrice) < 0.015) return;
  chartDirty = false;

  resizeCanvas();
  const dpr = window.devicePixelRatio || 1;
  const W = cvs.clientWidth, H = cvs.clientHeight || 310;
  const ctx = cvs.getContext("2d");
  ctx.save();
  ctx.scale(dpr, dpr);
  ctx.clearRect(0, 0, W, H);

  const list = latestData.candles.map((c, i) =>
    i === latestData.candles.length - 1
      ? { ...c, close: smoothPrice, high: Math.max(c.high, smoothPrice), low: Math.min(c.low, smoothPrice) }
      : c
  );

  const padL = 12, padR = 62, padT = 18, padB = 24;
  const plotW = W - padL - padR, plotH = H - padT - padB;

  let minP = Infinity, maxP = -Infinity;
  list.forEach(c => { if (c.low < minP) minP = c.low; if (c.high > maxP) maxP = c.high; });
  const span = Math.max(maxP - minP, 0.05);
  minP -= span * 0.08; maxP += span * 0.08;
  const yOf = p => padT + ((maxP - p) / (maxP - minP)) * plotH;

  // Grid lines
  ctx.strokeStyle = "rgba(148, 163, 184, 0.08)";
  ctx.lineWidth = 1;
  ctx.font = "10px monospace";
  ctx.fillStyle = "#7c89a6";
  for (let i = 0; i <= 4; i++) {
    const val = minP + ((maxP - minP) * (i / 4));
    const y = yOf(val);
    ctx.beginPath(); ctx.moveTo(padL, y); ctx.lineTo(W - padR, y); ctx.stroke();
    ctx.fillText("$" + val.toFixed(2), W - padR + 6, y + 3);
  }

  // Area gradient line + Candlesticks
  const step = plotW / list.length;
  const cw = Math.max(2, Math.min(8, step * 0.55));

  ctx.beginPath();
  list.forEach((c, i) => {
    const x = padL + i * step + step / 2;
    const y = yOf(c.close);
    i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
  });
  ctx.strokeStyle = "rgba(79, 209, 197, 0.45)";
  ctx.lineWidth = 1.5;
  ctx.stroke();

  list.forEach((c, i) => {
    const x = padL + i * step + step / 2;
    const up = c.close >= c.open;
    ctx.strokeStyle = up ? "#4fd1c5" : "#f56565";
    ctx.fillStyle = up ? "#4fd1c5" : "#f56565";

    ctx.beginPath();
    ctx.moveTo(x, yOf(c.high));
    ctx.lineTo(x, yOf(c.low));
    ctx.stroke();

    const top = yOf(Math.max(c.open, c.close));
    const h = Math.max(1.5, Math.abs(yOf(c.open) - yOf(c.close)));
    ctx.fillRect(x - cw / 2, top, cw, h);
  });

  ctx.restore();
}
requestAnimationFrame(renderLoop);

async function ref() {
  try {
    const headers = adminPass ? { "x-admin-pass": adminPass } : {};
    const r = await fetch(`/api/status?tf=${selectedTimeframe}`, { headers });
    const d = await r.json();
    latestData = d;
    chartDirty = true;

    bdg.innerText = d.paused ? "⏸️ متوقف" : "🟢 يعمل الآن";
    rsiV.innerText = d.rsi ? Number(d.rsi).toFixed(1) : "-";
    posV.innerText = d.position || "USDC";
    pnlV.innerText = (d.netPnl >= 0 ? "+" : "") + "$" + Number(d.netPnl || 0).toFixed(2);
    pnlV.style.color = (d.netPnl || 0) >= 0 ? "#4fd1c5" : "#f56565";
    winV.innerText = (d.winRate || 0) + "%";
    uV.innerText = d.usdcBalance !== undefined ? "$" + Number(d.usdcBalance).toFixed(2) : "🔒";
    sV.innerText = d.solBalance !== undefined ? Number(d.solBalance).toFixed(3) : "🔒";
    dexV.innerText = d.cfg?.dexEngine || "JUPITER";

    if (Array.isArray(d.logs)) {
      lLst.innerHTML = d.logs.map(l => `<div class="pro-log-row"><span>${l}</span></div>`).join("");
    }
  } catch {}
}
setInterval(ref, 2500);
ref();
