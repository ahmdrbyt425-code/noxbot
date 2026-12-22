export const CUSTOMER_PAGE = `<!doctype html>
<html lang="en" dir="ltr">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<meta name="theme-color" content="#07101e">
<title>Noxbot | My Dashboard</title>
<style>
:root{color-scheme:dark;--bg:#07101e;--panel:#101d31;--line:#263b56;--muted:#9aadc5;--text:#f3f7ff;--accent:#28b5ee;--good:#20c997;--bad:#ff647c}
*{box-sizing:border-box}body{margin:0;min-height:100vh;background:radial-gradient(circle at 85% 0%,#12304a 0,transparent 36%),var(--bg);color:var(--text);font:15px/1.65 system-ui,-apple-system,"Segoe UI",sans-serif;padding:22px 14px}
main{width:min(1100px,100%);margin:auto}.top{display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap;margin-bottom:20px}.brand{font-weight:850;font-size:22px;letter-spacing:.3px}.muted{color:var(--muted)}.card{background:linear-gradient(145deg,rgba(22,39,62,.96),rgba(12,24,41,.97));border:1px solid var(--line);border-radius:18px;padding:20px;min-width:0;box-shadow:0 14px 38px rgba(0,0,0,.16);margin-bottom:14px}
h1{font-size:25px;margin:0 0 5px}h2{font-size:17px;margin:0 0 12px}.grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:12px}.stat{background:#091423;border:1px solid #1e3048;border-radius:12px;padding:14px;min-width:0}.stat span{display:block;color:var(--muted);font-size:12px}.stat b{display:block;font-size:20px;overflow-wrap:anywhere;margin-top:4px}
button{border:1px solid #2d6383;border-radius:11px;padding:12px 16px;background:var(--accent);color:#03111b;font:inherit;font-weight:800;cursor:pointer}button.secondary{background:#172a42;color:var(--text);border-color:var(--line)}button:disabled{opacity:.5;cursor:not-allowed}.actions{display:flex;gap:10px;flex-wrap:wrap;margin-top:14px}.status{padding:12px;border:1px solid var(--line);border-radius:11px;background:#091423;color:var(--muted);margin-top:12px;white-space:pre-wrap}.status.error{border-color:#7d3445;color:#ffb6c2}.status.success{border-color:#176b58;color:#9df2d5}
.bot-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px}.bot{background:#091423;border:1px solid #1e3048;border-radius:12px;padding:13px}.bot strong{display:block}.bot small{color:var(--muted)}.row{display:flex;justify-content:space-between;gap:10px;padding:10px 2px;border-bottom:1px solid #203149;overflow-wrap:anywhere}.row:last-child{border-bottom:0}.empty{padding:16px;border:1px dashed var(--line);border-radius:12px;color:var(--muted);text-align:center}.hidden{display:none!important}.warning{border-color:#77552b;background:#211a12;color:#ffdfbd}.badge{font-size:11px;border:1px solid #27664f;border-radius:99px;padding:3px 8px;color:#9df2d5}
@media(max-width:700px){body{padding:13px 9px}.grid{grid-template-columns:repeat(2,minmax(0,1fr))}.bot-grid{grid-template-columns:1fr}.card{padding:15px}}
</style>
</head>
<body>
<main>
<header class="top"><div class="brand">⚡ NOXBOT <span class="muted">/ MY DASHBOARD</span></div><a href="/" style="color:#9ddfff;text-decoration:none">Trading terminal ↗</a></header>
<section class="card" id="loginPanel">
<h1>Your personal Noxbot account</h1>
<p class="muted">Create a private dashboard with Google. No deposit or wallet connection is required to explore market analysis and paper trading.</p>
<div class="actions"><button id="googleLogin" type="button">Continue with Google</button></div>
<div class="status warning" id="oauthNotice">Google sign-in is enabled. For reliable public production use, configure your own Google OAuth Client ID and Client Secret in Neon Auth; Neon shared credentials are for development and pre-production only.</div>
<div class="status" id="loginStatus" role="status" aria-live="polite">You are signed out.</div>
</section>
<section class="hidden" id="dashboard">
<div class="card">
<div class="top"><div><h1>My trading dashboard</h1><div class="muted" id="profile">Signed in</div></div><div class="actions"><span class="badge">PRIVATE ACCOUNT</span><button class="secondary" id="refresh" type="button">Refresh</button><button class="secondary" id="logout" type="button">Sign out</button></div></div>
<div class="grid">
<div class="stat"><span>Virtual starting balance</span><b id="starting">$0.00</b></div>
<div class="stat"><span>Available paper cash</span><b id="cash">$0.00</b></div>
<div class="stat"><span>Realized paper P/L</span><b id="pnl">$0.00</b></div>
<div class="stat"><span>Open positions</span><b id="openCount">0</b></div>
<div class="stat"><span>Closed trades</span><b id="closedCount">0</b></div>
<div class="stat"><span>Account type</span><b style="font-size:16px">Paper only</b></div>
</div>
<div class="status warning">This account uses simulated funds only. Google sign-in does not create a wallet, accept deposits, authorize withdrawals, or enable real-money trading.</div>
</div>
<div class="card"><h2>Five strategy bots</h2><div class="muted" style="margin-bottom:12px">The five bots analyze the same Solana market in parallel. Their paper accounts and results remain isolated to your account.</div><div class="bot-grid" id="bots"></div></div>
<div class="card"><h2>Open positions</h2><div id="openPositions" class="empty">No open paper positions.</div></div>
<div class="card"><h2>Trade history</h2><div id="history" class="empty">No closed paper trades yet.</div></div>
<div class="card"><h2>Recent risk events</h2><div id="events" class="empty">No recent events.</div></div>
</section>
</main>
<script type="module">
import { createAuthClient } from "https://esm.sh/@neon/auth";
const GOOGLE_OAUTH_PRODUCTION_READY = true;
const AUTH_URL = "https://ep-curly-shape-bghamplj.neonauth.c-9.eu-central-1.aws.neon.tech/noxbot/auth";
const auth = createAuthClient(AUTH_URL);
const $ = id => document.getElementById(id);
let bearer = "";
const money = value => "$" + Number(value || 0).toLocaleString(undefined,{minimumFractionDigits:2,maximumFractionDigits:2});
const showStatus = (message, type="") => { $("loginStatus").textContent=message; $("loginStatus").className="status "+type; };
$("googleLogin").disabled = !GOOGLE_OAUTH_PRODUCTION_READY;
if (!GOOGLE_OAUTH_PRODUCTION_READY) showStatus("Google sign-in is available. If Google rejects this production sign-in, Noxbot must be configured with its own Google OAuth Client ID and Client Secret in Neon Auth.");
async function getBearer(){
  const result = await auth.token();
  if(result.error || !result.data?.token) throw new Error(result.error?.message || "Could not obtain a secure account token.");
  bearer = result.data.token;
  return bearer;
}
async function api(path, options={}){
  const token = bearer || await getBearer();
  const response = await fetch(path,{...options,headers:{...(options.headers||{}),Authorization:"Bearer "+token,"Content-Type":"application/json"},cache:"no-store"});
  const data = await response.json().catch(()=>({}));
  if(!response.ok) throw new Error(data.error || "Account request failed ("+response.status+").");
  return data;
}
function renderList(target, items, render, empty){
  const root=$(target);root.replaceChildren();
  if(!items?.length){root.className="empty";root.textContent=empty;return;}
  root.className="";
  for(const item of items){const row=document.createElement("div");row.className="row";row.textContent=render(item);root.append(row);}
}
async function loadDashboard(){
  showStatus("Loading your private account…");
  const data=await api("/api/bots/me");
  const accounts=data.accounts||[];
  $("starting").textContent=money(accounts.reduce((s,a)=>s+Number(a.startingBalanceUsdc||0),0));
  $("cash").textContent=money(accounts.reduce((s,a)=>s+Number(a.cashBalanceUsdc||0),0));
  $("pnl").textContent=money(accounts.reduce((s,a)=>s+Number(a.realizedPnlUsdc||0),0));
  $("openCount").textContent=String(data.openPositions?.length||0);
  $("closedCount").textContent=String(data.recentTrades?.length||0);
  $("profile").textContent="Private Google account · "+(data.accountType||"Paper trading");
  const botNames={volatility:"Volatility Hunter",momentum:"Momentum",scalper:"Scalper",breakout:"Breakout",meme:"Meme Scanner"};
  const bots=$("bots");bots.replaceChildren();
  for(const account of accounts){const card=document.createElement("div");card.className="bot";const name=document.createElement("strong");name.textContent=botNames[account.botId]||account.botId;const details=document.createElement("small");details.textContent="Cash "+money(account.cashBalanceUsdc)+" · P/L "+money(account.realizedPnlUsdc);card.append(name,details);bots.append(card);}
  renderList("openPositions",data.openPositions,(p)=>p.token_name+" · "+p.bot_id+" · invested "+money(p.invested_usdc),"No open paper positions.");
  renderList("history",data.recentTrades,(p)=>p.token_name+" · "+p.bot_id+" · P/L "+money(p.realized_pnl_usdc)+" · "+(p.close_reason||"closed"),"No closed paper trades yet.");
  renderList("events",data.riskEvents,(e)=>e.event_type+" · "+e.bot_id+" · "+new Date(e.created_at).toLocaleString(),"No recent risk events.");
  $("loginPanel").classList.add("hidden");$("dashboard").classList.remove("hidden");
  showStatus("Your private dashboard is up to date.","success");
}
async function restoreSession(){
  try{
    const result=await auth.getSession();
    if(result.error) throw result.error;
    if(result.data?.user){await getBearer();await loadDashboard();}
  }catch(error){showStatus(error.message||"Sign in to load your dashboard.","error");}
}
$("googleLogin").addEventListener("click",async()=>{
  $("googleLogin").disabled=true;showStatus("Connecting securely to Google…");
  try{
    const result=await auth.signIn.social({provider:"google",callbackURL:location.origin+"/account"});
    if(result.error) throw result.error;
  }catch(error){showStatus(error.message||"Google sign-in is not configured yet.","error");}
  finally{$("googleLogin").disabled=false;}
});
$("refresh").addEventListener("click",async()=>{try{await loadDashboard();}catch(error){showStatus(error.message,"error");}});
$("logout").addEventListener("click",async()=>{await auth.signOut();bearer="";$("dashboard").classList.add("hidden");$("loginPanel").classList.remove("hidden");showStatus("You have signed out.");});
restoreSession();
</script>
</body>
</html>`;
