/* Pro Terminal Theme & Layout - Complete Edition (RAM Sync + Zoom/Pan + Trade Markers + Baseline + 200 Candles) */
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
  --accent-mint: #0ecb81;
  --accent-coral: #f6465d;
  --accent-blue: #38bdf8;
  --accent-purple: #8b5cf6;
  --chart-up: #0ecb81;
  --chart-down: #f6465d;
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
  color-scheme: light;
  --bg-main: #ffffff;
  --bg-card: #ffffff;
  --bg-card-inner: #f8fafc;
  --border-subtle: #cbd5e1;
  --text-primary: #0f172a;
  --text-muted: #475569;
  --chart-up: #059669;
  --chart-down: #dc2626;
  background: #ffffff !important;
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

/* Main Grid Structure */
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
  margin-bottom: 10px;
  gap: 8px;
  flex-wrap: wrap;
}
.pro-panel-title {
  font-size: 13px;
  font-weight: 600;
  color: var(--text-primary);
}

/* OHLC Live Ribbon */
.ohlc-bar {
  display: flex;
  gap: 12px;
  flex-wrap: wrap;
  font-family: 'JetBrains Mono', monospace;
  font-size: 11px;
  padding: 5px 10px;
  background: rgba(18, 25, 46, 0.75);
  border: 1px solid var(--border-subtle);
  border-radius: 8px;
  margin-bottom: 8px;
  direction: ltr;
  justify-content: flex-start;
}

/* Stats Mini Grid */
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
  transition: color 0.15s ease;
}

/* Action Buttons */
.pro-trade-pills {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 10px;
  margin: 12px 0;
}
.btn-mint {
  background: var(--accent-mint) !important;
  color: #032216 !important;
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

@media (max-width: 1080px) {
  .pro-top-row, .pro-bottom-row { grid-template-columns: 1fr; }
}
@media (max-width: 600px) {
  .pro-stats-grid { grid-template-columns: repeat(2, 1fr); }
}
`;
document.head.append(terminalStyle);

document.documentElement.lang = "ar";
const noxbotPolishStyle = document.createElement("style");
noxbotPolishStyle.textContent = `
  body { padding: clamp(8px, 1.8vw, 22px) !important; gap: 16px !important; }
  .nox-terminal-navbar-shell { position: static !important; display: block !important; min-height: 0; padding: 0 !important; margin: 0 !important; border: 0 !important; background: transparent !important; box-shadow: none !important; }
  .pro-bottom-row { grid-template-columns: 1fr !important; }
  .nox-terminal-rail { position: absolute; z-index: 1200; left: 0; top: 140px; transform: none; width: 54px; height: min(88vh, 760px); max-height: 760px; max-width: min(390px, calc(100vw - 12px)); padding: 10px 6px; display: flex; flex-direction: column; align-items: center; gap: 10px; overflow-x: hidden; overflow-y: auto; scrollbar-width: thin; border: 1px solid rgba(56,189,248,.36); border-left: 0; border-radius: 0 16px 16px 0; background: linear-gradient(145deg,rgba(18,34,57,.58),rgba(5,13,27,.48)); border-color: rgba(165,220,255,.32); box-shadow: 0 18px 55px rgba(0,0,0,.32), inset 0 1px 0 rgba(255,255,255,.16), inset -1px 0 0 rgba(255,255,255,.08); backdrop-filter: blur(28px) saturate(175%); -webkit-backdrop-filter: blur(28px) saturate(175%); transition: width .24s ease, box-shadow .24s ease, background .24s ease; }
  .nox-terminal-rail:hover, .nox-terminal-rail:focus-within, .nox-terminal-rail.is-open { width: min(390px, calc(100vw - 12px)); align-items: stretch; box-shadow: 0 16px 46px rgba(0,0,0,.55); }
  .nox-terminal-rail > .noxbot-language-wrap { flex: 0 0 46px; align-self: center; margin: 0 0 2px; }
  .nox-terminal-rail-handle { flex: 0 0 58px; width: 40px; min-width: 40px; min-height: 58px; margin: 0; padding: 0; border: 0; border-radius: 11px; background: linear-gradient(180deg,#0ecb81,#38bdf8); color: #03111b; font-size: 17px; cursor: pointer; }
  .nox-terminal-rail-content { display: flex; min-width: 0; flex-direction: column; align-items: stretch; gap: 12px; padding: 2px 4px 12px; opacity: 0; pointer-events: none; transform: translateX(-8px); transition: opacity .16s ease, transform .2s ease; }
  .nox-terminal-rail:hover .nox-terminal-rail-content, .nox-terminal-rail:focus-within .nox-terminal-rail-content, .nox-terminal-rail.is-open .nox-terminal-rail-content { opacity: 1; pointer-events: auto; transform: translateX(0); }
  .nox-terminal-rail .pro-brand { flex-wrap: wrap; gap: 8px; }
  .nox-terminal-rail .pro-nav-actions { display: flex; flex-direction: column; align-items: stretch; gap: 7px; }
  .nox-terminal-rail .pro-nav-actions > * { width: 100%; justify-content: center; }
  .nox-terminal-rail .pro-nav-actions .pro-btn { min-height: 36px; }
  .nox-terminal-rail #quick-execution-panel { width: 100%; min-width: 0; padding: 14px; border-radius: 18px; }
  .nox-terminal-rail #quick-execution-panel .pro-panel-header { flex-wrap: wrap; }
  .nox-terminal-rail #quick-execution-panel .pro-trade-pills { display: grid; }
  .nox-terminal-rail #quick-execution-panel .pro-nav-actions { display: grid !important; grid-template-columns: repeat(2,minmax(0,1fr)); }
  .nox-terminal-rail #quick-execution-panel .pro-nav-actions > * { width: auto; }
  .nox-terminal-rail #quick-execution-panel input, .nox-terminal-rail #quick-execution-panel select { width: 100%; min-width: 0; }
  .nox-terminal-rail #quick-execution-panel .pro-panel-title { font-size: 16px; }

  @media (prefers-reduced-motion: reduce) { .nox-terminal-rail, .nox-terminal-rail-content { transition: none !important; } }
  .pro-navbar { position: sticky; top: 8px; z-index: 20; backdrop-filter: blur(18px); background: rgba(12,17,32,.88); border-color: rgba(125,211,252,.16); box-shadow: 0 12px 32px rgba(0,0,0,.18); }
  .pro-panel { background: linear-gradient(145deg, rgba(15,25,45,.98), rgba(8,14,27,.98)); border-color: rgba(148,163,184,.16); box-shadow: 0 16px 42px rgba(0,0,0,.18); }
  .pro-panel-title { letter-spacing: -.01em; }
  .pro-mini-card { border-color: rgba(148,163,184,.16); transition: transform .16s ease, border-color .16s ease; }
  .pro-mini-card:hover { transform: translateY(-2px); border-color: rgba(56,189,248,.38); }
  .pro-btn, .btn-mint, .btn-coral { min-height: 40px; transition: transform .16s ease, filter .16s ease, border-color .16s ease; }
  .pro-btn:hover, .btn-mint:hover, .btn-coral:hover { transform: translateY(-1px); filter: brightness(1.1); }
  .pro-btn:focus-visible, button:focus-visible, input:focus-visible, select:focus-visible { outline: 2px solid #38bdf8; outline-offset: 2px; }
  input, select { min-height: 40px; }
  .pro-log-table { scrollbar-width: thin; scrollbar-color: rgba(125,211,252,.35) transparent; }
  canvas { max-width: 100%; }
  @media (max-width: 700px) {
    body { padding: 8px !important; gap: 10px !important; }
    .pro-navbar { top: 4px; padding: 10px; border-radius: 12px; }
    .pro-brand { font-size: 14px; }
    .pro-nav-actions { gap: 6px; }
    .pro-btn { padding: 7px 9px; font-size: 11px; }
    .pro-panel { padding: 12px; border-radius: 13px; }
    .pro-top-row, .pro-bottom-row { gap: 10px; }
    .pro-stats-grid { gap: 6px; }
    .pro-mini-card { padding: 9px 6px; }
    .pro-mini-val { font-size: 12px; }
    .ohlc-bar { gap: 7px; font-size: 10px; }
  }
  @media (prefers-reduced-motion: reduce) {
    *, *::before, *::after { scroll-behavior: auto !important; transition: none !important; animation: none !important; }
  }
`;
document.head.append(noxbotPolishStyle);

document.documentElement.dir = "rtl";
const el = (tag, cls = "", txt = "") => {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (txt) e.innerText = txt;
  return e;
};

/* Collective subscription panel styles */
const collectiveStyleElement = document.createElement("style");
collectiveStyleElement.textContent = ".collective-panel {\n  background: linear-gradient(135deg, rgba(14, 203, 129, 0.08), rgba(56, 189, 248, 0.05)), var(--bg-card);\n  border: 1px solid rgba(56, 189, 248, 0.22);\n  border-radius: 16px;\n  padding: 18px;\n  display: grid;\n  gap: 12px;\n}\n.collective-panel-head { display:flex; justify-content:space-between; align-items:center; gap:10px; flex-wrap:wrap; }\n.collective-panel h2 { margin:0; font-size:16px; color:var(--text-primary); }\n.collective-status { display:inline-flex; align-items:center; gap:7px; border-radius:999px; padding:6px 10px; background:rgba(245,158,11,.12); color:#fbbf24; font-size:12px; font-weight:700; }\n.collective-stats { display:grid; grid-template-columns:repeat(3,minmax(0,1fr)); gap:9px; }\n.collective-stat { background:var(--bg-card-inner); border:1px solid var(--border-subtle); border-radius:10px; padding:11px; }\n.collective-stat small { display:block; color:var(--text-muted); font-size:11px; margin-bottom:5px; }\n.collective-stat strong { font-size:14px; }\n.collective-note { margin:0; color:var(--text-muted); font-size:12px; line-height:1.8; }\n.collective-action { justify-self:start; border:1px solid var(--border-subtle); border-radius:9px; padding:9px 13px; background:var(--bg-card-inner); color:var(--text-muted); font-weight:700; cursor:not-allowed; }\n@media(max-width:600px){.collective-stats{grid-template-columns:1fr 1fr}.collective-panel{padding:14px}}\n.collective-wallet { display:grid; gap:8px; padding:12px; border:1px solid var(--border-subtle); border-radius:12px; background:var(--bg-card-inner); min-width:0; }\n.collective-wallet small { color:var(--text-muted); font-size:11px; }\n.collective-wallet-address { direction:ltr; text-align:left; overflow-wrap:anywhere; color:var(--accent-blue); font-size:12px; user-select:all; }\n.collective-wallet-actions { display:flex; gap:10px; align-items:center; flex-wrap:wrap; }\n.collective-explorer { color:var(--accent-blue); font-size:12px; text-decoration:none; }\n.collective-explorer:hover { text-decoration:underline; } \n";
document.head.append(collectiveStyleElement);


/* Noxbot premium homepage experience */
const landingStyle = document.createElement("style");
landingStyle.textContent = `
  body { max-width: 1440px; padding: clamp(10px,2vw,26px) !important; gap: 18px !important; }
  .nox-hero { position:relative; overflow:hidden; display:grid; grid-template-columns:1.25fr .75fr; gap:22px; align-items:center; padding:clamp(22px,4vw,48px); border:1px solid rgba(103,232,249,.22); border-radius:26px; background: radial-gradient(circle at 12% 15%,rgba(14,203,129,.18),transparent 36%), radial-gradient(circle at 88% 10%,rgba(56,189,248,.20),transparent 34%), linear-gradient(135deg,#101d34,#080f1d 72%); box-shadow:0 24px 70px rgba(0,0,0,.28); }
  .nox-hero:after { content:""; position:absolute; width:280px;height:280px;border:1px solid rgba(125,211,252,.12);border-radius:50%;left:-100px;bottom:-180px;box-shadow:0 0 0 28px rgba(125,211,252,.025),0 0 0 58px rgba(125,211,252,.02);pointer-events:none; }
  .nox-hero-copy { position:relative;z-index:1;display:grid;gap:13px; }
  .nox-eyebrow { color:#67e8f9;font-size:11px;font-weight:800;letter-spacing:.16em; }
  .nox-hero h1 { margin:0;color:#f8fbff;font-size:clamp(27px,4vw,46px);line-height:1.25;letter-spacing:-.04em; }
  .nox-hero p { margin:0;max-width:650px;color:#a9bad2;font-size:14px;line-height:2; }
  .nox-hero-actions { display:flex;gap:10px;flex-wrap:wrap;margin-top:5px; }
  .nox-hero-link { display:inline-flex;align-items:center;justify-content:center;min-height:44px;padding:0 18px;border-radius:12px;text-decoration:none;font-size:13px;font-weight:800;background:linear-gradient(135deg,#0ecb81,#31d7b0);color:#032419;border:1px solid transparent; }
  .nox-hero-link.secondary { background:rgba(148,163,184,.08);border-color:rgba(148,163,184,.2);color:#e2f3ff; }
  .nox-hero-visual { position:relative;z-index:1;display:grid;gap:10px;padding:18px;border:1px solid rgba(125,211,252,.18);border-radius:20px;background:rgba(4,12,24,.62);backdrop-filter:blur(14px); }
  .nox-hero-metric { display:flex;justify-content:space-between;align-items:center;gap:12px;padding:12px 13px;border:1px solid rgba(148,163,184,.12);border-radius:12px;background:rgba(255,255,255,.025); }
  .nox-hero-metric span { color:#8fa4bf;font-size:12px; }.nox-hero-metric strong { color:#e8f7ff;font-size:14px; }
  .nox-hero-metric em { color:#34d399;font-size:11px;font-style:normal;font-weight:800; }
  .pro-navbar { border-radius:16px !important; }
  .collective-panel { border-radius:20px !important; padding:clamp(16px,2.5vw,26px) !important; background:radial-gradient(circle at 100% 0%,rgba(14,203,129,.10),transparent 36%),linear-gradient(145deg,#101e33,#091321) !important; border-color:rgba(52,211,153,.23) !important; box-shadow:0 18px 48px rgba(0,0,0,.2); }
  .collective-stat { border-radius:13px !important;padding:14px !important; }.collective-stat strong {line-height:1.7}
  .collective-wallet { border-radius:14px !important;padding:15px !important; }
  @media(max-width:760px){.nox-hero{grid-template-columns:1fr;padding:22px 17px;border-radius:19px}.nox-hero h1{font-size:29px}.nox-hero-visual{padding:12px}.nox-hero-actions>*{flex:1}.nox-hero-link{width:100%}}
  @media(prefers-reduced-motion:no-preference){.nox-hero-visual{animation:noxFloat 7s ease-in-out infinite}@keyframes noxFloat{0%,100%{transform:translateY(0)}50%{transform:translateY(-5px)}}}
`;
document.head.append(landingStyle);

/* Complete middle + lower dashboard redesign */
const dashboardStyle = document.createElement("style");
dashboardStyle.textContent = `
  body { gap: clamp(14px,2vw,22px) !important; }
  .pro-top-row { grid-template-columns:minmax(0,1.65fr) minmax(320px,1fr); gap:18px; align-items:stretch; }
  .pro-panel { position:relative; min-width:0; overflow:hidden; padding:clamp(16px,2vw,24px); border-radius:22px; border:1px solid rgba(126,174,218,.19); background:linear-gradient(155deg,rgba(17,31,53,.98),rgba(7,15,29,.99)); box-shadow:0 20px 55px rgba(0,0,0,.24),inset 0 1px 0 rgba(255,255,255,.025); }
  .pro-panel:before { content:"";position:absolute;inset:0 0 auto;height:2px;background:linear-gradient(90deg,transparent,rgba(56,189,248,.65),rgba(52,211,153,.55),transparent);opacity:.8;pointer-events:none; }
  .pro-panel-header { min-height:36px; margin-bottom:14px; padding-bottom:11px; border-bottom:1px solid rgba(148,163,184,.12); }
  .pro-panel-title { font-size:14px; font-weight:850; letter-spacing:-.02em; color:#eff8ff; }
  .pro-mini-label { font-size:11px; line-height:1.7; color:#91a7c2; }
  .pro-top-row > .pro-panel:first-child { background:radial-gradient(ellipse at 15% 0%,rgba(14,203,129,.08),transparent 38%),linear-gradient(155deg,#101d32,#080f1d 75%); }
  .pro-top-row > .pro-panel:first-child canvas { border-radius:15px !important; background:linear-gradient(180deg,#071321,#050b15) !important; border:1px solid rgba(99,151,194,.19) !important; box-shadow:inset 0 0 35px rgba(0,0,0,.18); }
  .ohlc-bar { padding:10px 13px; border-radius:12px; background:rgba(4,12,24,.72); border-color:rgba(125,169,210,.16); }
  .pro-stats-grid { grid-template-columns:repeat(2,minmax(0,1fr)); gap:10px; margin-top:0; }
  .pro-mini-card { min-height:82px; position:relative; overflow:hidden; align-items:flex-start; text-align:right; padding:13px 14px; border-radius:15px; border:1px solid rgba(125,169,210,.17); background:linear-gradient(145deg,rgba(19,37,61,.86),rgba(8,19,34,.95)); gap:8px; }
  .pro-mini-card:after { content:"";position:absolute;width:64px;height:64px;border-radius:50%;left:-28px;bottom:-36px;background:rgba(56,189,248,.07);pointer-events:none; }
  .pro-mini-label { font-size:11px; color:#91a7c2; }
  .pro-mini-val { font-size:clamp(14px,1.5vw,18px); font-weight:850; color:#f2f8ff; direction:ltr; text-align:right; overflow-wrap:anywhere; }
  .collective-panel { position:relative; overflow:hidden; padding:clamp(18px,2.4vw,30px) !important; border-radius:23px !important; border:1px solid rgba(52,211,153,.23) !important; background:radial-gradient(ellipse at 100% 0%,rgba(14,203,129,.14),transparent 34%),radial-gradient(ellipse at 0% 100%,rgba(56,189,248,.07),transparent 40%),linear-gradient(145deg,#10243a,#081321 72%) !important; box-shadow:0 22px 55px rgba(0,0,0,.25),inset 0 1px 0 rgba(255,255,255,.035); gap:17px !important; }
  .collective-panel:before { content:"";position:absolute;top:0;right:7%;left:7%;height:2px;background:linear-gradient(90deg,transparent,#34d399,#38bdf8,transparent); }
  .collective-panel-head { padding-bottom:13px; border-bottom:1px solid rgba(148,163,184,.13); }
  .collective-panel h2 { color:#f0fbff !important; font-size:clamp(17px,2vw,21px) !important; font-weight:850; }
  .collective-status { padding:8px 13px; border:1px solid rgba(52,211,153,.22); background:rgba(16,185,129,.10); color:#6ee7b7; }
  .collective-stats { grid-template-columns:repeat(3,minmax(0,1fr)); gap:12px; }
  .collective-stat { min-height:94px; display:flex; flex-direction:column; justify-content:center; gap:9px; padding:16px !important; border-radius:16px !important; border:1px solid rgba(125,169,210,.16) !important; background:linear-gradient(145deg,rgba(20,40,64,.9),rgba(7,19,34,.9)) !important; }
  .collective-stat small { color:#91a7c2; font-size:11px; }
  .collective-stat strong { color:#e9f7ff; font-size:clamp(13px,1.3vw,16px); line-height:1.7; }
  .collective-wallet { padding:17px !important; gap:11px; border-radius:16px !important; border-color:rgba(56,189,248,.23) !important; background:linear-gradient(120deg,rgba(5,18,33,.96),rgba(8,26,42,.94)) !important; }
  .collective-wallet small { color:#9cb2ca; }
  .collective-wallet-address { display:block; padding:12px 14px; border-radius:10px; background:rgba(2,8,18,.72); border:1px solid rgba(125,169,210,.12); color:#7dd3fc !important; font-size:clamp(11px,1.1vw,13px) !important; }
  .collective-wallet-actions { gap:12px; }
  .collective-wallet-actions .pro-btn { min-height:42px; padding:9px 16px; border-radius:11px; background:rgba(56,189,248,.10); border-color:rgba(56,189,248,.22); color:#b9e9ff; }
  .collective-explorer { display:inline-flex;align-items:center;min-height:40px;padding:8px 12px;border-radius:10px;background:rgba(148,163,184,.07); }
  .collective-note { color:#a8bad0 !important; font-size:12px !important; line-height:2 !important; }
  .collective-action { justify-self:stretch; min-height:48px; padding:12px 18px !important; border-radius:12px !important; border:1px solid rgba(52,211,153,.28) !important; background:linear-gradient(110deg,rgba(16,185,129,.18),rgba(56,189,248,.12)) !important; color:#baf7df !important; font-size:13px; font-weight:850; }
  .collective-action:disabled { opacity:.55; filter:saturate(.55); }
  .pro-bottom-row { grid-template-columns:minmax(310px,.9fr) minmax(0,1.75fr); gap:18px; align-items:stretch; }
  .pro-bottom-row .pro-panel { min-height:300px; }
  .pro-trade-pills { gap:11px; margin:16px 0; }
  .btn-mint,.btn-coral { min-height:48px !important; border-radius:13px !important; font-size:13px !important; letter-spacing:.01em; box-shadow:0 8px 22px rgba(0,0,0,.18); }
  .btn-mint { background:linear-gradient(135deg,#22c98b,#0eaa78) !important; color:#03271c !important; }
  .btn-coral { background:linear-gradient(135deg,#fb6477,#d93656) !important; }
  .pro-nav-actions { gap:8px; }
  .pro-nav-actions .pro-btn { min-height:40px; padding:8px 11px; border-radius:11px; background:rgba(148,163,184,.07); border-color:rgba(148,163,184,.17); }
  .pro-nav-actions .pro-btn.active { background:rgba(56,189,248,.13); border-color:rgba(56,189,248,.4); color:#7dd3fc; }
  #walletStatus, .pro-bottom-row .pro-mini-label { overflow-wrap:anywhere; }
  .pro-log-table { max-height:440px; border:1px solid rgba(125,169,210,.12); border-radius:13px; background:rgba(3,10,20,.35); }
  .pro-log-row { min-height:42px; padding:10px 13px; border-bottom-color:rgba(125,169,210,.10); gap:12px; }
  .pro-log-row:nth-child(even) { background:rgba(148,163,184,.025); }
  .pro-log-row:hover { background:rgba(56,189,248,.06); }
  @media(max-width:1050px){.pro-top-row{grid-template-columns:1fr}.pro-bottom-row{grid-template-columns:1fr}.pro-bottom-row .pro-panel{min-height:unset}.pro-log-table{max-height:360px}}
  @media(max-width:650px){
    .pro-top-row,.pro-bottom-row{gap:11px}
    .pro-panel{padding:14px;border-radius:17px}
    .pro-panel-header{align-items:flex-start}
    .pro-panel-title{font-size:13px}
    .pro-stats-grid{grid-template-columns:repeat(2,minmax(0,1fr));gap:7px}
    .pro-mini-card{min-height:75px;padding:10px}
    .pro-mini-val{font-size:14px}
    .collective-panel{padding:16px !important;border-radius:18px !important;gap:13px !important}
    .collective-stats{grid-template-columns:1fr;gap:8px}
    .collective-stat{min-height:74px;padding:13px !important}
    .collective-wallet-address{font-size:10px !important;line-height:1.8;word-break:break-all}
    .collective-wallet-actions{align-items:stretch;flex-direction:column}
    .collective-wallet-actions>*{width:100%;text-align:center;justify-content:center}
    .pro-trade-pills{gap:8px}
    .btn-mint,.btn-coral{font-size:11px !important;padding:10px 6px !important}
    .pro-nav-actions .pro-btn{font-size:10px;padding:7px 9px}
    .pro-log-row{padding:9px 8px;font-size:10px}
  }
`;
document.head.append(dashboardStyle);

const chartControlsStyle = document.createElement("style");
chartControlsStyle.textContent = `
  #market-terminal .chart-control-row { align-items:center; }
  #market-terminal .chart-control-row .pro-nav-actions { display:flex;align-items:center;flex-wrap:wrap;gap:7px;min-width:0; }
  #market-terminal .chart-control-row .pro-btn { white-space:nowrap; }
  @media(max-width:650px) {
    #market-terminal .chart-control-row { align-items:stretch; }
    #market-terminal .chart-control-row .pro-nav-actions { justify-content:flex-start; }
    #market-terminal .chart-control-row .chart-timeframe-controls { display:grid;grid-template-columns:repeat(3,minmax(0,1fr));width:100%; }
    #market-terminal .chart-control-row .chart-zoom-controls { display:grid;grid-template-columns:repeat(3,minmax(0,1fr));width:100%; }
    #market-terminal .chart-control-row .pro-btn { min-width:0; }
  }
`;
document.head.append(chartControlsStyle);

const landingHero = el("section", "nox-hero");
const heroCopy = el("div", "nox-hero-copy");
heroCopy.append(el("span","nox-eyebrow","NOXBOT  /  SOLANA INTELLIGENCE"));
const heroTitle = el("h1","","Noxbot — منصة موحدة لمتابعة السوق وإدارة البوتات");
const heroText = el("p","","تابع الأسعار والمؤشرات الحية، واستكشف السوق، وأدر البوتات التجريبية والحسابات من واجهة واحدة. التداول الحقيقي منفصل ويعمل فقط عند تفعيل بوابات Render ومراجعة ضوابط الأمان.");
const heroActions = el("div","nox-hero-actions");
const heroTradeLink = el("a","nox-hero-link","استكشف منصة التداول");
heroTradeLink.href="#market-terminal";
const heroPoolLink = el("a","nox-hero-link secondary","🔗 ربط المحفظة");
heroPoolLink.href="/collective";
const heroAccountLink = el("a", "nox-hero-link secondary", "التسجيل وتسجيل الدخول");
heroAccountLink.href="/account";
const publicSfuLink = el("a", "nox-hero-link secondary nox-public-sfu-link", "🌐 غرفة التواصل المباشر للجميع");
publicSfuLink.href = "/community";
publicSfuLink.setAttribute("aria-label", "🌐 غرفة التواصل المباشر للجميع");
publicSfuLink.title = "غرفة عامة للصوت والفيديو داخل Noxbot؛ يمكن للزوار الانضمام دون إنشاء حساب، والمكالمات الخاصة تتطلب تسجيل الدخول.";
heroActions.append(heroTradeLink,heroPoolLink,heroAccountLink,publicSfuLink);
heroCopy.append(heroTitle,heroText);
const heroVisual = el("div","nox-hero-visual");
for (const [label,value,tag] of [["تحليلات السوق","SOL / USD","مؤشرات مباشرة"],["إدارة الصندوق","لوحة موحدة","إيداع وسجل"],["اتصال المحافظ","Solana Wallets","محافظ متعددة"]]) {
 const metric=el("div","nox-hero-metric"); metric.append(el("span","",label),el("strong","",value),el("em","",tag));heroVisual.append(metric);
}
landingHero.append(heroCopy,heroVisual);

/* 1. TOP NAVBAR */
const navbar = el("header", "pro-navbar");
const brand = el("div", "pro-brand");
const wsBadge = el("span", "pro-mini-label", "⚡ بث مباشر: جاري الربط");
wsBadge.style.color = "#fbbf24";
brand.append(el("div", "pro-logo-dot", "⚡"), el("span", "", "NOXBOT TRADING WORKSPACE"), wsBadge);

const navActions = el("div", "pro-nav-actions");
const bdg = el("span", "pro-btn", "جاري الاتصال...");
bdg.style.color = "#0ecb81";

let themeMode = localStorage.getItem("noxbot_theme_mode") || "auto";
if (!["auto", "day", "night"].includes(themeMode)) themeMode = "auto";
let activeTheme = "midnight";
const themeToggle = el("button", "pro-btn nox-theme-toggle");
themeToggle.type = "button";
themeToggle.setAttribute("aria-label", "تبديل الوضع النهاري والليلي");
themeToggle.style.cssText = "min-width:46px;min-height:40px;padding:8px 13px;font-size:19px;line-height:1;";
function resolvedTheme() {
  if (themeMode === "day") return "light";
  if (themeMode === "night") return "midnight";
  const hour = new Date().getHours();
  return hour >= 6 && hour < 18 ? "light" : "midnight";
}
function applyTheme() {
  activeTheme = resolvedTheme();
  document.body.dataset.theme = activeTheme;
  themeToggle.textContent = activeTheme === "light" ? "☀️" : "🌙";
  const modeLabel = themeMode === "auto" ? "تلقائي حسب توقيت هاتفك" : themeMode === "day" ? "نهاري يدوي" : "ليلي يدوي";
  themeToggle.title = modeLabel + " — اضغط للتبديل بين تلقائي ونهاري وليلي";
  themeToggle.setAttribute("aria-label", modeLabel);
}
themeToggle.onclick = () => {
  themeMode = themeMode === "auto" ? "day" : themeMode === "day" ? "night" : "auto";
  try { localStorage.setItem("noxbot_theme_mode", themeMode); } catch {}
  applyTheme();
};
navActions.append(themeToggle);
const themeClockTimer = window.setInterval(() => {
  if (themeMode === "auto") applyTheme();
}, 60_000);

const ownerAccessBar = el("div", "nox-owner-access");
ownerAccessBar.style.cssText = "display:flex;align-items:center;justify-content:flex-end;gap:10px;flex-wrap:wrap;padding:10px 12px;margin:0 0 10px;border:1px solid rgba(56,189,248,.22);border-radius:14px;background:linear-gradient(100deg,rgba(12,31,52,.92),rgba(7,17,31,.9));";
const ownerAccessHint = el("span", "pro-mini-label", "منطقة المالك مقفلة — أدوات الإدارة غير ظاهرة للزوار");
const unlockBtn = el("button", "pro-btn active", "🔐 دخول المالك");
unlockBtn.type = "button";
unlockBtn.style.cssText = "min-height:40px;padding:9px 16px;border-radius:11px;font-weight:850;";
ownerAccessBar.append(ownerAccessHint, unlockBtn);
navActions.append(bdg);
const languageWrap = document.createElement("label");
languageWrap.className = "noxbot-language-wrap noxbot-language-main";
languageWrap.setAttribute("aria-label", "Language");
const languageSelect = document.createElement("select");
languageSelect.id = "noxbotLanguage";
languageSelect.className = "noxbot-language-select";
languageSelect.setAttribute("aria-label", "Language");
const languageOptions = [
  ["ar","🇪🇬 العربية"],["en","🇺🇸 English"],["fr","🇫🇷 Français"],["es","🇪🇸 Español"],
  ["de","🇩🇪 Deutsch"],["pt","🇧🇷 Português"],["tr","🇹🇷 Türkçe"],["ru","🇷🇺 Русский"],
  ["zh","🇨🇳 简体中文"],["ja","🇯🇵 日本語"],["ko","🇰🇷 한국어"],["hi","🇮🇳 हिन्दी"],["id","🇮🇩 Bahasa Indonesia"]
];
for (const [code, label] of languageOptions) {
  const option = document.createElement("option");
  option.value = code;
  option.textContent = label;
  languageSelect.append(option);
}
languageSelect.value = localStorage.getItem("noxbot-language-v2") || localStorage.getItem("noxbot-language") || "ar";
languageSelect.addEventListener("change", async () => {
  const selectedLanguage = languageSelect.value;
  try { localStorage.setItem("noxbot-language-v2", selectedLanguage); localStorage.setItem("noxbot-language", selectedLanguage); } catch {}
  try {
    if (!window.NoxI18n || typeof window.NoxI18n.setLanguage !== "function") {
      await new Promise((resolve, reject) => {
        const retry = document.createElement("script");
        retry.src = "/i18n.js?v=20261221-2-retry";
        retry.async = true;
        retry.onload = resolve;
        retry.onerror = () => reject(new Error("تعذر تنزيل /i18n.js"));
        document.head.appendChild(retry);
      });
    }
    if (!window.NoxI18n || typeof window.NoxI18n.setLanguage !== "function") {
      throw new Error("محرك الترجمة لم يبدأ بعد تحميل الملف");
    }
    window.NoxI18n.setLanguage(selectedLanguage);
  } catch (error) {
    console.error("Noxbot translation engine load failed:", error);
    alert("تعذر تحميل محرك الترجمة. تحقق من اتصال الإنترنت ثم أعد المحاولة.");
  }
  document.querySelectorAll(".noxbot-language-select").forEach(el => {
    if (el.value !== selectedLanguage) el.value = selectedLanguage;
  });
});
languageWrap.append(languageSelect);
/* The legacy glowing lightning rail has been retired. */
/* Keep the workspace heading and its theme/account buttons out of the floating rail. */
const liveRoomLink = el("a", "pro-btn", "📡 البث المباشر الجماعي");
liveRoomLink.href = "/live-room";
liveRoomLink.style.textDecoration = "none";
liveRoomLink.style.display = "inline-flex";
liveRoomLink.style.alignItems = "center";
navActions.append(liveRoomLink, languageWrap);
navbar.classList.add("nox-terminal-navbar-shell");
navbar.append(brand);
applyTheme(activeTheme);

/* 2. TOP ROW: DUAL CHARTS (BASELINE AREA + ZOOMABLE TRADINGVIEW CANDLES) + STATS */
const topRow = el("div", "pro-top-row");
topRow.id = "market-terminal";

const chartPanel = el("section", "pro-panel");
chartPanel.style.position = "relative";

// Top Chart Header (Baseline Chart)
const chartHead = el("div", "pro-panel-header");
chartHead.append(
  el("span", "pro-panel-title", "⚡ مخطط خط الأساس اللحظي (Baseline Area)"),
  el("span", "pro-mini-label", "🟢 أعلى من الأساس • 🔴 أسفل الأساس")
);

const cvsLine = document.createElement("canvas");
cvsLine.id = "nox-baseline-chart";
cvsLine.setAttribute("role", "img");
cvsLine.setAttribute("aria-label", "مخطط خط الأساس اللحظي لسعر SOL");
cvsLine.style.cssText = "width:100%;height:185px;display:block;border-radius:10px;background:#070b16;border:1px solid rgba(148,163,184,0.1);cursor:crosshair;margin-bottom:14px";

// Bottom Chart Header (TradingView Style Candlesticks + Zoom Controls)
const candleHead = el("div", "pro-panel-header");
const candleCountBadge = el("span", "pro-mini-label", "🕯️ 200 شمعة احترافية • EMA 9 / 21");
candleHead.append(el("span", "pro-panel-title", "مخطط الشموع اليابانية الاحترافي (SOL/USD)"), candleCountBadge);

const controlsRow = el("div", "pro-panel-header");
controlsRow.classList.add("chart-control-row");
controlsRow.style.cssText = "display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap;margin-bottom:8px;";

const tfBar = el("div", "pro-nav-actions");
tfBar.classList.add("chart-timeframe-controls");
tfBar.setAttribute("role", "group");
tfBar.setAttribute("aria-label", "الفترة الزمنية للمخطط");
let selectedTimeframe = 0; // 0 = Instant 0s Tick Candles
const tfBtns = new Map();
for (const [tf, label] of [[0, "⚡ 0 ثانية"], [1, "1 د"], [5, "5 د"], [15, "15 د"], [60, "1 ساعة"]]) {
  const b = el("button", "pro-btn" + (tf === 0 ? " active" : ""), label);
  b.type = "button";
  b.setAttribute("aria-pressed", String(tf === 0));
  b.onclick = () => {
    selectedTimeframe = tf;
    panOffset = 0;
    tfBtns.forEach((btn, k) => {
      const active = k === tf;
      btn.classList.toggle("active", active);
      btn.setAttribute("aria-pressed", String(active));
    });
    scheduleChartRender();
    if (tf > 0) ref();
  };
  tfBtns.set(tf, b);
  tfBar.append(b);
}

// Zoom Controls (+ / - / Reset)
const zoomBar = el("div", "pro-nav-actions");
zoomBar.classList.add("chart-zoom-controls");
zoomBar.setAttribute("role", "group");
zoomBar.setAttribute("aria-label", "تكبير وتصغير المخطط");
let visibleCandlesCount = 70;
let panOffset = 0;

const zoomInBtn = el("button", "pro-btn", "🔍+");
zoomInBtn.title = "تكبير الشموع";
const zoomOutBtn = el("button", "pro-btn", "🔍-");
zoomOutBtn.title = "تصغير الشموع";
const zoomResetBtn = el("button", "pro-btn", "↺");
zoomResetBtn.title = "إعادة ضبط العرض";

zoomInBtn.onclick = () => {
  visibleCandlesCount = Math.max(15, visibleCandlesCount - 15);
  scheduleChartRender();
};
zoomOutBtn.onclick = () => {
  visibleCandlesCount = Math.min(200, visibleCandlesCount + 20);
  scheduleChartRender();
};
zoomResetBtn.onclick = () => {
  visibleCandlesCount = 70;
  panOffset = 0;
  scheduleChartRender();
};
zoomBar.append(zoomInBtn, zoomOutBtn, zoomResetBtn);
controlsRow.append(tfBar, zoomBar);

// Professional OHLC Ribbon Bar
const ohlcBar = el("div", "ohlc-bar");
ohlcBar.innerHTML = `<span style="color:#7c89a6">SOL/USD</span> <span>O: -</span> <span>H: -</span> <span>L: -</span> <span>C: -</span>`;

const cvsCandle = document.createElement("canvas");
cvsCandle.id = "nox-candlestick-chart";
cvsCandle.setAttribute("role", "img");
cvsCandle.setAttribute("aria-label", "مخطط الشموع اليابانية لسعر SOL");
cvsCandle.style.cssText = "width:100%;height:265px;display:block;border-radius:10px;background:var(--bg-card-inner);border:1px solid var(--border-subtle);cursor:grab";

// Mount both chart sections and their controls; the candle canvas was previously created but never attached.
chartPanel.append(chartHead, cvsLine, candleHead, controlsRow, ohlcBar, cvsCandle);

// Stats Panel
const statsPanel = el("section", "pro-panel");
statsPanel.append(el("div", "pro-panel-header", "المؤشرات اللحظية والمحفظة"));
const statsGrid = el("div", "pro-stats-grid");

const mkMiniCard = (label, color = "var(--text-primary)") => {
  const card = el("div", "pro-mini-card");
  const val = el("div", "pro-mini-val", "جارٍ الاتصال...");
  val.style.color = color;
  card.append(el("div", "pro-mini-label", label), val);
  statsGrid.append(card);
  return val;
};

const pV = mkMiniCard("سعر SOL اللحظي", "#38bdf8");
const rsiV = mkMiniCard("RSI (14) فوري", "#fbbf24");
const trendV = mkMiniCard("إشارة EMA 9/21", "#0ecb81");
const posV = mkMiniCard("وضع البوت", "#a78bfa");
const activePnlV = mkMiniCard("ربح الصفقة الحالية", "#94a3b8");
const pnlV = mkMiniCard("إجمالي الربح الصافي", "#0ecb81");
const winV = mkMiniCard("نسبة النجاح", "#8b5cf6");
const totalBalV = mkMiniCard("إجمالي المحفظة", "#38bdf8");
const uV = mkMiniCard("رصيد USDC", "#34d399");
const sV = mkMiniCard("رصيد SOL", "#c084fc");

statsPanel.append(statsGrid);
topRow.append(chartPanel, statsPanel);

/* 3. BOTTOM ROW: EXECUTION CONTROLS + LIVE LOGS TABLE */
const bottomRow = el("div", "pro-bottom-row");

const ctrlPanel = el("section", "pro-panel");
ctrlPanel.id = "quick-execution-panel";
const ctrlHead = el("div", "pro-panel-header");
const lockInfo = el("span", "pro-mini-label", "🔒 أوامر المحرك الحقيقي للمالك فقط • المحاكاة في منطقة العميل");
ctrlHead.append(el("span", "pro-panel-title", "لوحة تحكم المالك"), lockInfo);

const tradePills = el("div", "pro-trade-pills");
const buyBtn = el("button", "btn-mint", "شراء حقيقي (المالك)");
const sellBtn = el("button", "btn-coral", "بيع حقيقي (المالك)");
tradePills.append(buyBtn, sellBtn);

const quickTools = el("div", "pro-nav-actions");
quickTools.style.marginTop = "6px";
const pauseBtn = el("button", "pro-btn", "⏯️ تشغيل / إيقاف");
const settingsToggleBtn = el("button", "pro-btn", "⚙️ الإعدادات المتقدمة");
const reclaimBtn = el("button", "pro-btn", "♻️ استرداد الإيجار");
const resetBtn = el("button", "pro-btn", "🧹 مسح السجل");
const walletCheckBtn = el("button", "pro-btn", "🔍 فحص المحفظة");
quickTools.append(pauseBtn, settingsToggleBtn, reclaimBtn, resetBtn, walletCheckBtn);

const walletStatus = el("div", "pro-mini-label", "حالة المحفظة: لم يتم الفحص بعد");
walletStatus.style.cssText = "margin-top:10px;line-height:1.8;direction:rtl;overflow-wrap:anywhere";

const adminOverview = el("section", "nox-admin-overview");
adminOverview.style.cssText = "display:none;margin-top:12px;padding:12px;border:1px solid rgba(56,189,248,.2);border-radius:14px;background:rgba(3,10,22,.62)";
const adminOverviewHead = el("div", "pro-panel-header");
adminOverviewHead.append(el("span", "pro-panel-title", "🛡️ مركز مراقبة الموقع"));
const adminRefreshBtn = el("button", "pro-btn", "↻ تحديث الحالة");
adminRefreshBtn.type = "button";
adminOverviewHead.append(adminRefreshBtn);
const adminOverviewText = el("div", "pro-mini-label", "اضغط تحديث الحالة لقراءة حالة الخادم والصندوق من واجهات الحالة الفعلية.");
adminOverviewText.style.cssText = "line-height:1.9;white-space:pre-line;overflow-wrap:anywhere";
const adminAuditTitle = el("div", "pro-panel-title", "سجل تدقيق المسؤول");
adminAuditTitle.style.marginTop = "12px";
const adminAuditList = el("div", "pro-mini-label", "لا توجد سجلات معروضة بعد.");
adminAuditList.style.cssText = "line-height:1.8;white-space:pre-line;overflow-wrap:anywhere;max-height:220px;overflow:auto;padding:8px;border:1px solid rgba(148,163,184,.16);border-radius:10px";
const adminReportsTitle = el("div", "pro-panel-title", "بلاغات المجتمع");
adminReportsTitle.style.marginTop = "12px";
const adminReportsList = el("div", "pro-mini-label", "لا توجد بلاغات معروضة بعد.");
adminReportsList.style.cssText = "display:grid;gap:8px;line-height:1.8;overflow-wrap:anywhere;max-height:300px;overflow:auto;padding:8px;border:1px solid rgba(148,163,184,.16);border-radius:10px";
adminOverview.append(adminOverviewHead, adminOverviewText, adminAuditTitle, adminAuditList, adminReportsTitle, adminReportsList);
const adminAiPanel = el("section", "nox-admin-ai-panel");
adminAiPanel.style.cssText = "display:grid;gap:8px;margin-top:14px;padding-top:12px;border-top:1px solid rgba(56,189,248,.2)";
const adminAiTitle = el("div", "pro-panel-title", "🤖 Noxbot AI Control Center");
const adminAiMessages = el("div", "");
adminAiMessages.style.cssText = "display:flex;flex-direction:column;gap:7px;max-height:260px;overflow:auto;padding:8px;border:1px solid rgba(148,163,184,.16);border-radius:10px;background:rgba(2,8,18,.55);white-space:pre-wrap;overflow-wrap:anywhere";
const adminAiInput = document.createElement("textarea");
adminAiInput.rows = 2;
adminAiInput.maxLength = 1200;
adminAiInput.placeholder = "اسأل Gemini عن حالة الموقع أو اطلب تحليل مشكلة تقنية...";
adminAiInput.style.cssText = "width:100%;box-sizing:border-box;resize:vertical;border:1px solid #29435e;border-radius:10px;background:#0b1b2e;color:#f2f8ff;padding:10px;font:13px system-ui";
const adminAiSend = el("button", "pro-btn", "إرسال إلى Gemini");
adminAiSend.type = "button";
adminAiSend.style.cssText = "width:100%;min-height:40px";
adminAiMessages.append(el("div", "pro-mini-label", "وضع المدير: قراءة وتحليل الحالة الحية فقط. لا ينفذ تحويلات أو يغيّر الأرصدة أو الإعدادات."));
adminAiPanel.append(adminAiTitle, adminAiMessages, adminAiInput, adminAiSend);
adminOverview.append(adminAiPanel);
const adminRuntimeDiagnosticsTitle = el("div", "pro-panel-title", "🧪 تشخيص الواجهة والخادم");
adminRuntimeDiagnosticsTitle.style.marginTop = "12px";
const adminRuntimeDiagnosticsList = el("div", "pro-mini-label", "سيظهر هنا آخر فحص وأخطاء المتصفح وواجهات API بعد تحديث الحالة.");
adminRuntimeDiagnosticsList.style.cssText = "line-height:1.8;white-space:pre-line;overflow-wrap:anywhere;max-height:240px;overflow:auto;padding:8px;border:1px solid rgba(148,163,184,.16);border-radius:10px";
adminOverview.append(adminRuntimeDiagnosticsTitle, adminRuntimeDiagnosticsList);


const adminEls = [tradePills, quickTools, adminOverview];
adminEls.forEach(e => e.style.display = "none");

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
const inTrail = mkField("تراجع الزخم المسموح (%)");
const inSl = mkField("وقف الخسارة (%)");

const saveCfgBtn = el("button", "btn-mint", "💾 حفظ وتطبيق الإعدادات");
saveCfgBtn.style.width = "100%";
settingsPanel.append(spGrid, saveCfgBtn);

ctrlPanel.append(ctrlHead, tradePills, quickTools, walletStatus, adminOverview, settingsPanel);
/* Quick execution remains visible in the workspace, not behind a floating launcher. */

const logPanel = el("section", "pro-panel");
const logHead = el("div", "pro-panel-header");
logHead.append(
  el("span", "pro-panel-title", "سجل العمليات والمؤشرات الحية"),
  el("span", "pro-mini-label", "تحديث 1 ثانية • بث مباشر")
);
const lLst = el("div", "pro-log-table");
logPanel.append(logHead, lLst);

bottomRow.append(ctrlPanel, logPanel);
const collectivePanel = el("section", "collective-panel");
const collectiveHead = el("div", "collective-panel-head");
const collectiveTitle = el("h2", "", "🔗 ربط المحفظة");
const collectiveStatus = el("span", "collective-status", "● جارٍ التحقق من حالة الصندوق");
collectiveHead.append(collectiveTitle, collectiveStatus);
const collectiveStats = el("div", "collective-stats");
const depositFeeStat = el("strong", "", "جارٍ التحقق");
const withdrawalFeeStat = el("strong", "", "3% + رسوم الشبكة");
const tradingStatusStat = el("strong", "", "متوقف حتى تفعيل متغيرات Render");
for (const [label, valueEl] of [
  ["رسوم الإيداع", depositFeeStat],
  ["عمولة السحب", withdrawalFeeStat],
  ["حالة تداول الصندوق", tradingStatusStat]
]) {
  const stat = el("div", "collective-stat");
  stat.append(el("small", "", label), valueEl);
  collectiveStats.append(stat);
}
const unifiedWalletAddress = "D9qydTe5mRQv2jHRYs313vcWLGnCtVb4qPT6pubBK6ww";
const unifiedWalletBox = el("div", "collective-wallet");
const unifiedWalletLabel = el("small", "", "محفظة Noxbot الموحدة — استقبال الإيداعات والاحتفاظ بالرسوم");
const unifiedWalletValue = el("code", "collective-wallet-address", unifiedWalletAddress);
const unifiedWalletActions = el("div", "collective-wallet-actions");
const copyUnifiedWalletBtn = el("button", "pro-btn", "نسخ عنوان المحفظة");
copyUnifiedWalletBtn.type = "button";
copyUnifiedWalletBtn.onclick = async () => {
  try {
    await navigator.clipboard.writeText(unifiedWalletAddress);
    copyUnifiedWalletBtn.innerText = "تم النسخ ✓";
  } catch {
    copyUnifiedWalletBtn.innerText = "تعذر النسخ";
  }
  window.setTimeout(() => { copyUnifiedWalletBtn.innerText = "نسخ عنوان المحفظة"; }, 1800);
};
const explorerLink = el("a", "collective-explorer", "عرض المحفظة على Solscan");
explorerLink.href = "https://solscan.io/account/" + unifiedWalletAddress;
explorerLink.target = "_blank";
explorerLink.rel = "noopener noreferrer";
unifiedWalletActions.append(copyUnifiedWalletBtn, explorerLink);
unifiedWalletBox.append(unifiedWalletLabel, unifiedWalletValue, unifiedWalletActions);
const collectiveNote = el("p", "collective-note",
  "اربط محفظتك لمتابعة رصيدك وسجل العمليات. بعد إرسال SOL مباشرة إلى عنوان الصندوق، يكتشف Noxbot الإيداع تلقائيًا دون إدخال رقم المعاملة."
);
const collectiveAction = el("button", "collective-action", "فتح صفحة ربط المحفظة");
collectiveAction.disabled = true;
collectiveAction.style.cursor = "not-allowed";
collectiveAction.addEventListener("click", () => {
  if (!collectiveAction.disabled) window.location.href = "/collective";
});
const collectiveDetail = el("p", "collective-note", "حالة الربط: جارٍ التحقق...");
collectivePanel.append(collectiveHead, collectiveStats, unifiedWalletBox, collectiveNote, collectiveAction, collectiveDetail);
async function checkCollectiveStatus() {
  try {
    const response = await fetch("/api/collective-status", { cache: "no-store" });
    if (!response.ok) throw new Error("تعذر فحص الخدمة");
    const status = await response.json();
    collectiveStatus.innerText = status.available ? "● الخدمة متصلة" : "● الخدمة غير متاحة";
    depositFeeStat.innerText = status.available
      ? `${Number(status.depositFeePercent ?? 0)}%`
      : "غير متاح";
    withdrawalFeeStat.innerText = status.available
      ? `${Number(status.withdrawalFeePercent ?? 3)}% + رسوم الشبكة`
      : "غير متاح";
    tradingStatusStat.innerText = status.tradingEnabled
      ? "مفعّل من إعدادات الخادم"
      : "متوقف من متغيرات Render";
    collectiveAction.disabled = !status.available;
    collectiveAction.style.cursor = status.available ? "pointer" : "not-allowed";
    collectiveAction.innerText = status.available
      ? "فتح صفحة ربط المحفظة"
      : "خدمة الصندوق غير متاحة حالياً";
    collectiveDetail.innerText = status.available
      ? (status.depositsEnabled
          ? "خدمة الصندوق متصلة؛ مراقبة إيداعات SOL تلقائية، وتظهر حالة الفحص داخل صفحة الصندوق."
          : "خدمة الصندوق متصلة لكن الإيداعات مغلقة من إعدادات الأمان؛ لا ترسل أموالاً حتى تفعيلها.")
      : (status.message || "خدمة الصندوق غير متاحة.");
  } catch {
    collectiveAction.disabled = true;
    collectiveDetail.innerText = "تعذر الاتصال بخدمة الصندوق. أعد تحميل الصفحة لاحقاً.";
  }
}
checkCollectiveStatus();

topRow.id = "market-terminal";

/* Multi-bot ecosystem: market discovery and watchlists; no live execution controls. */
const multiBotStyle = el("style");
multiBotStyle.textContent = `
.multi-bots-panel{display:grid;gap:16px;margin-top:4px;padding:clamp(17px,2.5vw,28px);border:1px solid rgba(56,189,248,.22);border-radius:24px;background:radial-gradient(ellipse at 100% 0%,rgba(56,189,248,.12),transparent 36%),linear-gradient(145deg,#102139,#071321);box-shadow:0 22px 58px rgba(0,0,0,.24)}
.multi-bots-head{display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap}
.multi-bots-head h2{margin:0;color:#f2f8ff;font-size:clamp(18px,2vw,22px)}
.multi-bots-sub{color:#9fb4cc;font-size:12px;line-height:1.8}
.multi-bots-modes{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:9px}
.multi-bots-mode{padding:12px;border:1px solid rgba(125,169,210,.18);border-radius:13px;background:rgba(4,14,27,.62);min-width:0}
.multi-bots-mode strong{display:block;color:#dff4ff;font-size:12px;margin-bottom:5px}
.multi-bots-mode span{color:#9bb0c9;font-size:11px;line-height:1.7}
.multi-bots-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px}
.multi-bot-card{min-width:0;padding:15px;border:1px solid rgba(125,169,210,.17);border-radius:16px;background:linear-gradient(145deg,rgba(19,39,64,.92),rgba(6,17,31,.95));display:grid;gap:10px}
.multi-bot-title{display:flex;justify-content:space-between;gap:8px;align-items:start}
.multi-bot-title strong{color:#f0f8ff;font-size:13px}
.multi-bot-pill{white-space:nowrap;border-radius:99px;padding:4px 8px;background:rgba(14,203,129,.1);color:#86efac;font-size:10px}
.multi-bot-meta{color:#9bb0c9;font-size:11px;line-height:1.8}
.multi-bot-list{display:grid;gap:7px}
.multi-bot-candidate{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:8px;align-items:center;padding:9px;border:1px solid rgba(125,169,210,.12);border-radius:10px;background:rgba(2,9,18,.42)}
.multi-bot-candidate a{color:#bfeaff;text-decoration:none;font-size:11px;overflow-wrap:anywhere}
.multi-bot-candidate small{display:block;color:#91a6bf;font-size:10px;margin-top:3px}
.multi-bot-score{color:#67e8f9;font:700 11px ui-monospace,monospace}
.multi-bot-controls{display:flex;gap:8px;flex-wrap:wrap}
.multi-bot-controls button{border:1px solid rgba(125,169,210,.22);border-radius:10px;padding:8px 11px;background:#0b1a2c;color:#dff4ff;font-size:11px;font-weight:700}
.multi-bot-controls button.active{border-color:#34d399;background:rgba(16,185,129,.14);color:#a7f3d0}
.multi-bot-admin{display:none;gap:9px;padding:13px;border:1px solid rgba(245,158,11,.22);border-radius:14px;background:rgba(120,70,8,.08)}
.multi-bot-empty{color:#9fb4cc;font-size:11px;padding:8px}
@media(max-width:760px){.multi-bots-modes,.multi-bots-grid{grid-template-columns:1fr}.multi-bot-candidate{grid-template-columns:minmax(0,1fr) auto}}
.multi-bots-performance{width:100%;padding:10px 12px;border:1px solid rgba(56,189,248,.22);border-radius:12px;background:linear-gradient(120deg,rgba(8,145,178,.10),rgba(16,185,129,.07));color:#bfeaff;font:600 11px/1.8 ui-monospace,monospace;direction:rtl;overflow-wrap:anywhere}.multi-bots-panel .multi-bot-portfolio{display:grid;gap:10px}
.multi-bots-panel .multi-bot-portfolio .multi-bots-grid{grid-template-columns:repeat(3,minmax(0,1fr))}
@media(max-width:760px){.multi-bots-panel .multi-bot-portfolio .multi-bots-grid{grid-template-columns:1fr}}

`;
document.head.append(multiBotStyle);
const multiBotsPanel = el("section","multi-bots-panel");
const multiBotsHead = el("div","multi-bots-head");
const multiBotsTitleWrap = el("div","");
multiBotsTitleWrap.append(el("h2","","🧠 Noxbot Multi-Bot Ecosystem"),el("div","multi-bots-sub","خمسة محركات مستقلة للتداول الافتراضي، يشرف عليها منسّق مخاطر مركزي."));
const multiBotsStatus = el("span","collective-status","● جارٍ الاتصال بماسح السوق");
const multiBotsCoordinatorStatus = el("div","multi-bots-sub","منسّق المخاطر: انتظار اتصال الخادم");
const multiBotsPerformance = el("div","multi-bots-performance","زمن التحليل: بانتظار أول قياس");
multiBotsHead.append(multiBotsTitleWrap,multiBotsStatus,multiBotsCoordinatorStatus,multiBotsPerformance);
const multiBotsModes = el("div","multi-bots-modes");
for(const [title,desc] of [
  ["Hybrid operation","كل بوت يحلل بشكل مستقل؛ لا يوجد تنسيق تنفيذ حي بين البوتات حاليًا."],
  ["Auto + manual markets","مسح العملات الرائجة تلقائيًا وإضافة عناوين Solana يدويًا لقائمة المراقبة."],
  ["Admin + client controls","المسؤول يحدد البوتات المتاحة والعميل يختار ما يعرضه على جهازه."]
]){
  const item=el("div","multi-bots-mode");
  item.append(el("strong","",title),el("span","",desc));
  multiBotsModes.append(item);
}
const multiBotsClientLabel=el("div","multi-bots-sub","اختيار البوتات على هذا الجهاز:");
const multiBotsClientControls=el("div","multi-bot-controls");
const multiBotsPortfolio=el("div","multi-bot-portfolio");
const multiBotsManualRow=el("div","multi-bot-controls");
const multiBotsManualInput=el("input","");
multiBotsManualInput.type="text";
multiBotsManualInput.placeholder="ألصق عنوان عملة Solana لمراقبتها يدويًا";
multiBotsManualInput.autocomplete="off";
multiBotsManualInput.style.cssText="flex:1;min-width:220px;background:#071525;border:1px solid rgba(125,169,210,.25);border-radius:10px;padding:10px;color:#eaf6ff";
const multiBotsManualAdd=el("button","pro-btn","＋ إضافة عملة");
multiBotsManualAdd.type="button";
const multiBotsManualChips=el("div","multi-bot-controls");
multiBotsManualRow.append(multiBotsManualInput,multiBotsManualAdd);
const multiBotsAdminControls=el("div","multi-bot-admin");
const multiBotsAdminTitle=el("strong","","إدارة جميع البوتات — لوحة المالك");
let automationEnabled = true;
const multiBotsAutomationToggle=el("button","pro-btn","⏸ إيقاف الأتمتة التجريبية");
multiBotsAutomationToggle.type="button";
const multiBotsAdminButtons=el("div","multi-bot-controls");
const multiBotsAdminAllToggle=el("button","pro-btn","تفعيل جميع البوتات");
multiBotsAdminAllToggle.type="button";
const multiBotsAdminSave=el("button","pro-btn","حفظ إعدادات البوتات والأتمتة");
multiBotsAdminSave.type="button";
const multiBotsBenchmarkButton=el("button","pro-btn","اختبار سرعة البوتات");
multiBotsBenchmarkButton.type="button";
const multiBotsBenchmarkResult=el("div","multi-bot-empty","اختبار متتابع دون إرسال أي أوامر تداول.");
multiBotsAdminControls.append(multiBotsAdminTitle,multiBotsAutomationToggle,multiBotsAdminAllToggle,multiBotsAdminButtons,multiBotsAdminSave,multiBotsBenchmarkButton,multiBotsBenchmarkResult);
const multiBotsGrid=el("div","multi-bots-grid");
const multiBotsDisclaimer=el("div","multi-bots-sub","كل الأرصدة والصفقات المعروضة افتراضية بالكامل (10,000 USDC تجريبي لكل بوت عند إنشاء الحساب). لا توجد أوامر حقيقية ولا يتم استخدام أموال العملاء أو محفظة الصندوق.");
multiBotsPanel.append(multiBotsHead,multiBotsModes,multiBotsClientLabel,multiBotsClientControls,multiBotsPortfolio,multiBotsManualRow,multiBotsManualChips,multiBotsAdminControls,multiBotsGrid,multiBotsDisclaimer);

document.body.append(navbar, topRow, bottomRow, collectivePanel, multiBotsPanel);

/* Persistent site navigation: available on the homepage as it is on account, wallet and owner pages. */
const globalMenuStyle = el("style");
globalMenuStyle.textContent = `
.nox-home-global-menu{position:fixed;z-index:99999;left:0;top:50%;bottom:auto;transform:translateY(-50%);display:flex;align-items:center;gap:8px;direction:ltr}
.nox-home-global-menu>button{width:52px;height:62px;padding:0;border:1px solid rgba(75,154,192,.9);border-left:0;border-radius:0 14px 14px 0;background:linear-gradient(160deg,#123b59,#07192a);color:#e9faff;font-size:23px;box-shadow:0 0 18px rgba(34,211,238,.38),0 10px 28px #0007;cursor:pointer;animation:none}
.nox-home-global-menu-panel{display:none;min-width:min(360px,calc(100vw - 96px));max-width:calc(100vw - 96px);padding:10px;border:1px solid rgba(125,211,252,.45);border-radius:16px;background:rgba(5,17,32,.94);box-shadow:0 18px 45px #000b;backdrop-filter:blur(20px);-webkit-backdrop-filter:blur(20px)}
.nox-home-global-menu.is-open .nox-home-global-menu-panel{display:grid;gap:7px}
.nox-home-global-menu-panel a{display:flex;align-items:center;padding:10px 12px;border-radius:9px;background:#122b43;color:#e8f7ff;text-decoration:none;font-weight:750;font-size:13px}.nox-home-global-menu-panel a:hover{background:#1a4967}
.nox-home-global-menu-panel .nox-public-tools{max-width:100%;margin:0}
@media(max-width:600px){.nox-home-global-menu{left:0;top:50%;bottom:auto;transform:translateY(-50%)}.nox-home-global-menu>button{width:48px;height:58px}.nox-home-global-menu-panel{min-width:min(290px,calc(100vw - 64px));max-width:calc(100vw - 64px)}}
`;
document.head.append(globalMenuStyle);
const globalMenu = el("aside","nox-home-global-menu");
globalMenu.id = "noxGlobalMenu";
globalMenu.setAttribute("aria-label","التنقل الرئيسي");
const globalMenuButton = el("button","","☰");
globalMenuButton.id = "noxGlobalMenuButton";
globalMenuButton.title = "القوائم والاختصارات";
globalMenuButton.type = "button";
globalMenuButton.setAttribute("aria-label","فتح القوائم والاختصارات");
globalMenuButton.setAttribute("aria-expanded","false");
const globalMenuPanel = el("nav","nox-home-global-menu-panel");
globalMenuPanel.setAttribute("aria-label","القوائم والاختصارات");
for (const [href,label] of [["/","⌂ الصفحة الرئيسية"],["/community","🌐 غرفة التواصل المباشر للجميع"],["/account","👤 منطقة العميل"],["/collective","🔗 ربط المحفظة"],["/owner","🛡️ صفحة المالك"]]) { const link=el("a","",""); link.href=href; link.textContent=label; link.style.cssText="display:flex;align-items:center;padding:10px 12px;border-radius:9px;background:#122b43;color:#e8f7ff;text-decoration:none;font-weight:750;font-size:13px"; globalMenuPanel.append(link); }
globalMenuPanel.append(heroActions);
const accountSessionAction=el("a","nox-account-session-action","تسجيل الدخول");
accountSessionAction.style.cssText="display:flex;align-items:center;padding:11px 12px;border-radius:10px;background:linear-gradient(100deg,#0b795d,#075985);color:#efffff;text-decoration:none;font-weight:850;font-size:13px;border:1px solid rgba(103,232,249,.35)";
function syncAccountSessionAction(){const owner=Boolean(sessionStorage.getItem("sol_admin_pass"));const customer=localStorage.getItem("noxbot_customer_signed_in")==="1";accountSessionAction.style.display="flex";accountSessionAction.textContent=owner?"تسجيل خروج المالك":customer?"تسجيل خروج العميل":"تسجيل الدخول";accountSessionAction.href=owner?"/owner?logout=1":customer?"/account?logout=1":"/account";accountSessionAction.setAttribute("aria-label",accountSessionAction.textContent);}
syncAccountSessionAction();window.addEventListener("storage",syncAccountSessionAction);window.addEventListener("noxbot-auth-changed",syncAccountSessionAction);window.addEventListener("pageshow",syncAccountSessionAction);
globalMenuPanel.append(accountSessionAction);
globalMenuPanel.append(navActions);
globalMenuButton.addEventListener("click",()=>{const open=globalMenu.classList.toggle("is-open");globalMenuButton.setAttribute("aria-expanded",String(open));});
document.addEventListener("keydown",event=>{if(event.key==="Escape"){globalMenu.classList.remove("is-open");globalMenuButton.setAttribute("aria-expanded","false");}});
globalMenu.append(globalMenuButton,globalMenuPanel);
document.body.append(globalMenu);
globalMenuPanel.append(ownerAccessBar);
/* Public floating tools: market sessions clock and live crypto bubbles. No owner controls are exposed here. */
const publicToolsStyle=el("style");
publicToolsStyle.textContent=`
.nox-public-tools{display:grid;gap:9px;width:100%;max-width:360px}
.nox-public-tool{border:1px solid rgba(56,189,248,.22);border-radius:13px;padding:10px;background:rgba(8,24,42,.82);color:#e8f7ff}
.nox-public-tool h4{margin:0 0 8px;font-size:12px;color:#9edcff}
.nox-market-sessions{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:6px}
.nox-market-session{padding:7px;border-radius:9px;background:#102b43;font-size:11px;display:flex;justify-content:space-between;gap:5px}
.nox-market-session strong{font-variant-numeric:tabular-nums}
.nox-market-session.open strong{color:#86efac}.nox-market-session.closed strong{color:#fda4af}
.nox-crypto-bubbles{display:flex;flex-wrap:wrap;gap:7px;align-items:center}
.nox-crypto-bubble{display:grid;gap:3px;min-width:88px;flex:1;padding:9px;border-radius:12px;background:radial-gradient(circle at 20% 10%,rgba(56,189,248,.2),rgba(12,32,53,.95));border:1px solid rgba(56,189,248,.2);font-size:11px}
.nox-crypto-bubble strong{font-size:12px}.nox-crypto-bubble em{font-style:normal;font-weight:800}.nox-crypto-bubble .up{color:#86efac}.nox-crypto-bubble .down{color:#fda4af}
.nox-public-tool small{color:#91a9bf;font-size:10px}
`;
document.head.append(publicToolsStyle);
const publicTools=el("section","nox-public-tools");
const clockCard=el("section","nox-public-tool");clockCard.id="market-hours";
const clockTitle=el("h4","","🕒 نبض الأسواق العالمي — UTC");
const clockNow=el("div","","--:--:-- UTC");clockNow.style.cssText="font-size:19px;font-weight:850;text-align:center;margin:4px 0 8px;font-variant-numeric:tabular-nums";
const sessionGrid=el("div","nox-market-sessions");
const sessions=[["سيدني",22,7],["طوكيو",0,9],["لندن",8,17],["نيويورك",13,22]];
function updateMarketClock(){
 const now=new Date(),h=now.getUTCHours(),m=now.getUTCMinutes(),sec=now.getUTCSeconds();
 clockNow.textContent=[h,m,sec].map(v=>String(v).padStart(2,"0")).join(":")+" UTC";
 sessionGrid.replaceChildren();
 for(const [name,start,end] of sessions){
  const open=start<end?(h>=start&&h<end):(h>=start||h<end);
  const item=el("div","nox-market-session "+(open?"open":"closed"));
  const label=el("span","",name),state=el("strong","",open?"مفتوح":"مغلق");
  item.append(label,state);sessionGrid.append(item);
 }
}
clockCard.append(clockTitle,clockNow,sessionGrid,el("small","","مواعيد الجلسات تقريبية بتوقيت UTC؛ قد تتغير مع التوقيت الصيفي والعطلات."));
const bubblesCard=el("section","nox-public-tool");bubblesCard.id="crypto-bubbles";
const bubblesTitle=el("h4","","🫧 فقاعات السوق — حركة العملات خلال 24 ساعة");
const bubbles=el("div","nox-crypto-bubbles");
const bubblesFoot=el("small","","جاري تحميل أسعار السوق…");
bubblesCard.append(bubblesTitle,bubbles,bubblesFoot);
publicTools.append(clockCard,bubblesCard);
globalMenuPanel.append(publicTools);
async function refreshCryptoBubbles(){
 try{
  const response=await fetch("https://api.coingecko.com/api/v3/coins/markets?vs_currency=usd&ids=bitcoin,ethereum,solana,binancecoin,ripple,dogecoin,cardano,chainlink&price_change_percentage=24h",{cache:"no-store"});
  if(!response.ok)throw new Error("market feed unavailable");
  const rows=await response.json();
  bubbles.replaceChildren();
  for(const coin of rows){
   const bubble=el("div","nox-crypto-bubble");
   const change=Number(coin.price_change_percentage_24h||0);
   bubble.append(el("strong","",String(coin.symbol||"").toUpperCase()),el("span","",Number(coin.current_price).toLocaleString("en-US",{style:"currency",currency:"USD",maximumFractionDigits:coin.current_price<1?5:2})));
   const move=el("em",change>=0?"up":"down",(change>=0?"+":"")+change.toFixed(2)+"%");
   bubble.append(move);bubbles.append(bubble);
  }
  bubblesFoot.textContent="تحديث دوري كل 60 ثانية • تغير السعر خلال 24 ساعة";
 }catch{
  bubblesFoot.textContent="تعذر تحميل بيانات العملات حاليًا؛ أعد المحاولة لاحقًا.";
 }
}
updateMarketClock();setInterval(updateMarketClock,1000);refreshCryptoBubbles();setInterval(refreshCryptoBubbles,60000);
const startupFallback = document.getElementById("nox-startup-fallback");
if (startupFallback) startupFallback.remove();

/* 4. LOGIC & INTERACTION */
let adminPass = "";

let multiBotSnapshot = null;
let userBotAccount = null;
let manualTokenAddresses = [];
try {
  const savedTokens = JSON.parse(localStorage.getItem("noxbot_manual_tokens") || "[]");
  if (Array.isArray(savedTokens)) manualTokenAddresses = savedTokens.filter(v => typeof v === "string").slice(0, 10);
} catch {}
let selectedClientBots = new Set();
try {
  const saved = JSON.parse(localStorage.getItem("noxbot_selected_bots") || "[]");
  if (Array.isArray(saved)) selectedClientBots = new Set(saved);
} catch {}
const knownBotIds = ["volatility","momentum","scalper","breakout","meme"];
if (!selectedClientBots.size) selectedClientBots = new Set(knownBotIds);

function walletSessionToken() { return sessionStorage.getItem("noxbot_wallet_session") || ""; }
function currentAdminEnabledBots() {
  if (multiBotsAdminButtons.children.length) {
    return [...multiBotsAdminButtons.querySelectorAll("button.active")].map(button=>button.dataset.botId).filter(Boolean);
  }
  return [...(multiBotSnapshot?.settings?.enabledBots || knownBotIds)];
}

async function saveClientBotPreferences() {
  const token = walletSessionToken();
  localStorage.setItem("noxbot_selected_bots", JSON.stringify([...selectedClientBots]));
  localStorage.setItem("noxbot_manual_tokens", JSON.stringify(manualTokenAddresses));
  if (!token) return false;
  const response = await fetch("/api/bots/preferences", {
    method: "POST",
    headers: { "Content-Type": "application/json", "Authorization": "Bearer " + token },
    body: JSON.stringify({ enabledBots: [...selectedClientBots], manualTokenAddresses }),
    cache: "no-store"
  });
  const result = await response.json();
  if (!response.ok) throw new Error(result.error || "تعذر حفظ إعدادات حسابك.");
  userBotAccount = result.account;
  return true;
}

function renderManualTokenChips() {
  multiBotsManualChips.replaceChildren();
  for(const address of manualTokenAddresses) {
    const chip=el("button","",address.slice(0,6)+"…"+address.slice(-5)+" ×");
    chip.type="button"; chip.title="إزالة العملة من قائمة المراقبة";
    chip.onclick=async()=>{manualTokenAddresses=manualTokenAddresses.filter(item=>item!==address);try{await saveClientBotPreferences();renderManualTokenChips();refreshMultiBots();}catch(error){alert(error.message||"تعذر حفظ القائمة");}};
    multiBotsManualChips.append(chip);
  }
}
multiBotsManualAdd.onclick=async()=>{
  const address=multiBotsManualInput.value.trim();
  if(!/^[1-9A-HJ-NP-Za-km-z]{32,44}$/.test(address)) return alert("أدخل عنوان Solana صحيحًا.");
  if(manualTokenAddresses.includes(address)) return alert("هذه العملة موجودة بالفعل.");
  if(manualTokenAddresses.length>=10) return alert("يمكن مراقبة 10 عناوين يدويًا كحد أقصى.");
  manualTokenAddresses.push(address);
  try { await saveClientBotPreferences(); multiBotsManualInput.value=""; renderManualTokenChips(); refreshMultiBots(); }
  catch(error) { manualTokenAddresses.pop(); alert(error.message||"تعذر حفظ القائمة"); }
};
multiBotsManualInput.addEventListener("keydown",event=>{if(event.key==="Enter"){event.preventDefault();multiBotsManualAdd.click();}});
renderManualTokenChips();

function renderMultiBotPanel(snapshot) {
  multiBotSnapshot = snapshot;
  const enabled = new Set(snapshot.settings?.enabledBots || knownBotIds);
  const bots = Array.isArray(snapshot.bots) ? snapshot.bots : [];
  multiBotsStatus.innerText = snapshot.scanner?.available
    ? "● السوق متصل • " + snapshot.scanner.marketPools + " مجمعًا" + (String(snapshot.scanner.provider||"").includes("fallback") ? " • مصدر بديل" : "")
    : "● الماسح غير متاح مؤقتًا";
  multiBotsStatus.title = snapshot.scanner?.warning || snapshot.scanner?.error || "";
  multiBotsClientControls.replaceChildren();
  for (const bot of bots) {
    const button = el("button", selectedClientBots.has(bot.id) ? "active" : "", bot.name.replace("Noxbot ",""));
    button.type = "button";
    button.disabled = !enabled.has(bot.id);
    button.title = enabled.has(bot.id) ? "اختيار هذا البوت لحسابك" : "هذا البوت غير متاح حاليًا";
    button.onclick = async () => {
      if (selectedClientBots.has(bot.id)) selectedClientBots.delete(bot.id);
      else selectedClientBots.add(bot.id);
      try { await saveClientBotPreferences(); renderMultiBotPanel(snapshot); }
      catch(error) { alert(error.message || "تعذر حفظ اختيار البوت"); }
    };
    multiBotsClientControls.append(button);
  }
  multiBotsAdminButtons.replaceChildren();
  for (const bot of bots) {
    const button=el("button",enabled.has(bot.id)?"active":"", (enabled.has(bot.id)?"✓ ":"＋ ")+bot.name.replace("Noxbot ",""));
    button.type="button"; button.dataset.botId=bot.id;
    button.onclick=()=> {
      if(enabled.has(bot.id)) enabled.delete(bot.id); else enabled.add(bot.id);
      snapshot.settings.enabledBots=[...enabled];
      renderMultiBotPanel(snapshot);
    };
    multiBotsAdminButtons.append(button);
  }
  multiBotsPortfolio.replaceChildren();
  if (userBotAccount) {
    multiBotsPortfolio.append(el("div","multi-bots-sub","محافظ تداول افتراضية مستقلة لكل بوت — الأرصدة حسب حسابك الفعلي."));
    const accountGrid=el("div","multi-bots-grid");
    for (const account of userBotAccount.accounts || []) {
      const card=el("article","multi-bot-card");
      const botName=bots.find(bot=>bot.id===account.botId)?.name || account.botId;
      const header=el("div","multi-bot-title");
      header.append(el("strong","",botName),el("span","multi-bot-pill","PAPER"));
      const pnl=Number(account.realizedPnlUsdc||0);
      card.append(header,
        el("div","multi-bot-meta","النقد المتاح: $"+Number(account.cashBalanceUsdc||0).toFixed(2)),
        el("div",pnl>=0?"multi-bot-score":"multi-bot-meta","الربح/الخسارة المحققة: "+(pnl>=0?"+":"")+"$"+pnl.toFixed(2)));
      accountGrid.append(card);
    }
    multiBotsPortfolio.append(accountGrid);
    const openPositions=userBotAccount.openPositions||[];
    multiBotsPortfolio.append(el("div","multi-bots-sub","الصفقات الافتراضية المفتوحة: "+openPositions.length));
    for(const position of openPositions.slice(0,8)) {
      const line=el("div","multi-bot-candidate");
      line.append(el("span","multi-bot-meta",position.token_name+" • "+position.bot_id+" • دخول $"+Number(position.entry_price).toPrecision(7)),
        el("span","multi-bot-score","$"+Number(position.invested_usdc).toFixed(2)));
      multiBotsPortfolio.append(line);
    }
  } else {
    const prompt=el("div","multi-bot-empty","سجّل الدخول إلى منطقة العميل لعرض أرصدتك التجريبية ومراكزك وسجل صفقاتك.");
    const connect=el("a","multi-bot-link","فتح حساب التداول التجريبي");
    connect.href="/account"; connect.style.cssText="display:inline-flex;align-items:center;justify-content:center;padding:10px 14px;border:1px solid rgba(56,189,248,.35);border-radius:10px;color:#bfeaff;text-decoration:none;width:max-content";
    multiBotsPortfolio.append(prompt,connect);
  }
  multiBotsGrid.replaceChildren();
  for (const bot of bots) {
    if (!selectedClientBots.has(bot.id)) continue;
    const card=el("article","multi-bot-card");
    const head=el("div","multi-bot-title");
    head.append(el("strong","",bot.name),el("span","multi-bot-pill",enabled.has(bot.id)?"PAPER BOT":"DISABLED"));
    card.append(head,el("div","multi-bot-meta",bot.description+" • Strategy: "+bot.strategy+" • Risk: "+bot.risk));
    const list=el("div","multi-bot-list");
    if(!enabled.has(bot.id)) list.append(el("div","multi-bot-empty","تم تعطيل هذا البوت من لوحة المسؤول."));
    else if(!bot.candidates?.length) list.append(el("div","multi-bot-empty","لا توجد فرص مطابقة للفلاتر حاليًا؛ سيواصل الماسح الفحص."));
    else for(const candidate of bot.candidates) {
      const row=el("div","multi-bot-candidate");
      const info=el("div","");
      const link=el("a","",candidate.name);
      link.href="https://dexscreener.com/solana/"+encodeURIComponent(candidate.address);
      link.target="_blank"; link.rel="noopener noreferrer";
      const detail=el("small","", "1h "+(candidate.change1h>=0?"+":"")+candidate.change1h+"% • 24h "+(candidate.change24h>=0?"+":"")+candidate.change24h+"% • Liquidity $"+Number(candidate.liquidity).toLocaleString());
      info.append(link,detail);
      row.append(info,el("span","multi-bot-score",String(candidate.score)+"/100"));
      list.append(row);
    }
    card.append(list);
    multiBotsGrid.append(card);
  }
  if(!multiBotsGrid.children.length) multiBotsGrid.append(el("div","multi-bot-empty","اختر بوتًا واحدًا على الأقل لعرض نتائجه."));
  const timing=snapshot.performance||{};
  const botTimings=bots.map(bot=>bot.name.replace("Noxbot ","")+": "+Number(bot.analysisDurationMs||0).toFixed(2)+"ms").join(" · ");
  multiBotsPerformance.textContent=timing.totalDurationMs!==undefined
    ? "زمن الخادم "+Number(timing.totalDurationMs).toFixed(2)+"ms | السوق "+Number(timing.marketFetchDurationMs||0).toFixed(2)+"ms | تحليل الاستراتيجيات "+Number(timing.strategyAnalysisDurationMs||0).toFixed(2)+"ms | عمر الكاش "+(snapshot.scanner?.cacheAgeMs==null?"—":Math.round(snapshot.scanner.cacheAgeMs)+"ms")
    : "قياسات الأداء غير متاحة من الخادم";
  multiBotsPerformance.title=botTimings;
  if(snapshot.scanner?.error) multiBotsStatus.title=snapshot.scanner.error;
}

async function refreshMultiBots() {
  try {
    const token=walletSessionToken();
    if(token) {
      const accountResponse=await fetch("/api/bots/me",{headers:{"Authorization":"Bearer "+token},cache:"no-store"});
      if(accountResponse.ok) {
        userBotAccount=await accountResponse.json();
        selectedClientBots=new Set(userBotAccount.preferences?.enabledBots||knownBotIds);
        manualTokenAddresses=Array.isArray(userBotAccount.preferences?.manualTokenAddresses)?userBotAccount.preferences.manualTokenAddresses:[];
        localStorage.setItem("noxbot_selected_bots",JSON.stringify([...selectedClientBots]));
        localStorage.setItem("noxbot_manual_tokens",JSON.stringify(manualTokenAddresses));
        renderManualTokenChips();
      } else {
        userBotAccount=null;
        if(accountResponse.status===401) {
          sessionStorage.removeItem("noxbot_wallet_session");
          sessionStorage.removeItem("noxbot_wallet_address");
        }
      }
    } else userBotAccount=null;
    const query=manualTokenAddresses.length?"?tokens="+encodeURIComponent(manualTokenAddresses.join(",")):"";
    const response=await fetch("/api/multi-bots"+query,{cache:"no-store"});
    const data=await response.json();
    if(!response.ok) throw new Error(data.error||"Scanner unavailable");
    renderMultiBotPanel(data);
    if(adminPass) {
      try {
        const statusResponse=await fetch("/api/bots/engine-status",{headers:{"x-admin-pass":adminPass},cache:"no-store"});
        const statusData=await statusResponse.json();
        if(statusResponse.ok) {
          const last=statusData.lastCycleAt?new Date(statusData.lastCycleAt).toLocaleTimeString():"لم تبدأ بعد";
          automationEnabled=statusData.automationEnabled!==false;
          multiBotsAutomationToggle.textContent=automationEnabled?"▶ الأتمتة التجريبية مفعّلة":"⏸ الأتمتة التجريبية متوقفة";
          multiBotsAdminAllToggle.textContent=(statusData.enabledBots||[]).length===knownBotIds.length?"تعطيل جميع البوتات":"تفعيل جميع البوتات";
          multiBotsCoordinatorStatus.innerText="منسّق المخاطر • "+statusData.users+" حسابًا • "+statusData.openPaperPositions+" صفقة افتراضية • الأتمتة: "+(automationEnabled?"مفعّلة":"متوقفة")+" • آخر دورة: "+last+(statusData.lastCycleError?" • خطأ: "+statusData.lastCycleError:"");
        } else multiBotsCoordinatorStatus.innerText="حالة المنسّق متاحة للمسؤول فقط.";
      } catch { multiBotsCoordinatorStatus.innerText="تعذر قراءة حالة منسّق المخاطر."; }
    } else {
      multiBotsCoordinatorStatus.innerText="منسّق المخاطر المركزي يعمل بوضع المحاكاة فقط.";
    }
  } catch(error) {
    multiBotsStatus.innerText="● تعذر تحديث بيانات السوق";
    multiBotsStatus.title=error?.message||"";
  }
}
multiBotsAdminSave.onclick=async()=>{
  if(!adminPass) return alert("افتح منطقة المالك أولاً.");
  const enabled=currentAdminEnabledBots();
  multiBotsAdminSave.disabled=true;
  try{
    const response=await fetch("/api/bots/admin/settings",{
      method:"POST",
      headers:{"Content-Type":"application/json","x-admin-pass":adminPass},
      body:JSON.stringify({operationMode:"hybrid",coinMode:"both",customerChoice:true,enabledBots:enabled,automationEnabled}),
      cache:"no-store"
    });
    const result=await response.json();
    if(!response.ok) throw new Error(result.error||"تعذر حفظ الإعدادات");
    await refreshMultiBots();
    alert("تم حفظ إعدادات البوتات في قاعدة البيانات. التداول الحقيقي ما زال مقفولًا.");
  }catch(error){alert("⚠️ "+(error?.message||"تعذر حفظ الإعدادات"))}
  finally{multiBotsAdminSave.disabled=false}
};
refreshMultiBots();
setInterval(refreshMultiBots,15000);

multiBotsAdminAllToggle.onclick=()=>{
  if(!multiBotSnapshot) return;
  const enabled=new Set(multiBotSnapshot.settings?.enabledBots||knownBotIds);
  const shouldEnable=enabled.size!==knownBotIds.length;
  multiBotSnapshot.settings.enabledBots=shouldEnable?[...knownBotIds]:[];
  renderMultiBotPanel(multiBotSnapshot);
  multiBotsAdminAllToggle.textContent=shouldEnable?"تعطيل جميع البوتات":"تفعيل جميع البوتات";
};
multiBotsAutomationToggle.onclick=async()=>{
  if(!adminPass) return alert("افتح منطقة المالك أولاً.");
  const previous=automationEnabled;
  automationEnabled=!automationEnabled;
  multiBotsAutomationToggle.disabled=true;
  multiBotsAutomationToggle.textContent=automationEnabled?"جارٍ تشغيل الأتمتة…":"جارٍ إيقاف الأتمتة…";
  try{
    const enabled=currentAdminEnabledBots();
    const response=await fetch("/api/bots/admin/settings",{method:"POST",headers:{"Content-Type":"application/json","x-admin-pass":adminPass},body:JSON.stringify({enabledBots:enabled,automationEnabled}),cache:"no-store"});
    const result=await response.json();
    if(!response.ok) throw new Error(result.error||"تعذر تحديث الأتمتة.");
    multiBotsAutomationToggle.textContent=automationEnabled?"▶ الأتمتة التجريبية مفعّلة":"⏸ الأتمتة التجريبية متوقفة";
    await refreshMultiBots();
  }catch(error){
    automationEnabled=previous;
    multiBotsAutomationToggle.textContent=automationEnabled?"▶ الأتمتة التجريبية مفعّلة":"⏸ الأتمتة التجريبية متوقفة";
    alert(error?.message||"تعذر تحديث الأتمتة.");
  }finally{multiBotsAutomationToggle.disabled=false;}
};

multiBotsBenchmarkButton.onclick=async()=>{
  if(!adminPass) return alert("افتح قفل المسؤول أولاً.");
  multiBotsBenchmarkButton.disabled=true;
  multiBotsBenchmarkButton.textContent="جارٍ الاختبار…";
  multiBotsBenchmarkResult.textContent="جارٍ تنفيذ 5 طلبات قياس متتابعة؛ لا توجد صفقات أو تحويلات حقيقية.";
  try{
    const samples=[];
    let latest=null;
    for(let i=0;i<5;i++){
      const started=performance.now();
      const response=await fetch("/api/multi-bots",{cache:"no-store",headers:{"Accept":"application/json"}});
      const data=await response.json();
      const roundTrip=performance.now()-started;
      if(!response.ok) throw new Error(data.error||"فشل طلب القياس");
      samples.push({roundTrip,server:Number(data.performance?.totalDurationMs||0)});
      latest=data;
    }
    const sorted=samples.map(item=>item.roundTrip).sort((a,b)=>a-b);
    const median=sorted[Math.floor(sorted.length/2)];
    const p95=sorted[Math.min(sorted.length-1,Math.ceil(sorted.length*.95)-1)];
    const avgServer=samples.reduce((sum,item)=>sum+item.server,0)/samples.length;
    renderMultiBotPanel(latest);
    multiBotsBenchmarkResult.textContent="اكتمل الاختبار: 5/5 | استجابة API الوسيطة "+median.toFixed(1)+"ms | P95 "+p95.toFixed(1)+"ms | متوسط معالجة الخادم "+avgServer.toFixed(2)+"ms. "+(latest.scanner?.available?"بيانات السوق متاحة.":"تحذير: بيانات السوق غير متاحة.");
  }catch(error){multiBotsBenchmarkResult.textContent="فشل الاختبار: "+(error?.message||"خطأ غير معروف");}
  finally{multiBotsBenchmarkButton.disabled=false;multiBotsBenchmarkButton.textContent="إعادة اختبار سرعة البوتات";}
};

function updateLockUI() {
  const unlocked = Boolean(adminPass);
  unlockBtn.innerText = unlocked ? "🔒 قفل منطقة المالك" : "🔐 دخول المالك";
  ownerAccessHint.textContent = unlocked ? "صلاحية المالك مؤكدة — لوحة التحكم ظاهرة في الشريط الجانبي" : "منطقة المالك مقفلة — أدوات الإدارة غير ظاهرة للزوار";
  ownerAccessHint.style.color = unlocked ? "#86efac" : "#9bb0c9";
  // The legacy terminal rail was removed; owner controls now use the global navigation launcher.
  ownerAccessBar.style.display = "flex";
  unlockBtn.textContent = unlocked ? "تسجيل الخروج" : "تسجيل الدخول";
  syncAccountSessionAction();
  adminEls.forEach(e => e.style.display = unlocked ? "grid" : "none");
  multiBotsAdminControls.style.display = unlocked ? "grid" : "none";
  walletStatus.style.display = unlocked ? "block" : "none";
  ctrlPanel.style.display = unlocked ? "block" : "none";
  if (unlocked) quickTools.style.display = "flex";
  if (!unlocked) settingsPanel.style.display = "none";
}
updateLockUI();

async function verifyOwnerPassword(candidate) {
  const response=await fetch("/api/admin/verify",{headers:{"x-admin-pass":candidate},cache:"no-store"});
  const result=await response.json().catch(()=>({}));
  if(!response.ok) throw new Error(result.error||"تعذر التحقق من كلمة مرور المسؤول.");
  return true;
}
const savedOwnerPassword=sessionStorage.getItem("sol_admin_pass")||"";
if(savedOwnerPassword) {
  verifyOwnerPassword(savedOwnerPassword).then(()=>{
    adminPass=savedOwnerPassword;updateLockUI();refreshMultiBots();refreshAdminOverview();
  }).catch(()=>{
    sessionStorage.removeItem("sol_admin_pass");adminPass="";updateLockUI();
  });
}

unlockBtn.onclick = async () => {
  if (adminPass) {
    adminPass = "";
    sessionStorage.removeItem("sol_admin_pass");
    updateLockUI();
    return;
  }
  const p = prompt("أدخل كلمة مرور المالك (ADMIN_PASS):");
  if (!p || !p.trim()) return;
  unlockBtn.disabled=true;
  try {
    await verifyOwnerPassword(p.trim());
    adminPass=p.trim();
    sessionStorage.setItem("sol_admin_pass",adminPass);
    updateLockUI();
    await Promise.all([refreshMultiBots(),refreshAdminOverview()]);
  } catch(error) {
    alert(error?.message||"تعذر فتح منطقة المالك.");
  } finally { unlockBtn.disabled=false; }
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

async function refreshAdminOverview() {
  if (!adminPass) {
    adminOverviewText.innerText = "🔒 افتح قفل المسؤول أولاً لعرض معلومات التشغيل.";
    return;
  }
  adminRefreshBtn.disabled = true;
  adminRefreshBtn.innerText = "⏳ جارٍ التحديث...";
  adminOverviewText.innerText = "جارٍ قراءة حالة المحرك والخادم والصندوق الجماعي...";
  try {
    const headers = { "x-admin-pass": adminPass };
    const [engineResponse, poolResponse, auditResponse, reportsResponse, diagnosticsResponse] = await Promise.all([
      fetch("/api/status", { headers, cache: "no-store" }),
      fetch("/api/collective-status", { cache: "no-store" }),
      fetch("/api/admin/audit", { headers, cache: "no-store" }),
      fetch("/api/admin/social-reports", { headers, cache: "no-store" }),
      fetch("/api/admin/diagnostics", { headers, cache: "no-store" })
    ]);
    if (engineResponse.status === 401) {
      adminPass = "";
      sessionStorage.removeItem("sol_admin_pass");
      updateLockUI();
      adminOverviewText.innerText = "🔒 انتهت جلسة المسؤول؛ افتح القفل مجدداً.";
      return;
    }
    if (!engineResponse.ok) throw new Error("تعذر قراءة حالة محرك التداول");
    const engine = await engineResponse.json();
    const pool = poolResponse.ok ? await poolResponse.json() : { available: false, message: "تعذر قراءة حالة الصندوق" };
    const lines = [
      "المحرك: " + (engine.paused ? "⏸️ متوقف مؤقتاً" : "🟢 يعمل"),
      "المركز الحالي: " + (engine.position || "غير متاح"),
      "مصدر السعر: " + (engine.source || "غير متاح"),
      "التداول الحقيقي: " + (engine.liveTradingEnabled === true ? "مفعّل على الخادم" : "متوقف/غير مفعّل"),
      "إعدادات المحرك: " + (engine.cfg ? "تم تحميلها" : "غير متاحة"),
      "الصندوق الجماعي: " + (pool.available ? "متصل" : "غير متاح"),
      "الإيداعات: " + (pool.depositsEnabled ? "مفعّلة بالخادم" : "متوقفة"),
      "السحوبات: " + (pool.withdrawalsEnabled ? "مفعّلة بالخادم" : "متوقفة"),
      "تداول الصندوق: " + (pool.tradingEnabled ? "مفعّل بالخادم" : "متوقف"),
      "آخر فحص: " + new Date().toLocaleTimeString()
    ];
    if (diagnosticsResponse.ok) {
      const diagnostics = await diagnosticsResponse.json();
      const market = diagnostics.server || {};
      const browserErrors = Array.isArray(diagnostics.clientErrors) ? diagnostics.clientErrors : [];
      lines.push(
        "تدفق المخطط: " + (market.lastPriceAvailable ? "🟢 سعر متاح" : "🔴 لا يوجد سعر"),
        "تحديث السوق: " + (market.lastMarketTickAt ? Math.max(0, Date.now() - Number(market.lastMarketTickAt)) + "ms" : "لم يصل بعد"),
        "WebSocket: " + (market.websocketConnected ? "متصل" : "غير متصل — يعتمد على مصدر الخادم"),
        "النقاط اللحظية: " + Number(market.marketTickCount || 0),
        "أخطاء المتصفح المسجلة: " + browserErrors.length
      );
      adminRuntimeDiagnosticsList.textContent = browserErrors.length
        ? browserErrors.slice(-12).map(item => "[" + item.kind + "] " + (item.path || item.source || "") + " " + (item.message || "")).join("\n")
        : "لا توجد أخطاء متصفح مسجلة.";
    } else {
      adminRuntimeDiagnosticsList.textContent = "تعذر تحميل تقرير التشخيص المحمي.";
    }
    adminOverviewText.innerText = lines.join("\n");
    adminOverviewText.style.color = "#cbd5e1";
    if (auditResponse.ok) {
      const audit = await auditResponse.json();
      const entries = Array.isArray(audit.entries) ? audit.entries : [];
      adminAuditList.textContent = entries.length
        ? entries.map(entry => new Date(entry.created_at).toLocaleString() + " · " + entry.action + (entry.target_type ? " · " + entry.target_type : "")).join("\n")
        : "لا توجد إجراءات مسجلة بعد.";
    } else {
      adminAuditList.textContent = "تعذر تحميل سجل التدقيق.";
    }
    adminReportsList.replaceChildren();
    if (reportsResponse.ok) {
      const reportData = await reportsResponse.json();
      const reports = Array.isArray(reportData.reports) ? reportData.reports : [];
      if (!reports.length) adminReportsList.textContent = "لا توجد بلاغات مفتوحة أو حديثة.";
      else for (const report of reports) {
        const card = el("div", "pro-mini-label");
        card.style.cssText = "padding:8px;border-bottom:1px solid rgba(148,163,184,.16);white-space:pre-wrap";
        const detail = el("div", "", new Date(report.created_at).toLocaleString() + " · " + report.reporter_name + " → " + report.reported_name + " · " + report.status + "\\n" + report.reason);
        const actions = el("div", "pro-nav-actions");
        for (const [status, label] of [["reviewing","بدء المراجعة"],["resolved","تم الحل"],["dismissed","رفض البلاغ"]]) {
          const button = el("button", "pro-btn", label);
          button.type = "button";
          button.onclick = async () => {
            button.disabled = true;
            try {
              const response = await fetch("/api/admin/social-reports", {
                method: "POST",
                headers: { "Content-Type": "application/json", "x-admin-pass": adminPass },
                body: JSON.stringify({ reportId: report.report_id, status })
              });
              const result = await response.json();
              if (!response.ok) throw new Error(result.error || "تعذر تحديث البلاغ.");
              await refreshAdminOverview();
            } catch (error) {
              alert(error.message || "تعذر تحديث البلاغ.");
              button.disabled = false;
            }
          };
          actions.append(button);
        }
        card.append(detail, actions);
        adminReportsList.append(card);
      }
    } else {
      adminReportsList.textContent = "تعذر تحميل بلاغات المجتمع.";
    }
  } catch (error) {
    adminOverviewText.innerText = "⚠️ " + (error?.message || "تعذر تحديث معلومات التشغيل.");
    adminOverviewText.style.color = "#fbbf24";
  } finally {
    adminRefreshBtn.disabled = false;
    adminRefreshBtn.innerText = "↻ تحديث الحالة";
  }
}
adminRefreshBtn.onclick = refreshAdminOverview;

const adminAiHistory = [];
function addAdminAiMessage(role, content) {
  const item = el("div", "", (role === "user" ? "أنت: " : "Gemini: ") + content);
  item.style.cssText = "padding:8px 10px;border-radius:9px;background:" + (role === "user" ? "rgba(14,165,233,.12)" : "rgba(16,185,129,.09)") + ";color:#dbeafe;line-height:1.7";
  adminAiMessages.append(item);
  adminAiMessages.scrollTop = adminAiMessages.scrollHeight;
}
adminAiSend.onclick = async () => {
  const prompt = adminAiInput.value.trim();
  if (!adminPass) return alert("يرجى فتح قفل المسؤول أولاً.");
  if (!prompt || adminAiSend.disabled) return;
  adminAiInput.value = "";
  adminAiSend.disabled = true;
  adminAiSend.innerText = "⏳ Gemini يحلل الحالة...";
  addAdminAiMessage("user", prompt);
  adminAiHistory.push({ role: "user", content: prompt });
  try {
    const response = await fetch("/api/admin/ai/chat", {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-admin-pass": adminPass },
      body: JSON.stringify({ messages: adminAiHistory.slice(-8), language: document.documentElement.lang || "auto" }),
      cache: "no-store"
    });
    const data = await response.json().catch(() => ({}));
    if (response.status === 401) {
      adminPass = "";
      sessionStorage.removeItem("sol_admin_pass");
      updateLockUI();
      throw new Error("انتهت جلسة المسؤول. افتح القفل مجدداً.");
    }
    if (!response.ok || !data.reply) throw new Error(data.error || "تعذر الحصول على رد من Gemini.");
    adminAiHistory.push({ role: "assistant", content: data.reply });
    if (adminAiHistory.length > 8) adminAiHistory.splice(0, adminAiHistory.length - 8);
    addAdminAiMessage("assistant", data.reply);
  } catch (error) {
    addAdminAiMessage("assistant", "⚠️ " + (error?.message || "حدث خطأ غير متوقع."));
  } finally {
    adminAiSend.disabled = false;
    adminAiSend.innerText = "إرسال إلى Gemini";
  }
};
adminAiInput.addEventListener("keydown", event => {
  if (event.key === "Enter" && !event.shiftKey) { event.preventDefault(); adminAiSend.click(); }
});


walletCheckBtn.onclick = async () => {
  if (!adminPass) return alert("يرجى فتح القفل أولاً");
  walletCheckBtn.disabled = true;
  walletCheckBtn.innerText = "⏳ جارٍ فحص المحفظة...";
  walletStatus.innerText = "يتم فحص المفتاح واتصال Solana RPC وقراءة الأرصدة...";
  walletStatus.style.color = "var(--text-muted)";
  try {
    const response = await fetch("/api/wallet-check", {
      headers: { "x-admin-pass": adminPass },
      signal: AbortSignal.timeout(15000)
    });
    const result = await response.json();
    if (response.status === 401) {
      adminPass = "";
      sessionStorage.removeItem("sol_admin_pass");
      updateLockUI();
      walletStatus.innerText = "🔒 انتهت صلاحية كلمة المرور؛ افتح القفل مجدداً.";
      return;
    }
    if (result.connected) {
      const shortAddress = result.address.slice(0, 6) + "..." + result.address.slice(-4);
      walletStatus.innerText =
        `🟢 المحفظة تعمل — ${shortAddress} | SOL: ${Number(result.solBalance).toFixed(4)} | USDC: ${Number(result.usdcBalance).toFixed(2)}` +
        (result.liveTradingEnabled ? " | التداول الحقيقي مفعّل" : " | التداول الحقيقي متوقف: LIVE_TRADING_ENABLED=false");
      walletStatus.style.color = "#0ecb81";
    } else {
      walletStatus.innerText = (result.keyValid
        ? "🟠 المفتاح صالح لكن اتصال الشبكة فشل: "
        : "🔴 المحفظة غير جاهزة: ") + (result.message || "تعذر فحص المحفظة.");
      walletStatus.style.color = "#f6465d";
    }
  } catch {
    walletStatus.innerText = "⚠️ تعذر الوصول إلى خادم Noxbot لإجراء الفحص.";
    walletStatus.style.color = "#fbbf24";
  } finally {
    walletCheckBtn.disabled = false;
    walletCheckBtn.innerText = "🔍 فحص المحفظة";
  }
};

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

/* 5. ULTRA-FAST COINBASE WEBSOCKET + SERVER RAM SYNC RENDERER */
let latestData = null, liveWsPrice = 0, liveWsPriceAt = 0, prevPrice = 0, hoverLineX = -1, hoverCandleX = -1, hoverCandleY = -1, chartDirty = true, isFetching = false;
let chartRenderScheduled = false, chartRenderTimer = 0, lastChartRenderAt = 0, lastChartDataKey = "";
const MIN_CHART_RENDER_INTERVAL_MS = 50;
const liveTickHistory = [];
const MAX_TICKS = 260;

function scheduleChartRender() {
  chartDirty = true;
  if (document.hidden || chartRenderScheduled) return;
  chartRenderScheduled = true;
  const delay = Math.max(0, MIN_CHART_RENDER_INTERVAL_MS - (performance.now() - lastChartRenderAt));
  if (delay > 0) {
    chartRenderTimer = window.setTimeout(() => {
      chartRenderTimer = 0;
      requestAnimationFrame(renderLoop);
    }, delay);
  } else {
    requestAnimationFrame(renderLoop);
  }
}

const CANDLE_STORAGE_KEY = "noxbot_live_zero_candles_v1";
const zeroSecCandles = [];
try {
  const saved = JSON.parse(localStorage.getItem(CANDLE_STORAGE_KEY) || "[]");
  if (Array.isArray(saved)) for (const c of saved.slice(-200)) {
    if ([c?.time,c?.open,c?.high,c?.low,c?.close].every(Number.isFinite) && c.time>0 && c.open>0 && c.low>0 && c.high>=c.low && c.close>0) zeroSecCandles.push({time:c.time,open:c.open,high:c.high,low:c.low,close:c.close,vol:Math.max(1,Number(c.vol)||1)});
  }
} catch (error) { console.warn("Noxbot candle cache restore failed:",error); }
const TICKS_PER_0S_CANDLE = 6;
let currentTickCount = Math.min(TICKS_PER_0S_CANDLE,Number(zeroSecCandles.at(-1)?.vol)||0);
let candleSaveTimer=0;
function saveLiveCandles(){if(candleSaveTimer){clearTimeout(candleSaveTimer);candleSaveTimer=0;}try{localStorage.setItem(CANDLE_STORAGE_KEY,JSON.stringify(zeroSecCandles.slice(-200)));}catch(error){console.warn("Noxbot candle cache save failed:",error);}}
function scheduleLiveCandleSave(){if(candleSaveTimer)return;candleSaveTimer=window.setTimeout(()=>{candleSaveTimer=0;saveLiveCandles();},2500);}
window.addEventListener("pagehide",saveLiveCandles);
document.addEventListener("visibilitychange",()=>{if(document.hidden)saveLiveCandles();});

function pushLiveTick(price) {
  const now = Date.now();
  liveTickHistory.push({ price, time: now });
  if (liveTickHistory.length > MAX_TICKS) liveTickHistory.shift();

  const lastC = zeroSecCandles[zeroSecCandles.length - 1];
  if (!lastC || currentTickCount >= TICKS_PER_0S_CANDLE) {
    const open = lastC ? lastC.close : price;
    zeroSecCandles.push({
      time: Math.floor(now / 1000),
      open,
      high: Math.max(open, price),
      low: Math.min(open, price),
      close: price,
      vol: 1
    });
    currentTickCount = 1;
    if (zeroSecCandles.length > 200) zeroSecCandles.shift();
  } else {
    lastC.high = Math.max(lastC.high, price);
    lastC.low = Math.min(lastC.low, price);
    lastC.close = price;
    lastC.vol = (lastC.vol || 1) + 1;
    currentTickCount++;
  }
  scheduleLiveCandleSave();
}

let browserWsAttempts = 0;
let browserWsRetryTimer = 0;
let browserWs = null;
let browserWsLastMessageAt = 0;

function scheduleBrowserStreamReconnect() {
  if (browserWsRetryTimer || document.hidden) return;
  const delay = Math.min(30000, 1000 * (2 ** Math.min(browserWsAttempts++, 5)));
  wsBadge.innerText = "🔄 إعادة اتصال البث خلال " + Math.ceil(delay / 1000) + "ث";
  wsBadge.style.color = "#fbbf24";
  browserWsRetryTimer = window.setTimeout(() => {
    browserWsRetryTimer = 0;
    connectLiveStream();
  }, delay);
}

function connectLiveStream() {
  if (document.hidden || (browserWs && (browserWs.readyState === WebSocket.OPEN || browserWs.readyState === WebSocket.CONNECTING))) return;
  try {
    const wsUrl = "wss://ws-feed.exchange.coinbase.com";
    const ws = new WebSocket(wsUrl);
    browserWs = ws;
    ws.onopen = () => {
      browserWsAttempts = 0;
      browserWsLastMessageAt = Date.now();
      ws.send(JSON.stringify({ type: "subscribe", product_ids: ["SOL-USD"], channels: ["ticker"] }));
      wsBadge.innerText = "⚡ بث مباشر متصل";
      wsBadge.style.color = "#0ecb81";
    };
    ws.onmessage = (ev) => {
      try {
        const msg = JSON.parse(ev.data);
        if (msg.type !== "ticker" || msg.product_id !== "SOL-USD") return;
        const p = Number(msg.price);
        if (!Number.isFinite(p) || p <= 0) return;
        browserWsLastMessageAt = Date.now();
        prevPrice = liveWsPrice || p;
        liveWsPrice = p;
        liveWsPriceAt = browserWsLastMessageAt;
        pushLiveTick(p);
        pV.innerText = "$" + p.toFixed(3);
        pV.style.color = p >= prevPrice ? "#0ecb81" : "#f6465d";
        scheduleChartRender();
      } catch (error) {
        console.warn("Noxbot market message rejected:", error);
      }
    };
    ws.onclose = () => {
      if (browserWs === ws) browserWs = null;
      scheduleBrowserStreamReconnect();
    };
    ws.onerror = () => {
      wsBadge.innerText = "⚠️ بث المتصفح غير متاح — استخدام بث الخادم";
      wsBadge.style.color = "#fbbf24";
      try { ws.close(); } catch { scheduleBrowserStreamReconnect(); }
    };
  } catch (error) {
    console.warn("Noxbot market socket unavailable:", error);
    scheduleBrowserStreamReconnect();
  }
}
document.addEventListener("visibilitychange", () => {
  if (!document.hidden) {
    if (browserWsRetryTimer) { clearTimeout(browserWsRetryTimer); browserWsRetryTimer = 0; }
    if (!browserWs || browserWs.readyState === WebSocket.CLOSED) connectLiveStream();
    scheduleChartRender();
  }
});
connectLiveStream();

function calcEMA(values, period) {
  if (!values.length) return [];
  const k = 2 / (period + 1);
  let ema = values[0];
  return values.map((v, i) => {
    if (i === 0) return ema;
    ema = v * k + ema * (1 - k);
    return ema;
  });
}

function calcInstantRSI(closes, period = 14) {
  if (closes.length <= period) return null;
  let gains = 0, losses = 0;
  for (let i = closes.length - period; i < closes.length; i++) {
    const diff = closes[i] - closes[i - 1];
    if (diff >= 0) gains += diff;
    else losses -= diff;
  }
  if (losses === 0) return 100;
  const rs = (gains / period) / (losses / period);
  return 100 - (100 / (1 + rs));
}

// Interactive Mouse Wheel Zoom & Drag Pan on Candlesticks
let isDragging = false, dragStartX = 0, dragStartOffset = 0;

cvsCandle.addEventListener("wheel", e => {
  e.preventDefault();
  const delta = e.deltaY > 0 ? 10 : -10;
  visibleCandlesCount = Math.max(15, Math.min(200, visibleCandlesCount + delta));
  scheduleChartRender();
}, { passive: false });

cvsCandle.addEventListener("mousedown", e => {
  isDragging = true;
  dragStartX = e.clientX;
  dragStartOffset = panOffset;
  cvsCandle.style.cursor = "grabbing";
});

window.addEventListener("mouseup", () => {
  isDragging = false;
  cvsCandle.style.cursor = "grab";
});

cvsCandle.addEventListener("mousemove", e => {
  const r = cvsCandle.getBoundingClientRect();
  hoverCandleX = e.clientX - r.left;
  hoverCandleY = e.clientY - r.top;

  if (isDragging) {
    const dx = e.clientX - dragStartX;
    const candlesMoved = Math.round((dx / Math.max(1, r.width)) * visibleCandlesCount);
    panOffset = Math.max(0, Math.min(180, dragStartOffset + candlesMoved));
  }
  scheduleChartRender();
});

cvsCandle.addEventListener("mouseleave", () => {
  hoverCandleX = -1;
  hoverCandleY = -1;
  scheduleChartRender();
});

function syncCanvasSize(canvas, defaultH) {
  const dpr = window.devicePixelRatio || 1;
  // A first animation frame can run before grid layout has measured the canvas.
  // Use the parent width (then a safe fallback) instead of leaving a zero-sized bitmap.
  const measuredWidth = canvas.clientWidth || canvas.parentElement?.clientWidth || 640;
  const measuredHeight = canvas.clientHeight || defaultH || 185;
  const W = Math.max(1, measuredWidth);
  const H = Math.max(1, measuredHeight);
  if (canvas.width !== Math.round(W * dpr) || canvas.height !== Math.round(H * dpr)) {
    canvas.width = Math.round(W * dpr);
    canvas.height = Math.round(H * dpr);
  }
  return { W, H, dpr };
}
window.addEventListener("resize", scheduleChartRender);

/* Draw Top Chart: resilient dual-color live baseline area chart */
function drawBaselineChart(currentPrice) {
  const chartUpColor=getComputedStyle(document.body).getPropertyValue("--chart-up").trim()||"#0ecb81";
  const chartDownColor=getComputedStyle(document.body).getPropertyValue("--chart-down").trim()||"#f6465d";
  const validPrice = value => Number.isFinite(Number(value)) && Number(value) > 0;
  let source = liveTickHistory.length
    ? liveTickHistory
    : (Array.isArray(latestData?.ticks) ? latestData.ticks : []);

  let points = source
    .map(tick => ({ price: Number(tick?.price), time: Number(tick?.time || Date.now()) }))
    .filter(tick => validPrice(tick.price))
    .slice(-MAX_TICKS);

  if (points.length < 2 && Array.isArray(latestData?.candles)) {
    points = latestData.candles
      .map(candle => ({ price: Number(candle?.close), time: Number(candle?.time || Date.now()) * (Number(candle?.time) < 1e12 ? 1000 : 1) }))
      .filter(point => validPrice(point.price))
      .slice(-80);
  }

  if (validPrice(currentPrice)) {
    const last = points[points.length - 1];
    if (!last || Math.abs(last.price - Number(currentPrice)) > 0.0000001) {
      points.push({ price: Number(currentPrice), time: Date.now() });
    }
  }

  const { W, H, dpr } = syncCanvasSize(cvsLine, 185);
  const ctx = cvsLine.getContext("2d");
  if (!ctx || W < 2 || H < 2) return;

  ctx.save();
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.clearRect(0, 0, W, H);

  const padL = 10, padR = 68, padT = 14, padB = 16;
  const plotW = Math.max(1, W - padL - padR);
  const plotH = Math.max(1, H - padT - padB);

  if (!points.length) {
    ctx.fillStyle = "#94a3b8";
    ctx.font = "12px sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("في انتظار بيانات سعر SOL...", W / 2, H / 2);
    ctx.restore();
    return;
  }

  const prices = points.map(point => point.price);
  const entryPrice = Number(latestData?.entryPrice || 0);
  const baseline = latestData?.position === "SOL" && validPrice(entryPrice)
    ? entryPrice
    : prices[0];

  let minP = Math.min(...prices, baseline);
  let maxP = Math.max(...prices, baseline);
  let span = maxP - minP;
  if (!Number.isFinite(span) || span < Math.max(Math.abs(baseline) * 0.00005, 0.000001)) {
    span = Math.max(Math.abs(baseline) * 0.002, 0.02);
  }
  minP -= span * 0.14;
  maxP += span * 0.14;

  const yOf = price => padT + ((maxP - price) / (maxP - minP)) * plotH;
  const baseY = Math.max(padT, Math.min(H - padB, yOf(baseline)));
  const lastPrice = validPrice(currentPrice) ? Number(currentPrice) : prices[prices.length - 1];
  const stepX = points.length > 1 ? plotW / (points.length - 1) : 0;
  const xOf = index => padL + index * stepX;

  ctx.strokeStyle = "rgba(148, 163, 184, 0.10)";
  ctx.lineWidth = 1;
  ctx.font = "10px 'JetBrains Mono', monospace";
  ctx.textAlign = "left";
  ctx.fillStyle = "#64748b";
  for (let i = 0; i <= 3; i++) {
    const value = minP + ((maxP - minP) * (i / 3));
    const y = yOf(value);
    ctx.beginPath();
    ctx.moveTo(padL, y);
    ctx.lineTo(W - padR, y);
    ctx.stroke();
    ctx.fillText(value.toFixed(2), W - padR + 7, y + 3);
  }

  ctx.save();
  ctx.setLineDash([4, 4]);
  ctx.strokeStyle = "rgba(148, 163, 184, 0.55)";
  ctx.beginPath();
  ctx.moveTo(padL, baseY);
  ctx.lineTo(W - padR, baseY);
  ctx.stroke();
  ctx.restore();

  const buildPath = () => {
    ctx.beginPath();
    points.forEach((point, index) => {
      const x = xOf(index);
      const y = yOf(point.price);
      if (index === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    });
  };

  const fillHalf = (above, colorTop, colorBottom) => {
    ctx.save();
    ctx.beginPath();
    ctx.rect(padL, above ? padT : baseY, plotW, above ? Math.max(0, baseY - padT) : Math.max(0, H - padB - baseY));
    ctx.clip();
    buildPath();
    ctx.lineTo(xOf(points.length - 1), baseY);
    ctx.lineTo(padL, baseY);
    ctx.closePath();
    const gradient = ctx.createLinearGradient(0, above ? padT : baseY, 0, above ? baseY : H - padB);
    gradient.addColorStop(0, colorTop);
    gradient.addColorStop(1, colorBottom);
    ctx.fillStyle = gradient;
    ctx.fill();
    buildPath();
    ctx.strokeStyle = above ? chartUpColor : chartDownColor;
    ctx.lineWidth = 1.8;
    ctx.stroke();
    ctx.restore();
  };

  fillHalf(true, "rgba(14, 203, 129, 0.24)", "rgba(14, 203, 129, 0.01)");
  fillHalf(false, "rgba(246, 70, 93, 0.01)", "rgba(246, 70, 93, 0.24)");

  const activeColor = lastPrice >= baseline ? chartUpColor : chartDownColor;
  const lastX = xOf(points.length - 1);
  const lastY = Math.max(padT, Math.min(H - padB, yOf(lastPrice)));
  ctx.beginPath();
  ctx.arc(lastX, lastY, 3.5, 0, Math.PI * 2);
  ctx.fillStyle = activeColor;
  ctx.fill();

  ctx.fillStyle = activeColor;
  ctx.fillRect(W - padR + 2, Math.max(padT, Math.min(H - padB - 18, lastY - 9)), 62, 18);
  ctx.fillStyle = "#fff";
  ctx.font = "bold 10px 'JetBrains Mono', monospace";
  ctx.textAlign = "left";
  ctx.fillText(lastPrice.toFixed(2), W - padR + 7, Math.max(padT + 12, Math.min(H - padB - 5, lastY + 3)));
  ctx.restore();
}

/* Draw Bottom Chart: Zoomable & Pannable TradingView Pro Style Candlesticks */
function drawCandlestickChart(currentPrice) {
  const chartUpColor=getComputedStyle(document.body).getPropertyValue("--chart-up").trim()||"#0ecb81";
  const chartDownColor=getComputedStyle(document.body).getPropertyValue("--chart-down").trim()||"#f6465d";
  let fullPool = [];
  if (selectedTimeframe === 0 && zeroSecCandles.length) {
    fullPool = zeroSecCandles.slice(-200);
  } else if (latestData?.candles?.length) {
    fullPool = latestData.candles.slice(-200);
  } else if (zeroSecCandles.length) {
    fullPool = zeroSecCandles.slice(-200);
  }
  if (!fullPool.length) {
    const { W, H, dpr } = syncCanvasSize(cvsCandle, 265);
    const emptyCtx = cvsCandle.getContext("2d");
    emptyCtx.save(); emptyCtx.scale(dpr, dpr); emptyCtx.clearRect(0, 0, W, H);
    emptyCtx.fillStyle = "#94a3b8"; emptyCtx.font = "12px sans-serif";
    emptyCtx.textAlign = "center"; emptyCtx.fillText("جارٍ تحميل بيانات الشموع من الخادم...", W / 2, H / 2);
    emptyCtx.restore(); return;
  }

  const updatedPool = fullPool.map((c, i) =>
    i === fullPool.length - 1 && currentPrice > 0
      ? { ...c, close: currentPrice, high: Math.max(c.high, currentPrice), low: Math.min(c.low, currentPrice) }
      : c
  );

  const allCloses = updatedPool.map(c => c.close);
  const allEma9 = calcEMA(allCloses, 9);
  const allEma21 = calcEMA(allCloses, 21);

  const rsiSource = liveTickHistory.length >= 20 ? liveTickHistory.map(t => t.price) : allCloses;
  const instantRsi = calcInstantRSI(rsiSource, 14);
  if (instantRsi !== null) {
    rsiV.innerText = instantRsi.toFixed(1);
    rsiV.style.color = instantRsi <= 32 ? "#0ecb81" : instantRsi >= 68 ? "#f6465d" : "#fbbf24";
  }

  const lastE9 = allEma9[allEma9.length - 1];
  const lastE21 = allEma21[allEma21.length - 1];
  if (lastE9 && lastE21) {
    const bullish = lastE9 >= lastE21;
    trendV.innerText = bullish ? "صاعد ▲" : "هابط ▼";
    trendV.style.color = bullish ? "#0ecb81" : "#f6465d";
  }

  // Apply Zoom & Pan slice
  const maxOffset = Math.max(0, updatedPool.length - visibleCandlesCount);
  if (panOffset > maxOffset) panOffset = maxOffset;
  const endIdx = updatedPool.length - panOffset;
  const startIdx = Math.max(0, endIdx - visibleCandlesCount);

  const list = updatedPool.slice(startIdx, endIdx);
  const ema9 = allEma9.slice(startIdx, endIdx);
  const ema21 = allEma21.slice(startIdx, endIdx);

  const tfLabel = selectedTimeframe === 0 ? "0s لحظي" : `${selectedTimeframe}m`;
  candleCountBadge.innerText = `🕯️ عرض ${list.length} من ${updatedPool.length} شمعة (${tfLabel})`;

  const { W, H, dpr } = syncCanvasSize(cvsCandle, 265);
  const ctx = cvsCandle.getContext("2d");
  ctx.save();
  ctx.scale(dpr, dpr);
  ctx.clearRect(0, 0, W, H);

  const padL = 10, padR = 68, padT = 16, padB = 22;
  const plotW = W - padL - padR, plotH = H - padT - padB;

  const ep = Number(latestData?.entryPrice || 0);
  const tp = ep > 0 && latestData?.cfg ? ep * (1 + latestData.cfg.profitTrigger / 100) : 0;
  const sl = ep > 0 && latestData?.cfg ? ep * (1 - latestData.cfg.stopLoss / 100) : 0;

  let minP = Infinity, maxP = -Infinity, maxRange = 0.0001;
  list.forEach(c => {
    if (c.low < minP) minP = c.low;
    if (c.high > maxP) maxP = c.high;
    const rng = c.high - c.low;
    if (rng > maxRange) maxRange = rng;
  });
  if (ep > 0 && latestData?.position === "SOL" && panOffset === 0) {
    minP = Math.min(minP, sl); maxP = Math.max(maxP, tp);
  }
  const span = Math.max(maxP - minP, 0.02);
  minP -= span * 0.12;
  maxP += span * 0.08;
  const yOf = p => padT + ((maxP - p) / (maxP - minP)) * plotH;

  // 1. Subtle Pro Grid & Right Price Axis
  ctx.strokeStyle = "rgba(148, 163, 184, 0.05)";
  ctx.lineWidth = 1;
  ctx.font = "10px 'JetBrains Mono', monospace";
  ctx.fillStyle = "#64748b";
  for (let i = 0; i <= 4; i++) {
    const val = minP + ((maxP - minP) * (i / 4));
    const y = Math.round(yOf(val)) + 0.5;
    ctx.beginPath(); ctx.moveTo(padL, y); ctx.lineTo(W - padR, y); ctx.stroke();
    ctx.fillText(val.toFixed(2), W - padR + 8, y + 3);
  }

  ctx.strokeStyle = "rgba(148, 163, 184, 0.12)";
  ctx.beginPath(); ctx.moveTo(W - padR, 0); ctx.lineTo(W - padR, H); ctx.stroke();

  const slots = Math.max(list.length, Math.min(visibleCandlesCount, 20));
  const step = plotW / slots;
  const bodyW = Math.max(2.5, Math.min(18, step * 0.68));
  const offsetX = padL + (slots - list.length) * step;

  // Vertical Grid
  ctx.strokeStyle = "rgba(148, 163, 184, 0.04)";
  const vStep = Math.max(5, Math.floor(slots / 8));
  for (let i = 0; i < list.length; i += vStep) {
    const vx = Math.round(offsetX + i * step + step / 2) + 0.5;
    ctx.beginPath(); ctx.moveTo(vx, padT); ctx.lineTo(vx, H - padB); ctx.stroke();
  }

  // 2. Bottom Volatility Histogram Bars
  const volMaxH = plotH * 0.18;
  list.forEach((c, i) => {
    const cx = offsetX + i * step + step / 2;
    const up = c.close >= c.open;
    const normVol = Math.min(1, ((c.high - c.low) / maxRange) * 0.85 + 0.15);
    const vh = normVol * volMaxH;
    ctx.fillStyle = up ? chartUpColor + "29" : chartDownColor + "29";
    ctx.fillRect(cx - bodyW / 2, H - padB - vh, bodyW, vh);
  });

  // 3. Crisp TradingView Candlesticks + BUY/SELL Arrows on ALL Timeframes
  list.forEach((c, i) => {
    const cx = Math.round(offsetX + i * step + step / 2) + 0.5;
    const up = c.close >= c.open;
    const col = up ? chartUpColor : chartDownColor;

    ctx.strokeStyle = col;
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(cx, yOf(c.high));
    ctx.lineTo(cx, yOf(c.low));
    ctx.stroke();

    const yOpen = yOf(c.open);
    const yClose = yOf(c.close);
    const top = Math.min(yOpen, yClose);
    const height = Math.max(1.5, Math.abs(yOpen - yClose));
    ctx.fillStyle = col;
    ctx.fillRect(cx - bodyW / 2, top, bodyW, height);

    if (Array.isArray(latestData?.markers)) {
      const tolerance = selectedTimeframe === 0 ? 15 : selectedTimeframe * 60;
      const m = latestData.markers.find(mk => Math.abs(mk.time - c.time) <= tolerance);
      if (m) {
        ctx.font = "bold 10px sans-serif";
        if (m.type === "BUY") {
          ctx.fillStyle = chartUpColor;
          ctx.fillText("▲ BUY", cx - 16, yOf(c.low) + 12);
        } else {
          ctx.fillStyle = chartDownColor;
          ctx.fillText("▼ SELL", cx - 18, yOf(c.high) - 6);
        }
      }
    }
  });

  // 4. Smooth EMA 9 & EMA 21 Lines
  const drawSmoothEMA = (arr, color) => {
    if (arr.length < 2) return;
    ctx.beginPath();
    arr.forEach((val, i) => {
      const x = offsetX + i * step + step / 2;
      const y = yOf(val);
      i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
    });
    ctx.strokeStyle = color;
    ctx.lineWidth = 1.4;
    ctx.stroke();
  };
  drawSmoothEMA(ema9, "#38bdf8");
  drawSmoothEMA(ema21, "#f59e0b");

  // 5. Active Trade Levels (Entry, TP, SL)
  if (ep > 0 && latestData?.position === "SOL") {
    const drawLevel = (price, color, label) => {
      const y = Math.round(yOf(price)) + 0.5;
      ctx.save();
      ctx.setLineDash([4, 4]);
      ctx.strokeStyle = color;
      ctx.beginPath(); ctx.moveTo(padL, y); ctx.lineTo(W - padR, y); ctx.stroke();
      ctx.restore();
      ctx.fillStyle = color;
      ctx.font = "bold 10px 'JetBrains Mono', monospace";
      ctx.fillText(label, padL + 6, y - 4);
    };
    drawLevel(ep, "#a78bfa", `ENTRY ${ep.toFixed(2)}`);
    drawLevel(tp, chartUpColor, `TP ${tp.toFixed(2)}`);
    drawLevel(sl, chartDownColor, `SL ${sl.toFixed(2)}`);
  }

  // 6. Live Price Line & Right Axis Tag
  if (currentPrice > 0 && panOffset === 0) {
    const lastC = list[list.length - 1];
    const priceCol = lastC && lastC.close >= lastC.open ? chartUpColor : chartDownColor;
    const cy = Math.round(yOf(currentPrice)) + 0.5;

    ctx.save();
    ctx.setLineDash([2, 3]);
    ctx.strokeStyle = priceCol;
    ctx.beginPath(); ctx.moveTo(padL, cy); ctx.lineTo(W - padR, cy); ctx.stroke();
    ctx.restore();

    ctx.fillStyle = priceCol;
    ctx.fillRect(W - padR + 2, cy - 9, 62, 18);
    ctx.fillStyle = "#fff";
    ctx.font = "bold 10px 'JetBrains Mono', monospace";
    ctx.fillText(currentPrice.toFixed(2), W - padR + 8, cy + 3);
  }

  // 7. Interactive Crosshair & OHLC Ribbon Update
  let inspectedCandle = list[list.length - 1];
  if (hoverCandleX >= offsetX && hoverCandleX <= W - padR) {
    const idx = Math.min(list.length - 1, Math.max(0, Math.floor((hoverCandleX - offsetX) / step)));
    inspectedCandle = list[idx];
    const cx = Math.round(offsetX + idx * step + step / 2) + 0.5;

    ctx.save();
    ctx.setLineDash([3, 3]);
    ctx.strokeStyle = "rgba(226, 232, 240, 0.35)";
    ctx.beginPath(); ctx.moveTo(cx, padT); ctx.lineTo(cx, H - padB); ctx.stroke();
    if (hoverCandleY >= padT && hoverCandleY <= H - padB) {
      const hy = Math.round(hoverCandleY) + 0.5;
      ctx.beginPath(); ctx.moveTo(padL, hy); ctx.lineTo(W - padR, hy); ctx.stroke();
      const hoverPrice = maxP - ((hy - padT) / plotH) * (maxP - minP);
      ctx.fillStyle = "#334155";
      ctx.fillRect(W - padR + 2, hy - 9, 62, 18);
      ctx.fillStyle = "#f8fafc";
      ctx.fillText(hoverPrice.toFixed(2), W - padR + 8, hy + 3);
    }
    ctx.restore();
  }

  if (inspectedCandle) {
    const isUp = inspectedCandle.close >= inspectedCandle.open;
    const chgPct = ((inspectedCandle.close - inspectedCandle.open) / inspectedCandle.open) * 100;
    const cHex = isUp ? "#0ecb81" : "#f6465d";
    ohlcBar.innerHTML = `
      <span style="color:#94a3b8;font-weight:700">SOL/USD</span>
      <span>O: <b style="color:${cHex}">${inspectedCandle.open.toFixed(2)}</b></span>
      <span>H: <b style="color:${cHex}">${inspectedCandle.high.toFixed(2)}</b></span>
      <span>L: <b style="color:${cHex}">${inspectedCandle.low.toFixed(2)}</b></span>
      <span>C: <b style="color:${cHex}">${inspectedCandle.close.toFixed(2)}</b></span>
      <span style="color:${cHex}">(${chgPct >= 0 ? "+" : ""}${chgPct.toFixed(2)}%)</span>
      <span style="color:#38bdf8">EMA9: ${(ema9[ema9.length - 1] || 0).toFixed(2)}</span>
      <span style="color:#f59e0b">EMA21: ${(ema21[ema21.length - 1] || 0).toFixed(2)}</span>
    `;
  }

  ctx.restore();
}

function renderLoop() {
  chartRenderScheduled = false;
  if (document.hidden) return;
  if (!chartDirty) return;
  chartDirty = false;
  lastChartRenderAt = performance.now();

  const browserStreamFresh = liveWsPrice > 0 && Date.now() - liveWsPriceAt < 8000;
  const currentPrice = browserStreamFresh ? liveWsPrice : Number(latestData?.lastPrice || 0);
  if (!liveWsPrice && currentPrice > 0) pV.innerText = "$" + currentPrice.toFixed(3);

  if (latestData) {
    const ep = Number(latestData.entryPrice || 0);
    if (latestData.position === "SOL" && ep > 0 && currentPrice > 0) {
      const pct = ((currentPrice - ep) / ep) * 100;
      activePnlV.innerText = (pct >= 0 ? "+" : "") + pct.toFixed(2) + "%";
      activePnlV.style.color = pct >= 0 ? "#0ecb81" : "#f6465d";
    } else {
      activePnlV.innerText = "لا توجد صفقة";
      activePnlV.style.color = "var(--text-muted)";
    }

    if (latestData.usdcBalance !== undefined && latestData.solBalance !== undefined && currentPrice > 0) {
      const totalUsd = Number(latestData.usdcBalance) + (Number(latestData.solBalance) * currentPrice);
      totalBalV.innerText = "$" + totalUsd.toFixed(2);
    } else {
      totalBalV.innerText = "🔒";
    }
  }

  // Always paint the baseline from available ticks/candles, even while the live price is warming up.
  drawBaselineChart(currentPrice);
  drawCandlestickChart(currentPrice);
}
scheduleChartRender();

async function ref() {
  if (isFetching) return;
  isFetching = true;
  try {
    const headers = adminPass ? { "x-admin-pass": adminPass } : {};
    const tfParam = selectedTimeframe === 0 ? 1 : selectedTimeframe;
    const r = await fetch(`/api/status?tf=${tfParam}`, { headers, cache: "no-store", signal: AbortSignal.timeout(5000) });
    if (!r.ok) throw new Error("API status HTTP " + r.status);
    const d = await r.json();
    // Prefer the server's live tick stream when lastPrice has not been initialized yet.
    const serverTicksForPrice = Array.isArray(d.ticks) ? d.ticks : [];
    const lastServerTickPrice = Number(serverTicksForPrice.at(-1)?.price || 0);
    const lastZeroCandlePrice = Number(d.zeroSecCandles?.at(-1)?.close || 0);
    const lastCandlePrice = Number(d.candles?.at(-1)?.close || 0);
    const serverPrice = [lastServerTickPrice, lastZeroCandlePrice, Number(d.lastPrice || 0), lastCandlePrice]
      .find(value => Number.isFinite(value) && value > 0) || 0;
    latestData = { ...d, lastPrice: serverPrice };
    if (Number.isFinite(serverPrice) && serverPrice > 0) {
      pV.innerText = "$" + serverPrice.toFixed(3);
      pV.style.color = "#38bdf8";
    } else if (!(liveWsPrice > 0 && Date.now() - liveWsPriceAt < 8000)) {
      pV.innerText = "السعر غير متاح";
    }
    const closes = Array.isArray(d.candles)
      ? d.candles.map(c => Number(c.close)).filter(v => Number.isFinite(v) && v > 0)
      : [];
    const apiRsi = Number(d.rsi);
    const derivedRsi = calcInstantRSI(closes, 14);
    const displayRsi = Number.isFinite(apiRsi) && apiRsi >= 0 && apiRsi <= 100
      ? apiRsi : derivedRsi;
    rsiV.innerText = displayRsi === null ? "تجميع البيانات..." : displayRsi.toFixed(1);
    if (displayRsi !== null) rsiV.style.color = displayRsi <= 32 ? "#0ecb81" : displayRsi >= 68 ? "#f6465d" : "#fbbf24";
    const e9 = Number(d.ema9) > 0 ? Number(d.ema9) : (closes.length >= 9 ? calcEMA(closes, 9).at(-1) : 0);
    const e21 = Number(d.ema21) > 0 ? Number(d.ema21) : (closes.length >= 21 ? calcEMA(closes, 21).at(-1) : 0);
    if (e9 > 0 && e21 > 0) {
      trendV.innerText = e9 >= e21 ? "صاعد ▲" : "هابط ▼";
      trendV.style.color = e9 >= e21 ? "#0ecb81" : "#f6465d";
    } else {
      trendV.innerText = "تجميع 21 شمعة...";
    }

    // Merge the server RAM feed with the browser stream so a blocked browser socket
    // cannot leave the chart and instant indicators frozen.
    if (Array.isArray(d.zeroSecCandles) && d.zeroSecCandles.length && (!zeroSecCandles.length || Number(d.zeroSecCandles.at(-1)?.time) >= Number(zeroSecCandles.at(-1)?.time))) {
      zeroSecCandles.length = 0;
      zeroSecCandles.push(...d.zeroSecCandles);
    }
    if (Array.isArray(d.ticks) && d.ticks.length) {
      const serverTicks = d.ticks.filter(t => Number(t?.price) > 0 && Number(t?.time) > 0);
      const localLast = Number(liveTickHistory.at(-1)?.time || 0);
      const serverLast = Number(serverTicks.at(-1)?.time || 0);
      if (!liveTickHistory.length || serverLast > localLast + 1000) {
        liveTickHistory.length = 0;
        liveTickHistory.push(...serverTicks.slice(-MAX_TICKS));
      }
    }
    if (serverPrice > 0 && (!liveTickHistory.length || Date.now() - Number(liveTickHistory.at(-1)?.time || 0) > 8000)) pushLiveTick(serverPrice);
    const lastCandle = Array.isArray(d.candles) ? d.candles.at(-1) : null;
    const lastZeroCandle = Array.isArray(d.zeroSecCandles) ? d.zeroSecCandles.at(-1) : null;
    const lastTick = Array.isArray(d.ticks) ? d.ticks.at(-1) : null;
    const lastMarker = Array.isArray(d.markers) ? d.markers.at(-1) : null;
    const chartDataKey = [
      selectedTimeframe, serverPrice, d.candles?.length, lastCandle?.time, lastCandle?.open,
      lastCandle?.high, lastCandle?.low, lastCandle?.close, d.zeroSecCandles?.length,
      lastZeroCandle?.time, lastZeroCandle?.high, lastZeroCandle?.low, lastZeroCandle?.close,
      lastTick?.time, lastTick?.price, d.position, d.entryPrice, d.markers?.length,
      lastMarker?.time, lastMarker?.type, d.usdcBalance, d.solBalance
    ].join("|");
    if (chartDataKey !== lastChartDataKey) {
      lastChartDataKey = chartDataKey;
      scheduleChartRender();
    }

    bdg.innerText = d.liveTradingEnabled === true && !d.paused ? "🟢 المحرك الحقيقي يعمل" : "🎮 التداول التجريبي في منطقة العميل";
    bdg.title = d.liveTradingEnabled === true ? "حالة المحرك الحقيقي" : "التداول التجريبي متاح من منطقة العميل؛ المحرك الحقيقي متوقف.";
    posV.innerText = d.position || "USDC";
    pnlV.innerText = (d.netPnl >= 0 ? "+" : "") + "$" + Number(d.netPnl || 0).toFixed(2);
    pnlV.style.color = (d.netPnl || 0) >= 0 ? "#0ecb81" : "#f6465d";
    winV.innerText = (d.winRate || 0) + "%";
    uV.innerText = d.usdcBalance !== undefined ? "$" + Number(d.usdcBalance).toFixed(2) : "🔒";
    sV.innerText = d.solBalance !== undefined ? Number(d.solBalance).toFixed(3) : "🔒";

    if (Array.isArray(d.logs)) {
      lLst.innerHTML = d.logs.map(l => `<div class="pro-log-row"><span>${l}</span></div>`).join("");
    }
  } catch (error) {
    bdg.innerText = "⚠️ تعذر تحديث بيانات السوق";
    bdg.title = error?.message || "تعذر الاتصال بواجهة حالة السوق.";
  } finally {
    isFetching = false;
  }
}
setInterval(ref, 1500);
ref();


/* Premium quick execution console — visual-only layer */
const quickExecutionStyle = document.createElement("style");
quickExecutionStyle.textContent = `
  #quick-execution-panel {
    isolation:isolate;
    gap:0;
    padding:clamp(17px,2.2vw,26px);
    border:1px solid rgba(52,211,153,.25);
    border-radius:24px;
    background:
      radial-gradient(ellipse at 92% 0%,rgba(16,185,129,.16),transparent 34%),
      radial-gradient(ellipse at 0% 100%,rgba(56,189,248,.09),transparent 38%),
      linear-gradient(150deg,#10243a 0%,#0a1729 52%,#07111f 100%);
    box-shadow:0 22px 58px rgba(0,0,0,.3),inset 0 1px 0 rgba(255,255,255,.045);
  }
  #quick-execution-panel:before {
    height:3px;
    opacity:1;
    background:linear-gradient(90deg,transparent,#34d399 28%,#38bdf8 72%,transparent);
  }
  #quick-execution-panel .pro-panel-header {
    align-items:center;
    gap:12px;
    margin:0 0 17px;
    padding:0 0 15px;
    border-bottom:1px solid rgba(148,163,184,.16);
  }
  #quick-execution-panel .pro-panel-title {
    display:flex;
    align-items:center;
    gap:9px;
    color:#f3fbff;
    font-size:clamp(16px,1.7vw,20px);
    font-weight:900;
  }
  #quick-execution-panel .pro-panel-title:before {
    content:"";
    width:10px;height:10px;border-radius:4px;
    background:linear-gradient(135deg,#34d399,#38bdf8);
    box-shadow:0 0 18px rgba(52,211,153,.5);
    transform:rotate(45deg);
  }
  #quick-execution-panel .pro-panel-header .pro-mini-label {
    padding:7px 11px;
    border:1px solid rgba(251,191,36,.2);
    border-radius:999px;
    background:rgba(245,158,11,.08);
    color:#fcd34d;
    font-size:10px;
    font-weight:750;
  }
  .pro-trade-pills {
    grid-template-columns:repeat(2,minmax(0,1fr));
    gap:12px;
    margin:2px 0 16px;
  }
  .pro-trade-pills button {
    position:relative;
    min-height:58px!important;
    display:flex;
    align-items:center;
    justify-content:center;
    gap:9px;
    padding:13px 10px!important;
    border-radius:15px!important;
    font-size:clamp(12px,1.2vw,14px)!important;
    font-weight:900!important;
    letter-spacing:.01em;
    box-shadow:0 10px 24px rgba(0,0,0,.24),inset 0 1px 0 rgba(255,255,255,.2);
    transition:transform .18s ease,filter .18s ease,box-shadow .18s ease;
  }
  .pro-trade-pills .btn-mint {
    border:1px solid rgba(110,231,183,.38)!important;
    background:linear-gradient(135deg,#34d399 0%,#10b981 58%,#059669 100%)!important;
    color:#03271d!important;
    box-shadow:0 10px 26px rgba(16,185,129,.2),inset 0 1px 0 rgba(255,255,255,.3);
  }
  .pro-trade-pills .btn-coral {
    border:1px solid rgba(253,164,175,.35)!important;
    background:linear-gradient(135deg,#fb7185 0%,#ef4444 58%,#be123c 100%)!important;
    color:#fff!important;
    box-shadow:0 10px 26px rgba(239,68,68,.2),inset 0 1px 0 rgba(255,255,255,.22);
  }
  .pro-trade-pills button:hover {
    transform:translateY(-2px);
    filter:brightness(1.08);
  }
  .pro-trade-pills button:active { transform:translateY(0) scale(.985); }
  .pro-nav-actions {
    display:grid!important;
    grid-template-columns:repeat(2,minmax(0,1fr));
    gap:9px!important;
    margin-top:0!important;
  }
  .pro-nav-actions .pro-btn {
    min-width:0;
    min-height:46px;
    display:flex;
    align-items:center;
    justify-content:center;
    gap:7px;
    padding:10px 9px;
    border:1px solid rgba(125,169,210,.2);
    border-radius:13px;
    background:linear-gradient(145deg,rgba(24,45,70,.92),rgba(10,24,42,.96));
    color:#d7e9f8;
    font-size:11px;
    font-weight:800;
    box-shadow:inset 0 1px 0 rgba(255,255,255,.035);
    white-space:normal;
    line-height:1.5;
    transition:transform .18s ease,border-color .18s ease,background .18s ease;
  }
  .pro-nav-actions .pro-btn:hover {
    transform:translateY(-2px);
    border-color:rgba(56,189,248,.48);
    background:linear-gradient(145deg,rgba(20,65,83,.95),rgba(10,31,48,.98));
  }
  .pro-nav-actions .pro-btn:nth-child(1) { border-color:rgba(52,211,153,.25);color:#8df0c5; }
  .pro-nav-actions .pro-btn:nth-child(2) { border-color:rgba(56,189,248,.25);color:#9bdcff; }
  .pro-nav-actions .pro-btn:nth-child(3) { border-color:rgba(167,139,250,.25);color:#c4b5fd; }
  .pro-nav-actions .pro-btn:nth-child(4) { border-color:rgba(251,113,133,.22);color:#fda4af; }
  .pro-nav-actions .pro-btn:nth-child(5) { grid-column:1/-1;border-color:rgba(56,189,248,.3);color:#bae6fd;background:linear-gradient(100deg,rgba(14,116,144,.18),rgba(15,40,65,.9)); }
  #quick-execution-panel > .pro-mini-label {
    display:block;
    margin-top:13px!important;
    padding:11px 13px;
    border:1px solid rgba(125,169,210,.15);
    border-radius:12px;
    background:rgba(3,12,24,.55);
    color:#9db4cc;
    font-size:11px;
  }
  #quick-execution-panel > div[style*="display: none"] { display:none!important; }
  #quick-execution-panel input,
  #quick-execution-panel select {
    min-height:43px;
    border:1px solid rgba(125,169,210,.23);
    border-radius:11px;
    background:#09182a;
    color:#edf7ff;
  }
  #quick-execution-panel label { display:block;margin-bottom:5px;color:#a9bfd5; }
  #quick-execution-panel #unused { display:none; }
  #quick-execution-panel button:focus-visible {
    outline:2px solid #67e8f9;
    outline-offset:3px;
  }
  @media(max-width:600px) {
    #quick-execution-panel { padding:15px!important;border-radius:19px; }
    #quick-execution-panel .pro-panel-header { align-items:flex-start;flex-direction:column; }
    #quick-execution-panel .pro-panel-header .pro-mini-label { align-self:flex-start; }
    .pro-trade-pills { gap:8px; }
    .pro-trade-pills button { min-height:54px!important;padding:10px 6px!important;font-size:11px!important; }
    .pro-nav-actions { grid-template-columns:repeat(2,minmax(0,1fr));gap:8px!important; }
    .pro-nav-actions .pro-btn { min-height:45px;font-size:10px;padding:8px 5px; }
  }
  @media(prefers-reduced-motion:reduce) {
    .pro-trade-pills button,.pro-nav-actions .pro-btn { transition:none!important; }
  }
`;
document.head.append(quickExecutionStyle);


/* Final UI refinement: hierarchy, status cues, and settings polish */
const executionRefinement = document.createElement("style");
executionRefinement.textContent = `
  #quick-execution-panel .pro-panel-title {
    flex-wrap:wrap;
  }
  #quick-execution-panel .pro-panel-title:after {
    content:"أوامر وتحكم مباشر";
    display:block;
    flex-basis:100%;
    margin:1px 0 0 19px;
    color:#7895af;
    font-size:10px;
    font-weight:600;
    letter-spacing:.02em;
  }
  .pro-trade-pills:before,
  .pro-nav-actions:before {
    display:block;
    grid-column:1/-1;
    margin:0 0 1px;
    color:#8ca8c2;
    font-size:10px;
    font-weight:800;
    letter-spacing:.06em;
  }
  .pro-trade-pills:before { content:"تنفيذ الصفقات"; }
  .pro-nav-actions:before { content:"أدوات وإجراءات النظام";margin-top:2px; }
  .pro-trade-pills .btn-mint:before {
    content:"↗";
    display:inline-grid;
    place-items:center;
    width:23px;height:23px;
    border-radius:8px;
    background:rgba(3,39,29,.13);
    font-size:17px;
    line-height:1;
  }
  .pro-trade-pills .btn-coral:before {
    content:"↙";
    display:inline-grid;
    place-items:center;
    width:23px;height:23px;
    border-radius:8px;
    background:rgba(255,255,255,.14);
    font-size:17px;
    line-height:1;
  }
  #quick-execution-panel .pro-panel-header .pro-mini-label {
    display:inline-flex;
    align-items:center;
    gap:7px;
  }
  #quick-execution-panel .pro-panel-header .pro-mini-label:before {
    content:"";
    width:7px;height:7px;
    flex:0 0 7px;
    border-radius:50%;
    background:#fbbf24;
    box-shadow:0 0 10px rgba(251,191,36,.55);
  }
  #quick-execution-panel > .pro-mini-label {
    position:relative;
    padding-right:38px;
  }
  #quick-execution-panel > .pro-mini-label:before {
    content:"◉";
    position:absolute;
    right:13px;top:50%;
    transform:translateY(-50%);
    color:#67e8f9;
    font-size:15px;
  }
  #quick-execution-panel > div[style*="border-top"] {
    margin-top:16px!important;
    padding-top:16px!important;
    border-top:1px solid rgba(148,163,184,.17)!important;
  }
  #quick-execution-panel input:focus,
  #quick-execution-panel select:focus {
    outline:none;
    border-color:rgba(56,189,248,.72);
    box-shadow:0 0 0 3px rgba(56,189,248,.11);
  }
  #quick-execution-panel .btn-mint:not(.pro-trade-pills .btn-mint) {
    min-height:45px;
    border-radius:12px!important;
    background:linear-gradient(110deg,#34d399,#0d9488)!important;
    color:#03271d!important;
    box-shadow:0 8px 20px rgba(16,185,129,.15);
  }
  #quick-execution-panel .pro-btn:disabled,
  #quick-execution-panel button:disabled {
    cursor:not-allowed;
    opacity:.48;
    filter:saturate(.5);
    transform:none;
  }
  .pro-bottom-row > .pro-panel:last-child {
    border-radius:20px;
    border-color:rgba(125,169,210,.16);
    background:linear-gradient(155deg,rgba(14,29,48,.96),rgba(7,17,31,.98));
  }
  @media(max-width:600px) {
    #quick-execution-panel .pro-panel-title:after {
      margin-left:0;
    }
    #quick-execution-panel > .pro-mini-label {
      line-height:1.8;
    }
  }
`;
document.head.append(executionRefinement);

/* Final Noxbot layout polish — visual-only, preserves existing controls */
const noxbotFinalPolish = document.createElement("style");
noxbotFinalPolish.textContent = `
  :root { scroll-behavior:smooth; }
  body { max-width:1480px !important; gap:clamp(14px,1.8vw,24px) !important; }
  .nox-hero { min-height:clamp(260px,28vw,360px); }
  .nox-hero-copy { max-width:760px; }
  .nox-hero-visual { min-width:0; }
  .nox-hero-metric { min-width:0; }
  .nox-hero-metric span { min-width:0; }
  .nox-hero-metric strong { white-space:nowrap; }
  .pro-navbar { display:grid; grid-template-columns:minmax(190px,1fr) auto auto; align-items:center; gap:12px 18px; }
  .pro-brand { min-width:0; }
  .pro-nav-actions { justify-content:flex-end; }
  .noxbot-language-wrap { display:flex; align-items:center; justify-content:flex-end; gap:8px; margin-inline-start:auto; }
  .noxbot-language-select { min-width:132px; min-height:42px; border:1px solid rgba(56,189,248,.34) !important; border-radius:11px !important; background:rgba(56,189,248,.10) !important; color:#dff5ff !important; font-weight:800; cursor:pointer; }
  .pro-top-row, .pro-bottom-row { width:100%; }
  .pro-top-row { scroll-margin-top:90px; }
  .pro-bottom-row { scroll-margin-top:90px; }
  .pro-bottom-row .pro-panel { min-width:0; }
  .collective-panel { width:100%; margin-top:2px; scroll-margin-top:90px; }
  .collective-panel-head { align-items:center; }
  .collective-detail, .collective-note { max-width:100%; }
  .pro-panel, .collective-panel { isolation:isolate; }
  button, a, select { -webkit-tap-highlight-color:transparent; }
  button:disabled { cursor:not-allowed !important; }
  @media(max-width:900px) {
    .pro-navbar { grid-template-columns:1fr auto; }
    .pro-nav-actions { grid-column:1 / -1; grid-row:2; justify-content:flex-start; }
    .noxbot-language-wrap { grid-column:2; grid-row:1; }
    .pro-brand { grid-column:1; grid-row:1; }
  }
  @media(max-width:620px) {
    body { padding:9px !important; gap:12px !important; }
    .nox-hero { min-height:0; gap:16px; padding:20px 15px; }
    .nox-hero h1 { font-size:clamp(25px,7vw,32px); }
    .nox-hero p { font-size:13px; line-height:1.9; }
    .nox-hero-metric { padding:10px; gap:6px; flex-wrap:wrap; }
    .nox-hero-metric strong { font-size:12px; }
    .nox-hero-metric span { font-size:11px; }
    .pro-navbar { grid-template-columns:minmax(0,1fr) auto; padding:10px; gap:9px; }
    .pro-brand { font-size:12px; gap:7px; }
    .pro-logo-dot { width:24px; height:24px; flex:0 0 24px; }
    .noxbot-language-wrap { min-width:0; }
    .noxbot-language-select { min-width:108px; max-width:118px; min-height:39px; font-size:11px; padding:6px 8px; }
    .pro-nav-actions { grid-column:1 / -1; display:flex; flex-wrap:wrap; justify-content:flex-start; }
    .pro-nav-actions .pro-btn { min-height:38px; }
    .pro-top-row, .pro-bottom-row { gap:11px; }
    .pro-panel { padding:13px; }
    .collective-panel { margin-top:0; }
  }
  @media(prefers-reduced-motion:reduce) {
    :root { scroll-behavior:auto; }
  }
`;
document.head.append(noxbotFinalPolish);



/* Compact floating action button with an expandable tools panel. */
const noxRailInteractionStyle = document.createElement("style");
noxRailInteractionStyle.textContent = `
  .nox-terminal-rail {
    position: fixed !important; left: 14px !important; top: 50% !important;
    right: auto !important; bottom: auto !important; transform: translateY(-50%) !important;
    z-index: 4500 !important; display: flex !important; flex-direction: column !important;
    align-items: center !important; justify-content: flex-start !important;
    width: 54px !important; height: 54px !important; min-height: 54px !important;
    max-height: 54px !important; max-width: min(390px,calc(100vw - 24px)) !important;
    overflow: visible !important; gap: 0 !important; padding: 6px !important;
    border: 1px solid rgba(125,211,252,.36) !important; border-radius: 18px !important;
    background: linear-gradient(145deg,rgba(18,37,63,.88),rgba(5,14,29,.86)) !important;
    box-shadow: 0 12px 34px rgba(0,0,0,.38),inset 0 1px 0 rgba(255,255,255,.16) !important;
    backdrop-filter: blur(24px) saturate(175%) !important;
    -webkit-backdrop-filter: blur(24px) saturate(175%) !important;
    transition: width .22s ease,height .22s ease,background .22s ease !important;
  }
  .nox-terminal-rail > .noxbot-language-wrap { display:none !important; }
  .nox-terminal-rail-handle {
    display:flex !important; flex:0 0 40px !important; align-items:center !important;
    justify-content:center !important; width:40px !important; min-width:40px !important;
    min-height:40px !important; height:40px !important; margin:0 !important; padding:0 !important;
    border:0 !important; border-radius:12px !important;
    background:linear-gradient(135deg,#0ecb81,#38bdf8) !important;
    color:#03111b !important; font-size:19px !important; cursor:pointer !important;
    box-shadow:0 5px 16px rgba(14,203,129,.2) !important;
  }
  .nox-terminal-rail-content { display:none !important; }
  .nox-terminal-rail.is-open {
    width:min(390px,calc(100vw - 24px)) !important;
    height:min(78vh,720px) !important; max-height:min(78vh,720px) !important;
    align-items:stretch !important; gap:10px !important; padding:10px !important;
    overflow-x:hidden !important; overflow-y:auto !important;
    border-radius:18px !important;
    background:linear-gradient(145deg,rgba(18,37,63,.94),rgba(5,14,29,.94)) !important;
    box-shadow:0 22px 65px rgba(0,0,0,.48),inset 0 1px 0 rgba(255,255,255,.18) !important;
  }
  .nox-terminal-rail.is-open > .noxbot-language-wrap {
    display:flex !important; flex:0 0 auto !important; align-self:stretch !important;
    margin:0 0 4px !important;
  }
  .nox-terminal-rail.is-open .nox-terminal-rail-content {
    display:flex !important; min-width:0 !important; flex-direction:column !important;
    align-items:stretch !important; gap:12px !important; padding:2px 4px 12px !important;
    opacity:1 !important; pointer-events:auto !important; transform:none !important;
  }
  .nox-terminal-rail .pro-brand { flex-wrap:wrap !important; gap:8px !important; }
  .nox-terminal-rail .pro-nav-actions { display:flex !important; flex-direction:column !important; align-items:stretch !important; gap:7px !important; }
  .nox-terminal-rail .pro-nav-actions > * { width:100% !important; justify-content:center !important; }
  .nox-terminal-rail .pro-nav-actions .pro-btn { min-height:36px !important; }
  .nox-terminal-rail #quick-execution-panel { width:100% !important; min-width:0 !important; padding:14px !important; border-radius:18px !important; }
  .nox-terminal-rail #quick-execution-panel .pro-panel-header { flex-wrap:wrap !important; }
  .nox-terminal-rail #quick-execution-panel .pro-trade-pills { display:grid !important; }
  .nox-terminal-rail #quick-execution-panel .pro-nav-actions { display:grid !important; grid-template-columns:repeat(2,minmax(0,1fr)) !important; }
  .nox-terminal-rail #quick-execution-panel .pro-nav-actions > * { width:auto !important; }
  .nox-terminal-rail #quick-execution-panel input,
  .nox-terminal-rail #quick-execution-panel select { width:100% !important; min-width:0 !important; }
  @media(max-width:600px) {
    .nox-terminal-rail { left:8px !important; }
    .nox-terminal-rail.is-open { width:min(390px,calc(100vw - 16px)) !important; }
  }
  @media(prefers-reduced-motion:reduce) { .nox-terminal-rail { transition:none !important; } }
`;
document.head.append(noxRailInteractionStyle);
document.addEventListener("pointerdown", event => {
  const rail = document.querySelector(".nox-terminal-rail");
  if (rail && rail.classList.contains("is-open") && !rail.contains(event.target)) {
    rail.classList.remove("is-open");
    const handle = rail.querySelector(".nox-terminal-rail-handle");
    if (handle) handle.setAttribute("aria-expanded","false");
  }
});
/* Noxbot AI Support widget — multilingual interactive edition */
(() => {
  if (document.getElementById("nox-ai-support-launcher")) return;
  const options=[["auto","🌐 Auto detect"],["ar","🇸🇦 العربية"],["en","🇺🇸 English"],["fr","🇫🇷 Français"],["es","🇪🇸 Español"],["de","🇩🇪 Deutsch"],["tr","🇹🇷 Türkçe"],["pt","🇧🇷 Português"],["ru","🇷🇺 Русский"],["zh","🇨🇳 中文"],["ja","🇯🇵 日本語"],["hi","🇮🇳 हिन्दी"]];
  let lang=(()=>{try{return localStorage.getItem("noxbot-language")||document.documentElement.lang||"auto"}catch{return "auto"}})();
  if(!options.some(x=>x[0]===lang)) lang="auto";
  const locale=()=>lang==="auto"?(document.documentElement.lang||"en").slice(0,2):lang;
  const dict={ar:{open:"الدعم الذكي",sub:"مساعدك متاح دائمًا",welcome:"أهلًا بك! 👋 أنا مساعد Noxbot الذكي. أخبرني بما تحتاج وسأرشدك خطوة بخطوة.",placeholder:"اكتب رسالتك أو سؤالك...",send:"إرسال",safe:"🔒 لا تشارك العبارة السرية أو المفتاح الخاص أو كلمة مرور محفظتك.",thinking:"⏳ أراجع سؤالك...",error:"تعذر الاتصال بالمساعد. حاول مجددًا.",close:"إغلاق",clear:"محادثة جديدة",voice:"استمع إلى الرد"},en:{open:"AI Support",sub:"Here to help, anytime",welcome:"Hello! 👋 I’m Noxbot’s AI assistant. Tell me what you need and I’ll guide you step by step.",placeholder:"Type your message or question...",send:"Send",safe:"🔒 Never share your recovery phrase, private key, or wallet password.",thinking:"⏳ Thinking through your question...",error:"The assistant is unavailable. Please try again.",close:"Close",clear:"New chat",voice:"Read reply aloud"}};
  const t=()=>dict[locale()]||dict.en;
  const style=document.createElement("style");
  style.textContent=[
    "#nox-ai-support-launcher{position:fixed;right:20px;bottom:20px;z-index:2100;border:1px solid rgba(110,231,183,.5);border-radius:999px;padding:13px 18px;background:linear-gradient(120deg,#10b981,#0891b2);color:#031b20;font:800 14px system-ui;box-shadow:0 12px 32px rgba(0,0,0,.38);cursor:pointer}",
    "#nox-ai-support-panel{position:fixed;right:20px;bottom:82px;z-index:2100;width:min(410px,calc(100vw - 24px));height:min(640px,80vh);display:none;flex-direction:column;overflow:hidden;border:1px solid rgba(56,189,248,.38);border-radius:21px;background:linear-gradient(155deg,#0b1b30,#07111f);color:#eef7ff;box-shadow:0 24px 70px rgba(0,0,0,.55);font:14px/1.6 system-ui}",
    "#nox-ai-support-panel.open{display:flex}#nox-ai-support-head{display:flex;align-items:center;justify-content:space-between;gap:10px;padding:13px 14px;background:linear-gradient(120deg,rgba(16,185,129,.2),rgba(8,145,178,.18));border-bottom:1px solid rgba(148,163,184,.16)}",
    "#nox-ai-support-head strong{display:block;font-size:14px}#nox-ai-support-head small{color:#a9bfd5;font-size:11px}#nox-ai-support-tools{display:flex;align-items:center;gap:6px;flex-wrap:wrap}",
    "#nox-ai-support-language,#nox-ai-support-close,#nox-ai-support-reset{border:1px solid rgba(148,163,184,.2);border-radius:9px;background:#10243a;color:#eaf6ff;padding:7px 8px;font-size:11px;max-width:150px}#nox-ai-support-close{font-size:17px;cursor:pointer}",
    "#nox-ai-support-quick{display:flex;gap:7px;overflow-x:auto;padding:10px 12px 2px;scrollbar-width:thin}.nox-ai-support-chip{flex:0 0 auto;border:1px solid rgba(56,189,248,.25);border-radius:999px;background:rgba(56,189,248,.09);color:#c9edff;padding:7px 10px;font-size:11px;cursor:pointer}",
    "#nox-ai-support-messages{flex:1;overflow:auto;padding:12px 14px;display:flex;flex-direction:column;gap:10px;scroll-behavior:smooth}.nox-ai-support-bubble{max-width:90%;padding:10px 12px;border-radius:14px;white-space:pre-wrap;overflow-wrap:anywhere}",
    ".nox-ai-support-bubble.user{align-self:flex-end;background:linear-gradient(135deg,#0d7565,#09594f);color:#effff9;border-bottom-right-radius:4px}.nox-ai-support-bubble.assistant{align-self:flex-start;background:#142940;color:#e8f3ff;border:1px solid rgba(148,163,184,.14);border-bottom-left-radius:4px}.nox-ai-support-bubble.error{border-color:rgba(248,113,113,.4);color:#fecaca}",
    ".nox-ai-support-actions{display:flex;gap:6px;margin-top:7px}.nox-ai-support-action{border:1px solid rgba(148,163,184,.2);border-radius:8px;background:rgba(255,255,255,.05);color:#bfe9ff;padding:4px 8px;font-size:11px;cursor:pointer}",
    "#nox-ai-support-disclaimer{padding:7px 13px;color:#9bb1c8;font-size:10px;border-top:1px solid rgba(148,163,184,.12)}#nox-ai-support-form{display:flex;gap:7px;padding:10px 11px 13px;border-top:1px solid rgba(148,163,184,.14)}",
    "#nox-ai-support-input{flex:1;min-width:0;min-height:44px;max-height:110px;resize:vertical;border:1px solid #29435e;border-radius:12px;background:#0b1b2e;color:#f2f8ff;padding:10px 11px;font:13px system-ui;outline:none}#nox-ai-support-input:focus{border-color:#38bdf8}",
    "#nox-ai-support-send,#nox-ai-support-mic{border:0;border-radius:11px;padding:0 13px;background:linear-gradient(120deg,#34d399,#0e9f8a);color:#04251d;font-weight:900;cursor:pointer}#nox-ai-support-mic{background:#18334c;color:#d9f3ff;border:1px solid #31516c}#nox-ai-support-send:disabled{opacity:.45;cursor:wait}",
    "@media(max-width:600px){#nox-ai-support-launcher{right:12px;bottom:12px;padding:11px 14px}#nox-ai-support-panel{right:8px;bottom:68px;width:calc(100vw - 16px);height:min(78vh,650px)}}"
  ].join("\n"); document.head.append(style);
  const launcher=document.createElement("button");launcher.id="nox-ai-support-launcher";launcher.type="button";
  const panel=document.createElement("section");panel.id="nox-ai-support-panel";
  const head=document.createElement("div");head.id="nox-ai-support-head";const heading=document.createElement("div");const title=document.createElement("strong");title.textContent="🤖 Noxbot AI";const sub=document.createElement("small");heading.append(title,sub);
  const tools=document.createElement("div");tools.id="nox-ai-support-tools";const language=document.createElement("select");language.id="nox-ai-support-language";language.setAttribute("aria-label","Support language");
  for(const [v,label] of options){const o=document.createElement("option");o.value=v;o.textContent=label;language.append(o)}language.value=lang;
  const reset=document.createElement("button");reset.id="nox-ai-support-reset";reset.type="button";const close=document.createElement("button");close.id="nox-ai-support-close";close.type="button";close.textContent="×";tools.append(language,reset,close);head.append(heading,tools);
  const quick=document.createElement("div");quick.id="nox-ai-support-quick";const messages=document.createElement("div");messages.id="nox-ai-support-messages";const disclaimer=document.createElement("div");disclaimer.id="nox-ai-support-disclaimer";
  const form=document.createElement("form");form.id="nox-ai-support-form";const input=document.createElement("textarea");input.id="nox-ai-support-input";input.rows=1;input.maxLength=1600;
  const mic=document.createElement("button");mic.id="nox-ai-support-mic";mic.type="button";mic.textContent="🎙️";const send=document.createElement("button");send.id="nox-ai-support-send";send.type="submit";form.append(input,mic,send);
  panel.append(head,quick,messages,disclaimer,form);document.body.append(launcher,panel);const history=[];let busy=false;let recognition=null;
  const addMessage=(role,content,error=false)=>{const wrap=document.createElement("div");const bubble=document.createElement("div");bubble.className="nox-ai-support-bubble "+role+(error?" error":"");bubble.textContent=content;wrap.append(bubble);if(role==="assistant"&&!error){const actions=document.createElement("div");actions.className="nox-ai-support-actions";const speak=document.createElement("button");speak.type="button";speak.className="nox-ai-support-action";speak.textContent="🔊 "+t().voice;speak.addEventListener("click",()=>{if(!("speechSynthesis"in window))return;window.speechSynthesis.cancel();const utterance=new SpeechSynthesisUtterance(content);utterance.lang=lang==="auto"?(document.documentElement.lang||"en"):lang;window.speechSynthesis.speak(utterance)});actions.append(speak);wrap.append(actions)}messages.append(wrap);messages.scrollTop=messages.scrollHeight;return bubble};
  const refresh=()=>{const x=t();panel.dir=locale()==="ar"?"rtl":"ltr";launcher.textContent="🤖 "+x.open;sub.textContent=x.sub;input.placeholder=x.placeholder;send.textContent=x.send;disclaimer.textContent=x.safe;reset.textContent="↻ "+x.clear;close.setAttribute("aria-label",x.close);quick.replaceChildren();
    const chips=locale()==="ar"?[["🚀","كيف أبدأ؟","اشرح لي كيف أبدأ باستخدام Noxbot."],["👛","ربط المحفظة","كيف أربط محفظة Solana؟"],["💸","الإيداع والسحب","اشرح لي الإيداع والسحب."],["⭐","الاشتراك","كيف يعمل الاشتراك؟"]]:[["🚀","Getting started","Give me a quick tour of Noxbot."],["👛","Connect wallet","How do I connect my Solana wallet?"],["💸","Deposits & withdrawals","Explain deposits and withdrawals."],["⭐","Subscription","How does the subscription work?"]];
    for(const [emoji,label,prompt] of chips){const b=document.createElement("button");b.type="button";b.className="nox-ai-support-chip";b.textContent=emoji+" "+label;b.addEventListener("click",()=>{input.value=prompt;form.requestSubmit()});quick.append(b)}};
  const toggle=open=>{panel.classList.toggle("open",open);launcher.style.display=open?"none":"block";if(open)input.focus()};
  refresh();addMessage("assistant",t().welcome);launcher.addEventListener("click",()=>toggle(true));close.addEventListener("click",()=>toggle(false));
  language.addEventListener("change",()=>{lang=language.value;refresh()});reset.addEventListener("click",()=>{history.length=0;messages.replaceChildren();if("speechSynthesis"in window)window.speechSynthesis.cancel();addMessage("assistant",t().welcome)});
  mic.addEventListener("click",()=>{const SR=window.SpeechRecognition||window.webkitSpeechRecognition;if(!SR){addMessage("assistant","Voice input is not supported in this browser. Please type your message instead.",true);return}if(recognition){recognition.stop();recognition=null;mic.textContent="🎙️";return}recognition=new SR();recognition.lang=lang==="auto"?(document.documentElement.lang||"en"):lang;recognition.interimResults=false;recognition.onresult=e=>{input.value=e.results[0][0].transcript;input.focus()};recognition.onend=()=>{recognition=null;mic.textContent="🎙️"};recognition.onerror=()=>{recognition=null;mic.textContent="🎙️"};mic.textContent="⏹️";recognition.start()});
  form.addEventListener("submit",async e=>{e.preventDefault();const content=input.value.trim();if(!content||busy)return;input.value="";addMessage("user",content);history.push({role:"user",content});const pending=addMessage("assistant",t().thinking);busy=true;send.disabled=true;input.disabled=true;
    try{const response=await fetch("/api/support/chat",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({messages:history.slice(-10),language:lang}),signal:AbortSignal.timeout(65000)});const data=await response.json().catch(()=>({}));if(!response.ok||!data.reply)throw new Error(data.error||t().error);pending.textContent=data.reply;history.push({role:"assistant",content:data.reply});if(history.length>10)history.splice(0,history.length-10);
      const wrap=pending.parentElement;if(wrap&&!wrap.querySelector(".nox-ai-support-actions")){const actions=document.createElement("div");actions.className="nox-ai-support-actions";const speak=document.createElement("button");speak.type="button";speak.className="nox-ai-support-action";speak.textContent="🔊 "+t().voice;speak.addEventListener("click",()=>{if(!("speechSynthesis"in window))return;window.speechSynthesis.cancel();const utterance=new SpeechSynthesisUtterance(data.reply);utterance.lang=lang==="auto"?(document.documentElement.lang||"en"):lang;window.speechSynthesis.speak(utterance)});actions.append(speak);wrap.append(actions)}}
    catch(err){pending.textContent="⚠️ "+(err instanceof Error?err.message:t().error);pending.classList.add("error");history.pop()}finally{busy=false;send.disabled=false;input.disabled=false;input.focus();messages.scrollTop=messages.scrollHeight}});
  document.addEventListener("keydown",e=>{if(e.key==="Escape"&&panel.classList.contains("open"))toggle(false)});
})();

/* Glass surface refinement for the complete side rail */
const glassRefinementStyle = document.createElement("style");
glassRefinementStyle.textContent = `.nox-terminal-rail{isolation:isolate; -webkit-backdrop-filter:blur(30px) saturate(180%) !important; backdrop-filter:blur(30px) saturate(180%) !important; background:linear-gradient(145deg,rgba(27,48,76,.62),rgba(7,16,32,.54)) !important; border:1px solid rgba(186,230,253,.30) !important; box-shadow:0 20px 58px rgba(0,0,0,.38),inset 0 1px 0 rgba(255,255,255,.17),inset 0 0 24px rgba(125,211,252,.045) !important;}
.nox-terminal-rail.is-open{background:linear-gradient(145deg,rgba(25,48,78,.78),rgba(7,17,34,.74)) !important;}
.nox-terminal-rail .pro-panel{background:linear-gradient(145deg,rgba(20,39,64,.74),rgba(8,19,36,.70)) !important;border-color:rgba(186,230,253,.19) !important;backdrop-filter:blur(18px) saturate(150%);-webkit-backdrop-filter:blur(18px) saturate(150%);}
@supports not ((backdrop-filter:blur(2px)) or (-webkit-backdrop-filter:blur(2px))){.nox-terminal-rail{background:rgba(10,22,40,.96)!important}}`;
document.head.append(glassRefinementStyle);

/* Admin console polish: dark tactile controls and explicit press feedback. */
const noxAdminConsoleStyle = document.createElement("style");
noxAdminConsoleStyle.textContent = `
  .nox-terminal-rail .pro-btn,
  .nox-terminal-rail .nox-admin-overview button,
  .nox-terminal-rail #quick-execution-panel button:not(.btn-mint):not(.btn-coral) {
    color:#e6f2ff !important;
    background:linear-gradient(145deg,#101b2d,#070e1b) !important;
    border:1px solid rgba(125,170,210,.24) !important;
    box-shadow:inset 0 1px 0 rgba(255,255,255,.055),0 5px 14px rgba(0,0,0,.22) !important;
    transition:background .14s ease,border-color .14s ease,box-shadow .14s ease,transform .14s ease !important;
  }
  .nox-terminal-rail .pro-btn:hover,
  .nox-terminal-rail .nox-admin-overview button:hover,
  .nox-terminal-rail #quick-execution-panel button:not(.btn-mint):not(.btn-coral):hover {
    background:linear-gradient(145deg,#172943,#0b1729) !important;
    border-color:rgba(56,189,248,.58) !important;
  }
  .nox-terminal-rail .pro-btn:active,
  .nox-terminal-rail .nox-admin-overview button:active,
  .nox-terminal-rail #quick-execution-panel button:active,
  .nox-terminal-rail-handle:active {
    transform:translateY(1px) scale(.975) !important;
    background:linear-gradient(145deg,#063b39,#092b49) !important;
    border-color:#38bdf8 !important;
    box-shadow:0 0 0 2px rgba(56,189,248,.22),0 0 22px rgba(14,203,129,.28),inset 0 0 16px rgba(56,189,248,.12) !important;
    filter:brightness(1.22) !important;
  }
  .nox-terminal-rail .pro-btn:focus-visible,
  .nox-terminal-rail .nox-admin-overview button:focus-visible,
  .nox-terminal-rail-handle:focus-visible {
    outline:2px solid #38bdf8 !important; outline-offset:3px !important;
  }
  .nox-terminal-rail .pro-btn:disabled,
  .nox-terminal-rail .nox-admin-overview button:disabled { opacity:.55;cursor:wait; }
  .nox-admin-overview { display:grid; gap:9px; }
  .nox-admin-overview .pro-panel-header { margin:0; padding:0 0 8px; }
  .nox-admin-overview button { min-height:34px; border-radius:9px; padding:6px 10px; }
  .nox-terminal-rail #quick-execution-panel input,
  .nox-terminal-rail #quick-execution-panel select {
    background:#070e1b !important; color:#e6f2ff !important;
    border-color:rgba(125,170,210,.28) !important;
  }
  @media(prefers-reduced-motion:reduce){.nox-terminal-rail .pro-btn,.nox-terminal-rail-handle{transition:none!important}}
`;
document.head.append(noxAdminConsoleStyle);


/* Noxbot refined workspace visuals — preserves navbar, side rail, and all AI surfaces */
const workspaceRefreshStyle = document.createElement("style");
workspaceRefreshStyle.textContent = `
  /* Main market workspace only: top navigation, side rail and AI panels are intentionally excluded. */
  #market-terminal.pro-top-row { gap:clamp(12px,1.5vw,20px); align-items:stretch; }
  #market-terminal.pro-top-row > .pro-panel {
    border-radius:24px; padding:clamp(16px,2vw,25px);
    border:1px solid rgba(120,166,208,.22);
    background:linear-gradient(150deg,rgba(17,34,57,.98),rgba(7,16,30,.99));
    box-shadow:0 22px 58px rgba(0,0,0,.27),inset 0 1px 0 rgba(255,255,255,.035);
  }
  #market-terminal.pro-top-row > .pro-panel:first-child {
    background:radial-gradient(ellipse at 10% 0%,rgba(45,212,191,.10),transparent 42%),linear-gradient(150deg,#11233a,#071321 78%);
  }
  #market-terminal .pro-panel-header {
    gap:12px; padding-bottom:13px; margin-bottom:15px;
    border-bottom:1px solid rgba(148,163,184,.13);
  }
  #market-terminal .pro-panel-title {font-size:14px;font-weight:800;letter-spacing:-.025em;color:#eff8ff}
  #market-terminal canvas {
    border:1px solid rgba(125,180,220,.20)!important;
    border-radius:16px!important;
    box-shadow:0 12px 30px rgba(0,0,0,.20),inset 0 1px 0 rgba(255,255,255,.025);
  }
  #market-terminal .ohlc-bar {
    min-height:42px;align-items:center;padding:9px 13px;border-radius:12px;
    background:rgba(3,11,22,.72);border-color:rgba(125,169,210,.17);
  }
  #market-terminal .pro-stats-grid {gap:11px}
  #market-terminal .pro-mini-card {
    min-height:88px;align-items:flex-start;text-align:right;justify-content:center;
    padding:14px;border-radius:16px;
    border:1px solid rgba(125,169,210,.18);
    background:linear-gradient(145deg,rgba(21,42,68,.90),rgba(7,19,34,.96));
    box-shadow:inset 0 1px 0 rgba(255,255,255,.025);
    transition:transform .18s ease,border-color .18s ease,box-shadow .18s ease;
  }
  #market-terminal .pro-mini-card:hover {
    transform:translateY(-3px);border-color:rgba(56,189,248,.42);
    box-shadow:0 12px 28px rgba(0,0,0,.20);
  }
  #market-terminal .pro-mini-label {font-size:11px;line-height:1.7;color:#9bb0c9}
  #market-terminal .pro-mini-val {
    font-size:clamp(15px,1.55vw,19px);font-weight:850;
    font-variant-numeric:tabular-nums;color:#f1f8ff;
  }
  .collective-panel {
    position:relative;isolation:isolate;overflow:hidden;
    border-radius:24px!important;padding:clamp(18px,2.5vw,30px)!important;
    border:1px solid rgba(52,211,153,.24)!important;
    background:radial-gradient(ellipse at 100% 0%,rgba(16,185,129,.13),transparent 38%),
      radial-gradient(ellipse at 0% 100%,rgba(56,189,248,.08),transparent 40%),
      linear-gradient(145deg,#10243b,#081321 76%)!important;
    box-shadow:0 22px 58px rgba(0,0,0,.25),inset 0 1px 0 rgba(255,255,255,.035);
  }
  .collective-panel:before {
    content:"";position:absolute;z-index:-1;top:0;left:8%;right:8%;height:2px;
    background:linear-gradient(90deg,transparent,#34d399,#38bdf8,transparent);
  }
  .collective-panel-head {padding-bottom:14px;border-bottom:1px solid rgba(148,163,184,.14)}
  .collective-panel h2 {font-size:clamp(17px,2vw,21px)!important;font-weight:850!important;color:#f2fbff!important}
  .collective-status {padding:8px 13px;border:1px solid rgba(52,211,153,.22);background:rgba(16,185,129,.10);color:#86efac}
  .collective-stats {gap:12px}
  .collective-stat {
    min-width:0;min-height:94px;padding:16px!important;border-radius:16px!important;
    border:1px solid rgba(125,169,210,.17)!important;
    background:linear-gradient(145deg,rgba(20,41,66,.92),rgba(7,19,34,.94))!important;
  }
  .collective-stat small {font-size:11px;color:#9bb0c9}
  .collective-stat strong {font-size:clamp(13px,1.25vw,16px);line-height:1.8;color:#edf8ff;overflow-wrap:anywhere}
  .collective-wallet {
    padding:17px!important;border-radius:16px!important;
    border-color:rgba(56,189,248,.23)!important;
    background:linear-gradient(120deg,rgba(5,18,33,.96),rgba(8,26,42,.94))!important;
  }
  .collective-wallet-address {
    display:block;padding:12px 14px;border-radius:11px;
    border:1px solid rgba(125,169,210,.15);background:rgba(2,8,18,.72);
    color:#8bdcff!important;line-height:1.9;overflow-wrap:anywhere;
  }
  .collective-note {font-size:12px!important;line-height:2!important;color:#afc0d4!important}
  .collective-wallet-actions .pro-btn {
    min-height:43px;padding:9px 16px;border-radius:11px;
    background:rgba(56,189,248,.10);border-color:rgba(56,189,248,.24);color:#c4edff;
  }
  .collective-explorer {display:inline-flex;align-items:center;min-height:42px;padding:8px 13px;border-radius:11px;background:rgba(148,163,184,.07)}
  .collective-action {
    min-height:48px;padding:12px 18px!important;border-radius:13px!important;
    border:1px solid rgba(52,211,153,.28)!important;
    background:linear-gradient(110deg,rgba(16,185,129,.18),rgba(56,189,248,.12))!important;
    color:#c5f7e2!important;font-weight:850;
  }
  .pro-bottom-row > .pro-panel {
    border-radius:22px;background:linear-gradient(150deg,rgba(16,31,52,.98),rgba(7,15,28,.99));
    border:1px solid rgba(125,169,210,.18);box-shadow:0 20px 50px rgba(0,0,0,.22);
  }
  .pro-bottom-row > .pro-panel .pro-panel-header {
    padding-bottom:12px;border-bottom:1px solid rgba(148,163,184,.13)
  }
  .pro-bottom-row > .pro-panel .pro-log-table {
    border:1px solid rgba(125,169,210,.13);border-radius:13px;
    background:rgba(3,10,20,.38);scrollbar-width:thin;
  }
  .pro-bottom-row > .pro-panel .pro-log-row {min-height:44px;padding:10px 13px;border-bottom-color:rgba(125,169,210,.11)}
  .pro-bottom-row > .pro-panel .pro-log-row:nth-child(even){background:rgba(148,163,184,.025)}
  @media(max-width:1050px) {
    #market-terminal.pro-top-row {grid-template-columns:minmax(0,1fr)}
    .pro-bottom-row {grid-template-columns:minmax(0,1fr)}
  }
  @media(max-width:650px) {
    #market-terminal.pro-top-row {gap:11px}
    #market-terminal.pro-top-row > .pro-panel,.pro-bottom-row > .pro-panel {padding:13px;border-radius:17px}
    #market-terminal .pro-stats-grid {grid-template-columns:repeat(2,minmax(0,1fr));gap:7px}
    #market-terminal .pro-mini-card {min-height:76px;padding:10px}
    #market-terminal .pro-mini-val {font-size:14px}
    .collective-panel {padding:16px!important;border-radius:18px!important}
    .collective-stats {grid-template-columns:1fr;gap:8px}
    .collective-stat {min-height:75px;padding:13px!important}
    .collective-wallet-address {font-size:10px!important;word-break:break-all}
    .collective-wallet-actions {align-items:stretch;flex-direction:column}
    .collective-wallet-actions>* {width:100%;justify-content:center;text-align:center}
  }
  @media(prefers-reduced-motion:reduce) {
    #market-terminal .pro-mini-card {transition:none}
  }
`;
document.head.append(workspaceRefreshStyle);



/* Unified neon polish for every interactive site control. */
const noxNeonControlsStyle=document.createElement("style");
noxNeonControlsStyle.textContent=`
  button, .nox-home-global-menu-panel a, .nox-hero-link, .collective-explorer {
    transition:transform .18s ease,box-shadow .22s ease,filter .18s ease,border-color .18s ease,background .18s ease !important;
  }
  button, .nox-home-global-menu-panel a {
    box-shadow:0 0 10px rgba(56,189,248,.12),0 0 18px rgba(14,203,129,.08);
  }
  button:hover, .nox-home-global-menu-panel a:hover, .nox-hero-link:hover, .collective-explorer:hover {
    filter:brightness(1.16) saturate(1.18);
    transform:translateY(-2px);
    box-shadow:0 0 8px rgba(56,189,248,.42),0 0 20px rgba(56,189,248,.24),0 0 34px rgba(14,203,129,.18) !important;
    border-color:rgba(103,232,249,.72) !important;
  }
  button:active, .nox-home-global-menu-panel a:active, .nox-hero-link:active {
    transform:translateY(0) scale(.97);
    box-shadow:0 0 8px rgba(14,203,129,.48),0 0 22px rgba(56,189,248,.30) !important;
  }
  .nox-home-global-menu>button,.nox-terminal-rail-handle {
    box-shadow:0 0 12px rgba(56,189,248,.5),0 0 28px rgba(14,203,129,.25),inset 0 0 12px rgba(255,255,255,.10) !important;
    animation:noxNeonBreath 3.2s ease-in-out infinite;
  }
  .nox-public-tools{max-width: min(360px,calc(100vw - 92px));margin-top:8px}
  .nox-public-tool{box-shadow:0 0 16px rgba(56,189,248,.12),inset 0 1px 0 rgba(255,255,255,.06)}
  .nox-crypto-bubble{box-shadow:0 0 14px rgba(56,189,248,.10);transition:transform .2s ease,box-shadow .2s ease}
  .nox-crypto-bubble:hover{transform:translateY(-3px);box-shadow:0 0 18px rgba(56,189,248,.32)}
  @keyframes noxNeonBreath{0%,100%{filter:brightness(1);box-shadow:0 0 10px rgba(56,189,248,.34),0 0 20px rgba(14,203,129,.18)}50%{filter:brightness(1.18);box-shadow:0 0 16px rgba(56,189,248,.58),0 0 32px rgba(14,203,129,.32)}}
  @media(prefers-reduced-motion:reduce){button,.nox-home-global-menu-panel a,.nox-crypto-bubble{animation:none!important;transition:none!important}}
`;
document.head.append(noxNeonControlsStyle);


/* Keep the shared navigation launcher centered on the left edge on every viewport. */
(() => {
  const path=(window.location.pathname||"/").replace(/\/+$/,"")||"/";
  const isMainWorkspace=path==="/"||path==="/index.html";
  const legacyRail=document.querySelector(".nox-terminal-rail");
  if(legacyRail){
    if(!isMainWorkspace) legacyRail.remove();
    else {
      document.body.appendChild(legacyRail);
      Object.assign(legacyRail.style,{position:"fixed",left:"14px",right:"auto",top:"50%",bottom:"auto",transform:"translateY(-50%)",zIndex:"4500"});
    }
  }
  const launcher=document.querySelector(".nox-home-global-menu");
  if(launcher){
    Object.assign(launcher.style,{position:"fixed",left:"0",right:"auto",top:"50%",bottom:"auto",transform:"translateY(-50%)",display:"flex",visibility:"visible",opacity:"1",zIndex:"99999"});
    const trigger=launcher.querySelector(":scope > button");
    if(trigger) Object.assign(trigger.style,{display:"flex",visibility:"visible",opacity:"1"});
  }
})();

const noxThemeFinish=document.createElement("style");
noxThemeFinish.textContent=`body[data-theme="light"]{color-scheme:light;background:#fff!important;color:#111827!important}body[data-theme="light"] .pro-navbar,body[data-theme="light"] .pro-panel,body[data-theme="light"] .collective-panel,body[data-theme="light"] .pro-mini-card{background:#fff!important;color:#111827!important;border-color:#dbe3ec!important;box-shadow:0 8px 24px rgba(15,23,42,.06)!important}body[data-theme="light"] .ohlc-bar,body[data-theme="light"] input,body[data-theme="light"] select,body[data-theme="light"] .pro-btn{background:#f8fafc!important;color:#111827!important;border-color:#cbd5e1!important}body[data-theme="light"] .pro-panel-title,body[data-theme="light"] .pro-mini-val,body[data-theme="light"] .pro-brand{color:#111827!important}body[data-theme="light"] .noxbot-language-select{background:#fff!important;color:#111827!important;border-color:#cbd5e1!important}body[data-theme="light"] #nox-baseline-chart,body[data-theme="light"] #nox-candlestick-chart{background:#fff!important;border-color:#dbe3ec!important}body[data-theme="midnight"]{color-scheme:dark;--bg-main:#050811;--bg-card:#0a1020;--bg-card-inner:#101a2e;--text-primary:#f8fafc;--text-muted:#94a3b8}.pro-nav-actions{justify-content:flex-end!important}.noxbot-language-wrap{margin-inline-start:auto!important}`;
document.head.append(noxThemeFinish);
