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
.bot-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px}.bot{background:#091423;border:1px solid #1e3048;border-radius:12px;padding:13px}.bot strong{display:block}.bot small{color:var(--muted)}.row{display:flex;justify-content:space-between;gap:10px;padding:10px 2px;border-bottom:1px solid #203149;overflow-wrap:anywhere}.row:last-child{border-bottom:0}.empty{padding:16px;border:1px dashed var(--line);border-radius:12px;color:var(--muted);text-align:center}.hidden{display:none!important}.warning{border-color:#77552b;background:#211a12;color:#ffdfbd}.language-control{display:flex;align-items:center;gap:8px}.social-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px}.social-list{display:grid;gap:8px}.social-item{display:flex;align-items:center;justify-content:space-between;gap:8px;padding:10px;background:#091423;border:1px solid #1e3048;border-radius:10px}.social-item button{padding:7px 10px;font-size:13px}.social-input{width:100%;padding:11px;border:1px solid var(--line);border-radius:10px;background:#091423;color:var(--text);font:inherit;margin:5px 0 10px}.chat-log{height:230px;overflow:auto;display:flex;flex-direction:column;gap:8px;padding:10px;background:#091423;border:1px solid var(--line);border-radius:12px}.chat-bubble{max-width:85%;padding:9px 12px;border-radius:12px;background:#172a42;overflow-wrap:anywhere}.chat-bubble.mine{align-self:flex-end;background:#12425a}.social-actions{display:flex;gap:7px;flex-wrap:wrap}@media(max-width:700px){.social-grid{grid-template-columns:1fr}.grid{grid-template-columns:repeat(2,minmax(0,1fr))}}.language-select{background:#10243a;color:#f3f7ff;border:1px solid #2d6383;border-radius:10px;padding:9px 12px;font:inherit;max-width:180px}.badge{font-size:11px;border:1px solid #27664f;border-radius:99px;padding:3px 8px;color:#9df2d5}
@media(max-width:700px){body{padding:13px 9px}.grid{grid-template-columns:repeat(2,minmax(0,1fr))}.bot-grid{grid-template-columns:1fr}.card{padding:15px}}

/* Noxbot call center */
.call-center-card{position:relative;overflow:hidden;border-color:#285579;background:linear-gradient(145deg,rgba(17,43,68,.98),rgba(8,20,35,.99))}
.call-center-card:before{content:"";position:absolute;inset:0 auto 0 0;width:3px;background:linear-gradient(180deg,#35b9ee,#20c997)}
.call-center-card h2{display:flex;align-items:center;gap:9px}
.call-center-card .call-description{color:var(--muted);margin:6px 0 14px}
.call-center-card .call-actions{display:flex;gap:10px;flex-wrap:wrap}
.call-center-card .call-status{margin-top:12px}
.call-center-card .call-lock{display:inline-flex;align-items:center;gap:6px;color:#f4cf8a;font-size:12px;border:1px solid #6c5835;border-radius:99px;padding:4px 9px}

/* Account feature pop-out */
.top-feature-nav{display:flex;align-items:center;gap:8px;flex-wrap:wrap;margin-inline-start:auto;margin-inline-end:12px}
.top-feature-nav button{padding:9px 12px;border-radius:11px;font-size:12px;white-space:nowrap}
.account-feature-backdrop{position:fixed;inset:0;z-index:1000;display:grid;place-items:center;padding:18px;background:rgba(2,8,16,.82);backdrop-filter:blur(9px)}
.account-feature-dialog{width:min(1040px,100%);max-height:min(90vh,900px);display:flex;flex-direction:column;overflow:hidden;border:1px solid #2c6387;border-radius:20px;background:linear-gradient(155deg,#0d2034,#071321);box-shadow:0 28px 90px rgba(0,0,0,.55)}
.account-feature-header{display:flex;align-items:center;justify-content:space-between;gap:14px;padding:16px 20px;border-bottom:1px solid #243d56}
.account-feature-header h2{margin:4px 0 0;font-size:20px}
.account-feature-close{min-width:40px;padding:8px 12px}
.account-feature-tabs{display:flex;gap:8px;padding:12px 18px;border-bottom:1px solid #243d56}
.account-feature-tabs button{padding:10px 14px;border:1px solid #29445e;border-radius:11px;background:#0c1b2c;color:#b9cde0}
.account-feature-tabs button.active{background:linear-gradient(110deg,#164a69,#12334e);border-color:#35b9ee;color:#fff}
.account-feature-content{overflow:auto;padding:16px;overscroll-behavior:contain}
#modalMessagesSlot>#socialNetwork,#modalCallsSlot>#privateCallsPanel{margin:0}
#modalCallsSlot .call-center-card{width:100%}
@media(max-width:850px){.top-feature-nav{order:3;width:100%;margin:8px 0 0}.top-feature-nav button{flex:1}.account-feature-backdrop{padding:8px}.account-feature-dialog{max-height:94dvh;border-radius:15px}.account-feature-content{padding:10px}.account-feature-tabs{padding:9px;display:grid;grid-template-columns:1fr 1fr}.account-feature-tabs button{padding:10px 7px;font-size:12px}}

/* Customer workspace */
.language-control{gap:0}
.language-orb{width:46px;height:46px;min-width:46px;padding:0;border-radius:50%;display:grid;place-items:center;background:linear-gradient(145deg,#153b59,#0b1c30);border:1px solid #35b9ee;color:#eafaff;font-size:21px;box-shadow:0 0 0 4px rgba(40,181,238,.09),0 8px 22px rgba(0,0,0,.22)}
.language-orb:hover{transform:translateY(-1px);box-shadow:0 0 0 5px rgba(40,181,238,.14),0 10px 24px rgba(0,0,0,.28)}
.language-select-hidden{position:absolute!important;width:1px!important;height:1px!important;opacity:0!important;pointer-events:none!important;overflow:hidden!important}
main.account-ready{width:min(1480px,100%);display:grid;grid-template-columns:248px minmax(0,1fr);gap:18px;align-items:start}
main.account-ready>.top{grid-column:1/-1;margin-bottom:0;padding:4px 2px 12px;border-bottom:1px solid rgba(71,111,150,.25)}
main.account-ready>#dashboard{grid-column:2;min-width:0}
.customer-sidebar{display:none}
main.account-ready>.customer-sidebar{display:flex;grid-column:1;grid-row:2;position:sticky;top:14px;min-height:calc(100vh - 110px);flex-direction:column;gap:8px;padding:17px 13px;background:linear-gradient(165deg,rgba(17,38,61,.98),rgba(8,19,33,.98));border:1px solid #29425e;border-radius:20px;box-shadow:0 18px 48px rgba(0,0,0,.22)}
.sidebar-heading{padding:5px 10px;color:#7895b4;font-size:10px;font-weight:900;letter-spacing:1.5px}
.sidebar-link{display:flex;align-items:center;gap:12px;width:100%;padding:12px 13px;text-align:start;border:1px solid transparent;border-radius:12px;background:transparent;color:#c8d8ea;font-size:13px;font-weight:700}
.sidebar-link span{width:25px;height:25px;display:grid;place-items:center;border-radius:8px;background:#102b45;color:#59cafa;font-size:17px}
.sidebar-link:hover,.sidebar-link.active{background:linear-gradient(100deg,rgba(35,153,207,.2),rgba(24,54,83,.45));border-color:#285579;color:#fff}
.sidebar-divider{height:1px;background:#263c55;margin:8px 4px}
.referral-card{padding:14px 12px;border:1px solid #284661;border-radius:14px;background:linear-gradient(145deg,#102d47,#0a1b2d)}
.referral-icon{width:34px;height:34px;display:grid;place-items:center;border-radius:11px;background:#164b68;color:#7ce0ff;font-size:20px;margin-bottom:9px}
.referral-card strong{font-size:14px}.referral-card p{font-size:12px;line-height:1.5;color:#9db2c9;margin:5px 0 12px}
.referral-button{width:100%;padding:10px 8px;border-radius:10px;font-size:12px}
.referral-card small{display:block;margin-top:8px;color:#8fa8c1;font-size:10px;overflow-wrap:anywhere}
.sidebar-foot{margin-top:auto;padding:12px 8px 2px;color:#59728e;font-size:9px;letter-spacing:1.2px;text-align:center}
#dashboard>.card{scroll-margin-top:18px}
html[dir=rtl] .sidebar-link{text-align:right}
@media(max-width:850px){
 main.account-ready{grid-template-columns:1fr;gap:10px}
 main.account-ready>.top{grid-column:1}
 main.account-ready>.customer-sidebar{grid-column:1;grid-row:2;position:sticky;top:0;z-index:20;min-height:0;display:flex;flex-direction:row;align-items:center;gap:5px;padding:8px;border-radius:14px;overflow-x:auto}
 .sidebar-heading,.sidebar-divider,.sidebar-foot{display:none}
 .referral-card{display:block;min-width:200px;flex:0 0 200px;padding:8px 10px}.referral-icon,.referral-card p{display:none}.referral-card strong{font-size:12px}.referral-button{padding:6px 8px}.referral-card small{margin-top:4px}
 .sidebar-link{width:auto;min-width:max-content;justify-content:center;padding:9px 12px;font-size:11px}
 .sidebar-link span{width:22px;height:22px}
 main.account-ready>#dashboard{grid-column:1;grid-row:3}
}
@media(max-width:480px){main.account-ready>.top{align-items:flex-start}.brand{font-size:18px}.language-orb{width:42px;height:42px;min-width:42px}}

</style>
</head>
<body>
<main>
<header class="top"><div class="brand">⚡ NOXBOT <span class="muted">/ حسابي</span></div><nav class="top-feature-nav" aria-label="Account features"><button id="topMessagesButton" class="secondary hidden" type="button">✉ Messages & friends</button><button id="topCallsButton" class="secondary hidden" type="button">◉ Private calls</button></nav><div class="language-control"><button id="accountLanguageButton" class="language-orb" type="button" aria-label="Change language" title="Change language">🌐</button><select id="accountLanguage" class="language-select language-select-hidden" aria-label="Language"><option value="ar">🇪🇬 العربية</option><option value="en">🇺🇸 English</option><option value="fr">🇫🇷 Français</option><option value="es">🇪🇸 Español</option><option value="de">🇩🇪 Deutsch</option><option value="pt">🇧🇷 Português</option><option value="tr">🇹🇷 Türkçe</option><option value="ru">🇷🇺 Русский</option><option value="zh">🇨🇳 简体中文</option><option value="ja">🇯🇵 日本語</option><option value="ko">🇰🇷 한국어</option><option value="hi">🇮🇳 हिन्दी</option><option value="id">🇮🇩 Bahasa Indonesia</option></select><a href="/" style="display:inline-flex;align-items:center;min-height:40px;padding:8px 12px;border:1px solid #285579;border-radius:10px;background:#10243a;color:#9ddfff;text-decoration:none;font-weight:800">⌂ القائمة الرئيسية</a><a href="/collective" style="display:inline-flex;align-items:center;min-height:40px;padding:8px 12px;border:1px solid #285579;border-radius:10px;background:#10243a;color:#9ddfff;text-decoration:none;font-weight:800">🔗 ربط المحفظة</a><a href="/owner" style="display:inline-flex;align-items:center;min-height:40px;padding:8px 12px;border:1px solid #285579;border-radius:10px;background:#10243a;color:#9ddfff;text-decoration:none;font-weight:800">🛡️ صفحة المالك</a></div></header>

<aside id="customerSidebar" class="customer-sidebar" aria-label="Customer navigation">
  <div class="sidebar-heading">MY SPACE</div>
  <button class="sidebar-link active" type="button" data-account-target="dashboard"><span>⌂</span><b>Overview</b></button>
  <button class="sidebar-link" type="button" data-account-target="socialNetwork"><span>✉</span><b>Messages & friends</b></button>
  <button class="sidebar-link" type="button" id="sidebarVideoCall"><span>◉</span><b>Video calls</b></button>
  <button class="sidebar-link" type="button" data-account-target="accountSettings"><span>⚙</span><b>Account settings</b></button>
  <div class="sidebar-divider"></div>
  <div class="sidebar-heading">INVITE</div>
  <div class="referral-card">
    <div class="referral-icon">↗</div>
    <strong>Invite friends</strong>
    <p>Share your personal Noxbot link.</p>
    <button id="copyReferralLink" type="button" class="referral-button">Copy referral link</button>
    <small id="referralStatus" aria-live="polite">Your personal referral link is loading…</small><small id="referralCount" aria-live="polite">Registered referrals: 0</small>
  </div>
  <div class="sidebar-foot">NOXBOT · CUSTOMER SPACE</div>
</aside>
<section class="card" id="loginPanel">
<h1>التسجيل وتسجيل الدخول</h1>
<p class="muted">أنشئ حساب Noxbot أو سجّل الدخول للوصول إلى ملفك الشخصي ولوحة حسابك وإعداداتك الخاصة.</p>
<div class="grid" style="grid-template-columns:repeat(2,minmax(0,1fr));gap:10px">
<label>البريد الإلكتروني<input id="accountEmail" type="email" autocomplete="email" required placeholder="you@gmail.com" style="display:block;width:100%;margin-top:6px;padding:12px;border-radius:10px;border:1px solid #2d6383;background:#091423;color:#f3f7ff;font:inherit"></label>
<label id="nameField" class="hidden">Your name<input id="accountName" type="text" autocomplete="name" placeholder="Your name" style="display:block;width:100%;margin-top:6px;padding:12px;border-radius:10px;border:1px solid #2d6383;background:#091423;color:#f3f7ff;font:inherit"></label>
<label>كلمة المرور<input id="accountPassword" type="password" autocomplete="current-password" required minlength="12" placeholder="At least 12 characters" style="display:block;width:100%;margin-top:6px;padding:12px;border-radius:10px;border:1px solid #2d6383;background:#091423;color:#f3f7ff;font:inherit"></label>
</div>
<p class="muted" id="passwordRules">Use at least 12 characters with uppercase, lowercase, a number, and a symbol. No email verification code is needed.</p>
<div id="emailOtpPanel" class="hidden" style="display:none!important;margin-top:12px">
<label>Email verification code<input id="emailOtp" inputmode="numeric" autocomplete="one-time-code" maxlength="8" placeholder="Enter code from your email" style="display:block;width:100%;margin-top:6px;padding:12px;border-radius:10px;border:1px solid #2d6383;background:#091423;color:#f3f7ff;font:inherit"></label>
<div class="actions"><button id="verifyEmailOtp" class="secondary" type="button">Verify email</button><button id="resendEmailOtp" class="secondary" type="button">Resend verification code</button></div>
</div>
<div class="actions">
<button id="emailLogin" type="button">تسجيل الدخول</button>
<button id="emailRegister" class="secondary" type="button">التسجيل</button>

</div>
<div class="status" id="loginStatus" role="status" aria-live="polite">Create an account or sign in to open your private profile.</div>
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
<div class="status warning">This account uses simulated funds only. Email sign-in does not create a wallet, accept deposits, authorize withdrawals, or enable real-money trading.</div>
</div>
<div class="card" id="accountSettings">
  <h2>Account settings & security</h2>
  <p class="muted">Manage your public username, display name, profile description, and sign-in password. Changes apply only to your own account.</p>
  <label for="accountUsername" class="muted">Username (3–24 letters, numbers, or underscores)</label><input id="accountUsername" class="social-input" maxlength="24" autocomplete="username" placeholder="your_username">
  <label for="accountDisplayName" class="muted">Display name</label><input id="accountDisplayName" class="social-input" maxlength="60" autocomplete="nickname" placeholder="Your display name">
  <label for="accountBio" class="muted">Short bio</label><input id="accountBio" class="social-input" maxlength="280" placeholder="A little about you">
  <div class="actions"><button id="saveAccountProfile" type="button">Save account profile</button></div><div id="accountProfileStatus" class="status" role="status" aria-live="polite">Your account settings load after sign-in.</div>
  <div style="height:1px;background:#263c55;margin:18px 0"></div><h2>Change password</h2>
  <label for="currentAccountPassword" class="muted">Current password</label><input id="currentAccountPassword" class="social-input" type="password" autocomplete="current-password">
  <label for="newAccountPassword" class="muted">New password</label><input id="newAccountPassword" class="social-input" type="password" autocomplete="new-password" minlength="12" placeholder="At least 12 characters">
  <label for="confirmAccountPassword" class="muted">Confirm new password</label><input id="confirmAccountPassword" class="social-input" type="password" autocomplete="new-password" minlength="12">
  <div class="actions"><button id="changeAccountPassword" type="button">Update password</button></div><div id="accountPasswordStatus" class="status" role="status" aria-live="polite">Use 12+ characters with uppercase, lowercase, a number, and a symbol.</div>
</div>
<div class="card" id="walletLinkCard">
  <h2>Email & Solana wallet</h2>
  <p class="muted">Connect a wallet to this Noxbot email profile. Both the email session and a wallet signature are required. Linking does not move funds or enable live trading.</p>
  <div id="walletLinkStatus" class="status" role="status" aria-live="polite">Checking linked wallet…</div>
  <div class="actions">
    <button id="linkPhantom" type="button">Connect Phantom</button>
    <button id="linkSolflare" class="secondary" type="button">Connect Solflare</button>
    <button id="linkBackpack" class="secondary" type="button">Connect Backpack</button>
  </div>
</div>
<div class="card"><h2>Five strategy bots</h2><div class="muted" style="margin-bottom:12px">The five bots analyze the same Solana market in parallel. Their paper accounts and results remain isolated to your account.</div><div class="bot-grid" id="bots"></div></div>
<div class="card" id="paperManualTrading">
  <h2>التداول التجريبي اليدوي</h2>
  <p class="muted">أوامر شراء وبيع افتراضية مرتبطة برصيد حسابك فقط. يتم التحقق من السعر والسيولة وحدود المخاطر قبل التنفيذ؛ لا تُرسل معاملات إلى Solana.</p>
  <label for="paperBotId">البوت الذي سينفذ الصفقة</label>
  <select id="paperBotId" class="social-input"></select>
  <label for="paperTokenAddress">عنوان العملة على Solana</label>
  <input id="paperTokenAddress" class="social-input" maxlength="44" spellcheck="false" placeholder="عنوان العملة (Mint address)">
  <label for="paperAmountUsdc">قيمة الشراء الافتراضي (USDC)</label>
  <input id="paperAmountUsdc" class="social-input" type="number" min="10" max="2000" step="10" value="100">
  <div class="actions"><button id="paperBuyButton" type="button">شراء افتراضي</button></div>
  <div id="paperTradeStatus" class="status" role="status" aria-live="polite">جاهز للتداول التجريبي بعد تحميل حسابك.</div>
</div>
<div class="card"><h2>Open positions</h2><div id="openPositions" class="empty">No open paper positions.</div></div>
<div class="card"><h2>Trade history</h2><div id="history" class="empty">No closed paper trades yet.</div></div>
<div class="card"><h2>Recent risk events</h2><div id="events" class="empty">No recent events.</div></div>
<div class="card" id="deleteAccountCard" style="border:1px solid #7f343c">
  <h2>Delete account</h2>
  <p class="muted">Permanently remove your Noxbot sign-in, social profile, messages, and simulated trading data. If a Solana wallet is linked, its link to this email account will be removed. Your on-chain assets and wallet-based deposits, withdrawals, and financial ledger records will not be deleted or transferred.</p>
  <div class="actions"><button id="showDeleteAccount" class="secondary" type="button" style="border-color:#b94b55;color:#ff9ca5">Delete my account</button></div>
  <div id="deleteAccountForm" class="hidden" style="margin-top:14px">
    <label>Email address<input id="deleteAccountEmail" type="email" autocomplete="username" required style="display:block;width:100%;margin-top:6px;padding:12px;border-radius:10px;border:1px solid #7f343c;background:#091423;color:#f3f7ff;font:inherit"></label>
    <label style="display:block;margin-top:10px">Current password<input id="deleteAccountPassword" type="password" autocomplete="current-password" required style="display:block;width:100%;margin-top:6px;padding:12px;border-radius:10px;border:1px solid #7f343c;background:#091423;color:#f3f7ff;font:inherit"></label>
    <label style="display:block;margin-top:10px">Type DELETE to confirm<input id="deleteAccountConfirmText" type="text" autocomplete="off" required style="display:block;width:100%;margin-top:6px;padding:12px;border-radius:10px;border:1px solid #7f343c;background:#091423;color:#f3f7ff;font:inherit"></label>
    <div id="deleteAccountStatus" class="status" role="status" aria-live="polite" style="margin-top:10px">This action cannot be undone.</div>
    <div class="actions"><button id="cancelDeleteAccount" class="secondary" type="button">Cancel</button><button id="confirmDeleteAccount" type="button" style="background:#9b303b;border-color:#9b303b">Permanently delete account</button></div>
  </div>
</div>


</section>
</main>

<div id="accountFeatureModal" class="account-feature-backdrop hidden" role="dialog" aria-modal="true" aria-labelledby="accountFeatureTitle">
 <section class="account-feature-dialog">
  <header class="account-feature-header"><div><div class="muted">NOXBOT · ACCOUNT</div><h2 id="accountFeatureTitle">Messages & friends</h2></div><button id="closeAccountFeatureModal" class="secondary account-feature-close" type="button" aria-label="Close">✕</button></header>
  <nav class="account-feature-tabs" aria-label="Account sections"><button id="modalMessagesTab" class="active" type="button">✉ Messages & friends</button><button id="modalCallsTab" type="button">◉ Private calls</button></nav>
  <div class="account-feature-content"><div id="modalMessagesSlot"><div class="card" id="socialNetwork">
<h2>Community & private messages</h2>
<div class="muted">Find Noxbot members, manage friend requests, and message accepted friends. Any signed-in Noxbot account can use this area.</div>
<div class="social-grid" style="margin-top:14px">
  <div>
    <h2>My social profile</h2>
    <label for="socialDisplayName" class="muted">Display name</label>
    <input id="socialDisplayName" class="social-input" maxlength="60" placeholder="Your display name">
    <label for="socialBio" class="muted">Short bio</label>
    <input id="socialBio" class="social-input" maxlength="280" placeholder="A little about you">
    <div class="social-actions"><button id="socialSaveProfile" type="button">Save profile</button><span id="socialHandle" class="muted"></span></div>
    <h2 style="margin-top:18px">Find members</h2>
    <input id="socialSearch" class="social-input" maxlength="40" placeholder="Search by name or @username">
    <button id="socialSearchButton" class="secondary" type="button">Search</button>
    <div id="socialSearchResults" class="social-list" style="margin-top:10px"></div>
  </div>
  <div>
    <h2>Friend requests</h2>
    <div id="socialIncoming" class="social-list empty">No incoming requests.</div>
    <h2 style="margin-top:18px">Friends</h2>
    <div id="socialFriends" class="social-list empty">No friends yet.</div>
    <h2 style="margin-top:18px">Notifications</h2>
    <div id="socialNotifications" class="social-list empty">No notifications yet.</div>
    <button id="socialMarkNotificationsRead" class="secondary" type="button" style="margin-top:8px">Mark all read</button>
  </div>
</div>
<div style="margin-top:18px">
  <h2>Incoming private calls</h2><div id="socialIncomingCalls" class="social-list empty">No incoming calls.</div>
<h2 id="socialChatTitle">Private chat</h2>
  <div id="socialChatLog" class="chat-log"><div class="muted">Choose a friend to open a private conversation.</div></div>
  <div class="social-actions" style="margin-top:10px">
    <input id="socialMessageInput" class="social-input" style="flex:1;min-width:180px;margin:0" maxlength="2000" placeholder="Write a message…" disabled>
    <button id="socialSendMessage" type="button" disabled>Send</button>
    <button id="socialVideoCall" class="secondary" type="button" disabled>Video call</button><button id="socialAudioCall" class="secondary" type="button" disabled>Audio call</button>
    <button id="socialBlockUser" class="secondary" type="button" disabled>Block</button>
    <button id="socialReportUser" class="secondary" type="button" disabled>Report</button>
  </div>
  <div id="socialStatus" class="status" role="status" aria-live="polite">Social features are ready after sign-in.</div>
</div>
</div></div><div id="modalCallsSlot" class="hidden"><div class="card call-center-card" id="privateCallsPanel">
  <h2>🔒 Private calls</h2>
  <div class="call-lock">Members only · Sign-in required</div>
  <p class="call-description">Start a private audio or video call with an accepted Noxbot friend. Invitations are delivered privately, and only the invited account can join. Private call access is checked by the server.</p>
  <div class="call-actions">
    <button id="privateVideoCall" type="button">Start private video call</button>
    <button id="privateAudioCall" class="secondary" type="button">Start private audio call</button>
    <button id="privateCallsFriends" class="secondary" type="button">Find a friend</button>
  </div>
  <div id="privateCallsStatus" class="status call-status" role="status" aria-live="polite">Choose an accepted friend in Messages & friends to start a private call.</div>
  <div id="privateCallStage" class="hidden" style="margin-top:14px">
    <div class="actions"><button id="endPrivateCall" class="secondary" type="button">End private call</button></div>
    <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:10px;margin-top:10px">
      <div><div class="muted">You</div><video id="privateLocalVideo" autoplay muted playsinline style="width:100%;max-height:280px;background:#050b13;border-radius:12px"></video></div>
      <div><div class="muted">Friend</div><video id="privateRemoteVideo" autoplay playsinline style="width:100%;max-height:280px;background:#050b13;border-radius:12px"></video></div>
    </div>
  </div>
</div></div></div>
 </section>
</div>

<script type="module">
import { createAuthClient } from "https://esm.sh/@neon/auth@0.9.0";
const AUTH_URL = "https://ep-curly-shape-bghamplj.neonauth.c-9.eu-central-1.aws.neon.tech/noxbot/auth";
const auth = createAuthClient(AUTH_URL);
const $ = id => document.getElementById(id);
let bearer = "";
let authMode = "signin";
const money = value => "$" + Number(value || 0).toLocaleString(undefined,{minimumFractionDigits:2,maximumFractionDigits:2});
const showStatus = (message, type="") => { $("loginStatus").textContent=message; $("loginStatus").className="status "+type; };
function setMode(mode){
  authMode=mode;
  $("nameField").classList.toggle("hidden",mode!=="signup");
  $("emailLogin").classList.remove("hidden");
  $("emailRegister").classList.remove("hidden");
  $("accountPassword").setAttribute("autocomplete",mode==="signup"?"new-password":"current-password");
  $("emailLogin").textContent=mode==="signup"?"إتمام التسجيل":"تسجيل الدخول";
  $("emailRegister").textContent=mode==="signup"?"العودة إلى تسجيل الدخول":"التسجيل";
  if(mode!=="signup") $("emailOtpPanel").classList.add("hidden");
}
function validateStrongPassword(value){
  return value.length>=12 && /[a-z]/.test(value) && /[A-Z]/.test(value) && /[0-9]/.test(value) && /[^A-Za-z0-9]/.test(value);
}
async function getBearer(){
  const result = await auth.token();
  if(result.error) throw result.error;
  const token = result.data?.token;
  if(typeof token !== "string" || !token) throw new Error("Your session is not ready yet. Please sign in again.");
  bearer = token;
  return bearer;
}
function isEmailVerificationError(error){
  const details=[
    error?.message,error?.code,error?.statusText,error?.cause?.message,
    error?.data?.message,error?.data?.error,
    error?.response?.data?.message,error?.response?.data?.error,
    error?.body?.message,error?.body?.error,error
  ].filter(value=>value!==undefined&&value!==null).map(value=>String(value)).join(" ").toLowerCase();
  return details.includes("email verification required") ||
    details.includes("verification required") ||
    details.includes("email_not_verified") ||
    details.includes("email_not_verified") ||
    details.includes("email_verification") ||
    details.includes("email is not verified") ||
    details.includes("unverified email");
}
async function api(path, options={}){
  const token = bearer || await getBearer();
  const response = await fetch(path,{...options,headers:{...(options.headers||{}),Authorization:"Bearer "+token,"Content-Type":"application/json"},cache:"no-store"});
  const data = await response.json().catch(()=>({}));
  if(!response.ok) throw new Error(data.error || "Account request failed ("+response.status+").");
  return data;
}
function walletLinkIsArabic(){
  try{return document.documentElement.lang==="ar"||localStorage.getItem("noxbot-language")==="ar";}catch{return document.documentElement.lang==="ar";}
}
function walletLinkStatus(message,type=""){
  const node=$("walletLinkStatus");
  if(node){node.textContent=message;node.className="status "+type;}
}
async function loadWalletLink(){
  const data=await api("/api/account/wallet-link");
  const ar=walletLinkIsArabic();
  walletLinkStatus(data.linked ? (ar?"المحفظة المرتبطة: ":"Linked wallet: ")+data.wallet : (ar?"لا توجد محفظة Solana مرتبطة بهذا البريد بعد.":"No Solana wallet is linked to this email profile yet."),data.linked?"success":"");
  for(const id of ["linkPhantom","linkSolflare","linkBackpack"]) $(id).disabled=Boolean(data.linked);
}
function encodeBase58(bytes){
  const alphabet="123456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz";
  let value=0n;
  for(const byte of bytes)value=(value<<8n)+BigInt(byte);
  let encoded="";
  while(value>0n){encoded=alphabet[Number(value%58n)]+encoded;value/=58n;}
  for(const byte of bytes){if(byte!==0)break;encoded="1"+encoded;}
  return encoded||"1";
}
function walletProvider(name){
  if(name==="Phantom") return window.phantom?.solana || (window.solana?.isPhantom?window.solana:null);
  if(name==="Solflare") return window.solflare || (window.solana?.isSolflare?window.solana:null);
  if(name==="Backpack") return window.backpack?.solana || window.backpack || null;
  return null;
}
async function connectAndLinkWallet(name){
  const buttons=["linkPhantom","linkSolflare","linkBackpack"].map(id=>$(id));
  buttons.forEach(button=>button.disabled=true);
  walletLinkStatus(walletLinkIsArabic()?"جارٍ الاتصال بـ "+name+" وطلب توقيع دخول لمرة واحدة…":"Connecting to "+name+" and requesting a one-time login signature…");
  try{
    let provider=walletProvider(name);
    if(!provider && /Android|iPhone|iPad|iPod/i.test(navigator.userAgent)){
      const currentPage=encodeURIComponent(window.location.href);
      const ref=encodeURIComponent(window.location.origin);
      const browseUrls={
        Phantom:"https://phantom.com/ul/browse/"+currentPage+"?ref="+ref,
        Solflare:"https://solflare.com/ul/v1/browse/"+currentPage+"?ref="+ref,
        Backpack:"https://backpack.app/ul/v1/browse/"+currentPage+"?ref="+ref
      };
      walletLinkStatus(walletLinkIsArabic()
        ?"جارٍ فتح Noxbot داخل متصفح "+name+". أكمل الربط ووافق على طلب الاتصال هناك."
        :"Opening Noxbot inside "+name+". Complete the connection inside its wallet browser.");
      window.location.assign(browseUrls[name]);
      return;
    }
    if(!provider || typeof provider.connect!=="function" || typeof provider.signMessage!=="function"){
      const help=name==="Backpack"
        ? "Backpack was not detected. On mobile, open Noxbot from Backpack's built-in browser; on desktop, install and enable the Backpack browser extension."
        : name+" wallet was not found in this browser. Open this page in the wallet's built-in browser or install its extension.";
      throw new Error(help);
    }
    const connected=await provider.connect();
    const publicKey=connected?.publicKey || provider.publicKey;
    if(!publicKey) throw new Error("The wallet did not return a public address.");
    const wallet=publicKey.toString();
    const challengeResponse=await fetch("/api/auth/challenge",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({wallet}),cache:"no-store"});
    const challenge=await challengeResponse.json().catch(()=>({}));
    if(!challengeResponse.ok) throw new Error(challenge.error||"Could not create wallet login challenge.");
    const signed=await provider.signMessage(new TextEncoder().encode(challenge.message),"utf8");
    const signatureValue=signed?.signature ?? signed;
    const signatureBytes=signatureValue instanceof Uint8Array
      ? signatureValue
      : new Uint8Array(signatureValue);
    if(signatureBytes.length!==64) throw new Error("The wallet returned an invalid signature. Please reconnect and try again.");
    const signature=encodeBase58(signatureBytes);
    const verifyResponse=await fetch("/api/auth/verify",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({wallet,nonce:challenge.nonce,signature}),cache:"no-store"});
    const verified=await verifyResponse.json().catch(()=>({}));
    if(!verifyResponse.ok || !verified.token) throw new Error(verified.error||"Wallet signature could not be verified.");
    const linked=await api("/api/account/wallet-link",{method:"POST",headers:{"X-Wallet-Session":verified.token},body:"{}"});
    walletLinkStatus(walletLinkIsArabic()?"تم ربط المحفظة بهذا الملف الشخصي: "+linked.wallet:"Wallet successfully linked to this email profile: "+linked.wallet,"success");
    await loadWalletLink();
  }catch(error){
    walletLinkStatus((walletLinkIsArabic()?"تعذر ربط المحفظة: ":"Wallet linking failed: ")+(error.message||"Unknown error."), "error");
    buttons.forEach(button=>button.disabled=false);
  }
}
$("linkPhantom").addEventListener("click",()=>connectAndLinkWallet("Phantom"));
$("linkSolflare").addEventListener("click",()=>connectAndLinkWallet("Solflare"));
$("linkBackpack").addEventListener("click",()=>connectAndLinkWallet("Backpack"));
function renderList(target, items, render, empty){
  const root=$(target);root.replaceChildren();
  if(!items?.length){root.className="empty";root.textContent=empty;return;}
  root.className="";
  for(const item of items){const row=document.createElement("div");row.className="row";row.textContent=render(item);root.append(row);}
}
function renderPaperAccount(data){
  const accounts=data.accounts||[];
  $("starting").textContent=money(accounts.reduce((s,a)=>s+Number(a.startingBalanceUsdc||0),0));
  $("cash").textContent=money(accounts.reduce((s,a)=>s+Number(a.cashBalanceUsdc||0),0));
  $("pnl").textContent=money(accounts.reduce((s,a)=>s+Number(a.realizedPnlUsdc||0),0));
  $("openCount").textContent=String(data.openPositions?.length||0);
  $("closedCount").textContent=String(data.recentTrades?.length||0);
  $("profile").textContent="Private email account · "+(data.accountType||"Paper trading");
  const botNames={volatility:"Volatility Hunter",momentum:"Momentum",scalper:"Scalper",breakout:"Breakout",meme:"Meme Scanner"};
  const bots=$("bots");bots.replaceChildren();
  for(const account of accounts){const card=document.createElement("div");card.className="bot";const name=document.createElement("strong");name.textContent=botNames[account.botId]||account.botId;const details=document.createElement("small");details.textContent="Cash "+money(account.cashBalanceUsdc)+" · P/L "+money(account.realizedPnlUsdc);card.append(name,details);bots.append(card);}
  const enabled=(data.preferences?.enabledBots||accounts.map(a=>a.botId));
  const select=$("paperBotId"),previous=select.value;select.replaceChildren();
  for(const id of enabled){const option=document.createElement("option");option.value=id;option.textContent=botNames[id]||id;select.append(option);}
  if(enabled.includes(previous))select.value=previous;
  const root=$("openPositions");root.replaceChildren();
  if(!data.openPositions?.length){root.className="empty";root.textContent="No open paper positions.";}
  else{
    root.className="";
    for(const p of data.openPositions){
      const row=document.createElement("div");row.className="row";
      const info=document.createElement("div");const title=document.createElement("strong");title.textContent=p.token_name+" · "+p.bot_id;const detail=document.createElement("div");detail.className="muted";detail.textContent="Invested "+money(p.invested_usdc)+" · Entry "+Number(p.entry_price||0).toPrecision(7);info.append(title,detail);
      const sell=document.createElement("button");sell.type="button";sell.className="secondary";sell.textContent="إغلاق افتراضي";
      sell.addEventListener("click",async()=>{sell.disabled=true;setPaperTradeStatus("جارٍ جلب سعر السوق وإغلاق الصفقة افتراضيًا…");try{const result=await api("/api/bots/paper/sell",{method:"POST",body:JSON.stringify({positionId:p.position_id})});setPaperTradeStatus(result.message||"تم إغلاق الصفقة الافتراضية.","success");await refreshPaperAccount();}catch(error){setPaperTradeStatus(error.message||"تعذر إغلاق الصفقة.","error");sell.disabled=false;}});
      row.append(info,sell);root.append(row);
    }
  }
  renderList("history",data.recentTrades,(p)=>p.token_name+" · "+p.bot_id+" · P/L "+money(p.realized_pnl_usdc)+" · "+(p.close_reason||"closed"),"No closed paper trades yet.");
  renderList("events",data.riskEvents,(e)=>e.event_type+" · "+e.bot_id+" · "+new Date(e.created_at).toLocaleString(),"No recent events.");
}
function setPaperTradeStatus(message,type=""){const node=$("paperTradeStatus");if(node){node.textContent=message;node.className="status "+type;}}
async function refreshPaperAccount(){const data=await api("/api/bots/me");renderPaperAccount(data);return data;}
async function loadDashboard(){
  showStatus("Loading your private account…");
  const data=await api("/api/bots/me");
  try{localStorage.setItem("noxbot_customer_signed_in","1");}catch{}
  window.dispatchEvent(new Event("noxbot-auth-changed"));
  renderPaperAccount(data);
  $("loginPanel").classList.add("hidden");$("dashboard").classList.remove("hidden");$("customerSidebar").classList.remove("hidden");$("topMessagesButton").classList.remove("hidden");$("topCallsButton").classList.remove("hidden");document.querySelector("main").classList.add("account-ready");
  showStatus("Your private dashboard is up to date.","success");
  loadWalletLink().catch(error=>walletLinkStatus(error.message,"error"));
  loadSocial().catch(error=>socialStatus(error.message,"error"));
}
$("paperBuyButton").addEventListener("click",async()=>{
  const button=$("paperBuyButton"),tokenAddress=$("paperTokenAddress").value.trim(),botId=$("paperBotId").value,amountUsdc=Number($("paperAmountUsdc").value);
  if(!/^[1-9A-HJ-NP-Za-km-z]{32,44}$/.test(tokenAddress)){setPaperTradeStatus("أدخل عنوان عملة Solana صحيحًا.","error");return;}
  if(!botId){setPaperTradeStatus("لا يوجد بوت مفعّل في حسابك.","error");return;}
  if(!Number.isFinite(amountUsdc)||amountUsdc<10||amountUsdc>2000){setPaperTradeStatus("أدخل مبلغًا افتراضيًا بين 10 و2000 USDC.","error");return;}
  button.disabled=true;button.textContent="جارٍ تنفيذ الشراء…";setPaperTradeStatus("جارٍ التحقق من السعر والسيولة وحدود المخاطر…");
  try{const result=await api("/api/bots/paper/buy",{method:"POST",body:JSON.stringify({botId,tokenAddress,amountUsdc})});$("paperTokenAddress").value="";setPaperTradeStatus(result.message||"تم تنفيذ الشراء الافتراضي.","success");await refreshPaperAccount();}
  catch(error){setPaperTradeStatus(error.message||"تعذر تنفيذ الشراء الافتراضي.","error");}
  finally{button.disabled=false;button.textContent="شراء افتراضي";}
});
let paperRefreshBusy=false;
setInterval(async()=>{if(!bearer||$("dashboard").classList.contains("hidden")||paperRefreshBusy)return;paperRefreshBusy=true;try{await refreshPaperAccount();}catch{}finally{paperRefreshBusy=false;}},15000);


let socialPeer=null;
let socialRefreshTimer=null;
function socialStatus(message,type=""){const node=$("socialStatus");if(node){node.textContent=message;node.className="status "+type;}}
function socialItem(container,primary,secondary,buttons=[]){
 const row=document.createElement("div");row.className="social-item";
 const info=document.createElement("div");const strong=document.createElement("strong");strong.textContent=primary;const small=document.createElement("div");small.className="muted";small.textContent=secondary||"";info.append(strong,small);row.append(info);
 for(const item of buttons){const button=document.createElement("button");button.type="button";button.className=item.secondary?"secondary":"";button.textContent=item.label;button.addEventListener("click",item.onClick);row.append(button);}
 $(container).append(row);
}
async function loadSocial(){
 const data=await api("/api/social/me");
 $("socialDisplayName").value=data.profile.display_name||"";
 $("socialBio").value=data.profile.bio||"";
 if($("accountUsername"))$("accountUsername").value=data.profile.username||"";
 if($("accountDisplayName"))$("accountDisplayName").value=data.profile.display_name||"";
 if($("accountBio"))$("accountBio").value=data.profile.bio||"";
 $("socialHandle").textContent="@"+data.profile.username+" · "+(data.unreadNotifications||0)+" unread";
 const referral=await api("/api/social/referral");
 const referralUrl=new URL("/account",location.origin);referralUrl.searchParams.set("ref",referral.code);
  $("referralStatus").textContent=referralUrl.toString();
 $("referralCount").textContent="Registered referrals: "+referral.registered;
 const notificationData=await api("/api/social/notifications");
 const notificationRoot=$("socialNotifications");notificationRoot.replaceChildren();
 const notifications=notificationData.notifications||[];
 if(!notifications.length){notificationRoot.className="empty";notificationRoot.textContent="No notifications yet.";}
 else {notificationRoot.className="social-list";const notificationNames={friend_request:"New friend request",friend_accepted:"Friend request accepted",friend_rejected:"Friend request declined",message:"New private message",video_call:"Incoming private call",referral_registered:"A friend registered using your referral link"};for(const item of notifications){socialItem("socialNotifications",notificationNames[item.kind]||"Noxbot notification",new Date(item.created_at).toLocaleString()+(item.read_at?" · read":" · unread"));}}
 const incoming=$("socialIncoming");incoming.replaceChildren();incoming.className="social-list";
 if(!data.incomingRequests.length){incoming.className="empty";incoming.textContent="No incoming requests.";}
 for(const request of data.incomingRequests){socialItem("socialIncoming",request.display_name,"@"+request.username,[{label:"Accept",onClick:async()=>{await api("/api/social/friend-request/respond",{method:"POST",body:JSON.stringify({requestId:request.request_id,accept:true})});await loadSocial();}},{label:"Decline",secondary:true,onClick:async()=>{await api("/api/social/friend-request/respond",{method:"POST",body:JSON.stringify({requestId:request.request_id,accept:false})});await loadSocial();}}]);}
 const friends=$("socialFriends");friends.replaceChildren();friends.className="social-list";
 if(!data.friends.length){friends.className="empty";friends.textContent="No friends yet.";}
 for(const friend of data.friends){socialItem("socialFriends",friend.display_name,"@"+friend.username,[{label:"Message",onClick:()=>openSocialChat(friend)}]);}
 if(socialPeer&&!data.friends.some(f=>f.user_id===socialPeer.user_id)){socialPeer=null;clearSocialChat();}
 const callData=await api("/api/social/calls");
 const callRoot=$("socialIncomingCalls");callRoot.replaceChildren();callRoot.className="social-list";
 if(!callData.incomingCalls.length){callRoot.className="empty";callRoot.textContent="No incoming calls.";}
 for(const call of callData.incomingCalls){socialItem("socialIncomingCalls",call.caller_name,"@"+call.caller_username+" · "+(call.call_type==="audio"?"Audio call":"Video call"),[{label:"Join call",onClick:()=>joinIncomingCall(call.call_id)}]);}
 if(socialPeer)await loadSocialMessages();
 if(socialRefreshTimer)clearInterval(socialRefreshTimer);
 socialRefreshTimer=setInterval(()=>{if(!$("dashboard").classList.contains("hidden"))loadSocial().catch(()=>{});},15000);
}
function clearSocialChat(){
 $("socialChatTitle").textContent="Private chat";
 $("socialChatLog").replaceChildren();const hint=document.createElement("div");hint.className="muted";hint.textContent="Choose a friend to open a private conversation.";$("socialChatLog").append(hint);
 $("socialMessageInput").disabled=true;$("socialSendMessage").disabled=true;$("socialVideoCall").disabled=true;$("socialAudioCall").disabled=true;$("socialBlockUser").disabled=true;$("socialReportUser").disabled=true;
}
async function openSocialChat(friend){
 socialPeer=friend;$("socialChatTitle").textContent="Chat with "+friend.display_name+" (@"+friend.username+")";
 $("socialMessageInput").disabled=false;$("socialSendMessage").disabled=false;$("socialVideoCall").disabled=false;$("socialAudioCall").disabled=false;$("socialBlockUser").disabled=false;$("socialReportUser").disabled=false;
 await loadSocialMessages();
}
async function loadSocialMessages(){
 if(!socialPeer)return;
 const data=await api("/api/social/messages?with="+encodeURIComponent(socialPeer.user_id));
 const log=$("socialChatLog");log.replaceChildren();
 if(!data.messages.length){const empty=document.createElement("div");empty.className="muted";empty.textContent="No messages yet. Say hello.";log.append(empty);}
 for(const message of data.messages){const bubble=document.createElement("div");bubble.className="chat-bubble"+(message.sender_id===socialPeer.user_id?"":" mine");bubble.textContent=message.content;log.append(bubble);}
 log.scrollTop=log.scrollHeight;
}
$("socialSearchButton").addEventListener("click",async()=>{
 try{const q=$("socialSearch").value.trim();const data=await api("/api/social/search?q="+encodeURIComponent(q));const root=$("socialSearchResults");root.replaceChildren();if(!data.users.length){root.className="empty";root.textContent="No matching members.";return;}root.className="social-list";for(const user of data.users){socialItem("socialSearchResults",user.display_name,"@"+user.username+" · "+(user.bio||"Noxbot member"),[{label:"Add friend",onClick:async()=>{try{await api("/api/social/friend-request",{method:"POST",body:JSON.stringify({userId:user.user_id})});socialStatus("Friend request sent.","success");await loadSocial();}catch(e){socialStatus(e.message,"error");}}}]);}}
 catch(error){socialStatus(error.message,"error");}
});
$("socialSearch").addEventListener("keydown",event=>{if(event.key==="Enter")$("socialSearchButton").click();});
$("socialMarkNotificationsRead").addEventListener("click",async()=>{try{await api("/api/social/notifications/read",{method:"POST",body:"{}"});await loadSocial();socialStatus("Notifications marked as read.","success");}catch(error){socialStatus(error.message,"error");}});
$("socialSaveProfile").addEventListener("click",async()=>{try{const profile=await api("/api/social/profile",{method:"PATCH",body:JSON.stringify({displayName:$("socialDisplayName").value,bio:$("socialBio").value})});$("socialHandle").textContent="@"+profile.profile.username;socialStatus("Profile saved.","success");}catch(error){socialStatus(error.message,"error");}});
$("saveAccountProfile").addEventListener("click",async()=>{
 const button=$("saveAccountProfile"),status=$("accountProfileStatus");button.disabled=true;
 try{const result=await api("/api/social/profile",{method:"PATCH",body:JSON.stringify({username:$("accountUsername").value,displayName:$("accountDisplayName").value,bio:$("accountBio").value})});
 $("accountUsername").value=result.profile.username;$("accountDisplayName").value=result.profile.display_name;$("accountBio").value=result.profile.bio||"";
 $("socialDisplayName").value=result.profile.display_name;$("socialBio").value=result.profile.bio||"";$("socialHandle").textContent="@"+result.profile.username;
 status.textContent="Account profile updated successfully.";status.className="status success";
 }catch(error){status.textContent=error.message||"Could not update account profile.";status.className="status error";}finally{button.disabled=false;}
});
$("changeAccountPassword").addEventListener("click",async()=>{
 const button=$("changeAccountPassword"),status=$("accountPasswordStatus"),currentPassword=$("currentAccountPassword").value,newPassword=$("newAccountPassword").value,confirmPassword=$("confirmAccountPassword").value;
 if(!currentPassword||!newPassword){status.textContent="Enter your current password and a new password.";status.className="status error";return;}
 if(newPassword!==confirmPassword){status.textContent="The new passwords do not match.";status.className="status error";return;}
 if(!validateStrongPassword(newPassword)){status.textContent="Use at least 12 characters, including uppercase, lowercase, a number, and a symbol.";status.className="status error";return;}
 button.disabled=true;try{const result=await auth.changePassword({currentPassword,newPassword,revokeOtherSessions:true});if(result?.error)throw result.error;
 $("currentAccountPassword").value="";$("newAccountPassword").value="";$("confirmAccountPassword").value="";
 status.textContent="Password changed. Other active sessions have been signed out.";status.className="status success";await getBearer();
 }catch(error){status.textContent=error.message||"Could not change password. Check your current password and try again.";status.className="status error";}finally{button.disabled=false;}
});
$("socialSendMessage").addEventListener("click",async()=>{try{if(!socialPeer)return;const content=$("socialMessageInput").value.trim();if(!content)return;await api("/api/social/messages",{method:"POST",body:JSON.stringify({recipientId:socialPeer.user_id,content})});$("socialMessageInput").value="";await loadSocialMessages();socialStatus("Message sent.","success");}catch(error){socialStatus(error.message,"error");}});
$("socialMessageInput").addEventListener("keydown",event=>{if(event.key==="Enter"&&!event.shiftKey){event.preventDefault();$("socialSendMessage").click();}});
$("socialBlockUser").addEventListener("click",async()=>{if(!socialPeer||!confirm("Block this member? They will be removed from your friends and messaging will stop."))return;try{await api("/api/social/block",{method:"POST",body:JSON.stringify({userId:socialPeer.user_id})});socialPeer=null;clearSocialChat();await loadSocial();socialStatus("Member blocked.","success");}catch(error){socialStatus(error.message,"error");}});
$("socialReportUser").addEventListener("click",async()=>{if(!socialPeer)return;const reason=prompt("Why are you reporting this member?");if(!reason)return;try{await api("/api/social/report",{method:"POST",body:JSON.stringify({userId:socialPeer.user_id,reason})});socialStatus("Report submitted for review.","success");}catch(error){socialStatus(error.message,"error");}});

function openAccountFeature(id){
 if($("dashboard").classList.contains("hidden")){showStatus("Sign in to use messages and private calls.","error");return;}
 const messages=id==="socialNetwork"||id==="messages";
 $("modalMessagesSlot").classList.toggle("hidden",!messages);
 $("modalCallsSlot").classList.toggle("hidden",messages);
 $("modalMessagesTab").classList.toggle("active",messages);
 $("modalCallsTab").classList.toggle("active",!messages);
 $("accountFeatureTitle").textContent=messages?"Messages & friends":"Private calls";
 $("accountFeatureModal").classList.remove("hidden");
 document.body.style.overflow="hidden";
 if(messages)loadSocial().catch(error=>socialStatus(error.message,"error"));
}
function closeAccountFeature(){$("accountFeatureModal").classList.add("hidden");document.body.style.overflow="";}
$("topMessagesButton").addEventListener("click",()=>openAccountFeature("socialNetwork"));
$("topCallsButton").addEventListener("click",()=>openAccountFeature("privateCalls"));
$("modalMessagesTab").addEventListener("click",()=>openAccountFeature("socialNetwork"));
$("modalCallsTab").addEventListener("click",()=>openAccountFeature("privateCalls"));
$("closeAccountFeatureModal").addEventListener("click",closeAccountFeature);
$("accountFeatureModal").addEventListener("click",event=>{if(event.target===$("accountFeatureModal"))closeAccountFeature();});
document.addEventListener("keydown",event=>{if(event.key==="Escape"&&!$("accountFeatureModal").classList.contains("hidden"))closeAccountFeature();});
document.querySelectorAll(".sidebar-link[data-account-target]").forEach(button=>button.addEventListener("click",()=>{
 const target=button.dataset.accountTarget;
 if(target==="accountSettings"||target==="dashboard"){
  closeAccountFeature();
  document.getElementById(target)?.scrollIntoView({behavior:"smooth",block:"start"});
  document.querySelectorAll(".sidebar-link").forEach(item=>item.classList.toggle("active",item===button));
  return;
 }
 openAccountFeature(target);
 document.querySelectorAll(".sidebar-link").forEach(item=>item.classList.toggle("active",item===button));
}));
let activePrivateCall=null, privatePeerConnection=null, privateLocalStream=null, privateSignalCursor=0, privateSignalTimer=null, privateSignalBusy=false, pendingRemoteCandidates=[];
function privateCallStatus(message,type=""){const node=$("privateCallsStatus");if(node){node.textContent=message;node.className="status call-status "+type;}}
async function sendPrivateSignal(signalType,payload){
 if(!activePrivateCall)return;
 await api("/api/social/calls/signals",{method:"POST",body:JSON.stringify({callId:activePrivateCall.callId,signalType,payload})});
}
async function setupPrivatePeer(callId,callType,isCaller){
 if(activePrivateCall)await endPrivateCall(false);
 activePrivateCall={callId,callType,isCaller};
 privateSignalCursor=0;pendingRemoteCandidates=[];
 $("privateCallStage").classList.remove("hidden");
 $("privateLocalVideo").style.display=callType==="video"?"block":"none";
 privateLocalStream=await navigator.mediaDevices.getUserMedia({audio:true,video:callType==="video"});
 $("privateLocalVideo").srcObject=privateLocalStream;
 privatePeerConnection=new RTCPeerConnection({iceServers:[{urls:["stun:stun.l.google.com:19302","stun:stun1.l.google.com:19302"]}]});
 privateLocalStream.getTracks().forEach(track=>privatePeerConnection.addTrack(track,privateLocalStream));
 privatePeerConnection.ontrack=event=>{$("privateRemoteVideo").srcObject=event.streams[0];};
 privatePeerConnection.onicecandidate=event=>{if(event.candidate)sendPrivateSignal("candidate",event.candidate.toJSON()).catch(e=>privateCallStatus(e.message,"error"));};
 privatePeerConnection.onconnectionstatechange=()=>{
   const state=privatePeerConnection?.connectionState;
   if(state==="connected")privateCallStatus("Direct peer-to-peer connection established. Media is not routed through the SFU.","success");
   if(state==="failed")privateCallStatus("Direct connection failed. This network may require a TURN relay; no TURN service is configured yet.","error");
   if(state==="disconnected")privateCallStatus("Connection interrupted. Trying to recover…","error");
 };
 if(isCaller){
   const offer=await privatePeerConnection.createOffer();
   await privatePeerConnection.setLocalDescription(offer);
   await sendPrivateSignal("offer",privatePeerConnection.localDescription.toJSON());
   privateCallStatus("Calling your friend directly… waiting for them to join.");
 }else{
   privateCallStatus("Joining the direct private call…");
 }
 if(privateSignalTimer)clearInterval(privateSignalTimer);
 privateSignalTimer=setInterval(pollPrivateSignals,2000);
}
async function pollPrivateSignals(){
 if(!activePrivateCall||privateSignalBusy)return;
 privateSignalBusy=true;
 try{
   const data=await api("/api/social/calls/signals?callId="+encodeURIComponent(activePrivateCall.callId)+"&since="+privateSignalCursor);
   for(const signal of data.signals||[]){
     privateSignalCursor=Math.max(privateSignalCursor,Number(signal.signal_id)||0);
     if(signal.signal_type==="offer"&&!activePrivateCall.isCaller){
       await privatePeerConnection.setRemoteDescription(new RTCSessionDescription(signal.payload));
       for(const candidate of pendingRemoteCandidates.splice(0))await privatePeerConnection.addIceCandidate(new RTCIceCandidate(candidate));
       const answer=await privatePeerConnection.createAnswer();
       await privatePeerConnection.setLocalDescription(answer);
       await sendPrivateSignal("answer",privatePeerConnection.localDescription.toJSON());
     }else if(signal.signal_type==="answer"&&activePrivateCall.isCaller&&!privatePeerConnection.currentRemoteDescription){
       await privatePeerConnection.setRemoteDescription(new RTCSessionDescription(signal.payload));
       for(const candidate of pendingRemoteCandidates.splice(0))await privatePeerConnection.addIceCandidate(new RTCIceCandidate(candidate));
     }else if(signal.signal_type==="candidate"){
       if(privatePeerConnection.remoteDescription)await privatePeerConnection.addIceCandidate(new RTCIceCandidate(signal.payload));
       else pendingRemoteCandidates.push(signal.payload);
     }
   }
 }catch(error){privateCallStatus(error.message||"Signaling connection interrupted.","error");}
 finally{privateSignalBusy=false;}
}
async function startCustomerCall(callType){
 if(!socialPeer){openAccountFeature("socialNetwork");const message="Choose an accepted friend first, then start a private audio or video call.";socialStatus(message,"error");privateCallStatus(message,"error");return;}
 if(!navigator.mediaDevices?.getUserMedia||!window.RTCPeerConnection){privateCallStatus("This browser does not support WebRTC private calls.","error");return;}
 try{
   const call=await api("/api/social/calls",{method:"POST",body:JSON.stringify({peerId:socialPeer.user_id,callType})});
   await setupPrivatePeer(call.callId,callType,true);
   await loadSocialMessages();
   privateCallStatus("Private "+callType+" call invitation sent. Waiting for your friend…","success");
 }catch(error){await endPrivateCall(false);privateCallStatus(error.message||"Could not start the private call.","error");}
}
async function joinIncomingCall(callId){
 if(!navigator.mediaDevices?.getUserMedia||!window.RTCPeerConnection){socialStatus("This browser does not support WebRTC private calls.","error");return;}
 try{
   const call=await api("/api/social/calls/join",{method:"POST",body:JSON.stringify({callId})});
   await setupPrivatePeer(call.callId,call.callType,false);
   socialStatus("Joining private "+call.callType+" call…","success");
   await loadSocial();
 }catch(error){socialStatus(error.message||"This call invitation is no longer available.","error");}
}
async function endPrivateCall(notifyServer=true){
 const current=activePrivateCall;
 activePrivateCall=null;
 if(privateSignalTimer){clearInterval(privateSignalTimer);privateSignalTimer=null;}
 if(privatePeerConnection){privatePeerConnection.onicecandidate=null;privatePeerConnection.close();privatePeerConnection=null;}
 if(privateLocalStream){privateLocalStream.getTracks().forEach(track=>track.stop());privateLocalStream=null;}
 $("privateLocalVideo").srcObject=null;$("privateRemoteVideo").srcObject=null;
 $("privateCallStage").classList.add("hidden");
 if(notifyServer&&current){try{await api("/api/social/calls/end",{method:"POST",body:JSON.stringify({callId:current.callId})});}catch{}}
 if(current)privateCallStatus("Private call ended.");
}
$("endPrivateCall").addEventListener("click",()=>endPrivateCall(true));
$("sidebarVideoCall").addEventListener("click",()=>openAccountFeature("privateCalls"));
$("privateVideoCall").addEventListener("click",()=>startCustomerCall("video"));
$("privateAudioCall").addEventListener("click",()=>startCustomerCall("audio"));
$("privateCallsFriends").addEventListener("click",()=>openAccountFeature("socialNetwork"));
$("socialVideoCall").addEventListener("click",()=>startCustomerCall("video"));
$("socialAudioCall").addEventListener("click",()=>startCustomerCall("audio"));
async function copyTextToClipboard(value){
 if(navigator.clipboard?.writeText){await navigator.clipboard.writeText(value);return;}
 const input=document.createElement("textarea");input.value=value;input.style.position="fixed";input.style.opacity="0";document.body.append(input);input.select();const ok=document.execCommand("copy");input.remove();if(!ok)throw new Error("Clipboard access is unavailable.");
}
$("copyReferralLink").addEventListener("click",async()=>{
 const status=$("referralStatus");
 try{
  const data=await api("/api/social/referral");
  const link=new URL("/account",location.origin);link.searchParams.set("ref",data.code);
  await copyTextToClipboard(link.toString());
  status.textContent="Referral link copied: "+link.toString();
  $("referralCount").textContent="Registered referrals: "+data.registered;
 }catch(error){status.textContent=error.message||"Could not copy the referral link.";}
});
$("accountLanguageButton").addEventListener("click",()=>{
 const select=$("accountLanguage");
 if(typeof select.showPicker==="function"){try{select.showPicker();return;}catch{}}
 const langs=["ar","en","fr","es","de","pt","tr","ru","zh","ja","ko","hi","id"];
 const next=(langs.indexOf(select.value)+1)%langs.length;select.value=langs[next];window.NoxAccountI18n?.setLanguage(select.value);
});
async function restoreSession(){
  try{
    if(new URLSearchParams(location.search).get("logout")==="1"){const signedOut=await auth.signOut();if(signedOut?.error)throw signedOut.error;bearer="";try{localStorage.removeItem("noxbot_customer_signed_in");}catch{};window.location.replace("/");return;}
    const result=await auth.getSession();
    if(result.error) throw result.error;
    if(result.data?.user){await getBearer();await loadDashboard();}else{try{localStorage.removeItem("noxbot_customer_signed_in");}catch{};window.dispatchEvent(new Event("noxbot-auth-changed"));}
  }catch(error){
    try{localStorage.removeItem("noxbot_customer_signed_in");}catch{};window.dispatchEvent(new Event("noxbot-auth-changed"));
    showStatus(error.message||"Sign in to load your dashboard.","error");
  }
}
$("emailLogin").addEventListener("click",async()=>{
  const email=$("accountEmail").value.trim(),password=$("accountPassword").value;
  if(!email||!password){showStatus("Enter your email address and password.","error");return;}
  $("emailLogin").disabled=true;showStatus("Signing in securely…");
  try{
    if(authMode==="signup"){
      if(!validateStrongPassword(password)) throw new Error("Use at least 12 characters, including uppercase, lowercase, a number, and a symbol.");
      const name=$("accountName").value.trim();
      const result=await auth.signUp.email({email,password,name:name||email.split("@")[0]});
      if(result.error) throw result.error;
      await getBearer();
      const referralCode=new URL(location.href).searchParams.get("ref");
      if(referralCode){try{await api("/api/social/referral/claim",{method:"POST",body:JSON.stringify({code:referralCode})});}catch(referralError){console.warn("Referral attribution:",referralError.message);}}
      await loadDashboard();
      showStatus("Account created. Your private profile is ready.","success");
      return;
    }
    const result=await auth.signIn.email({email,password});
    if(result.error) throw result.error;
    await getBearer();await loadDashboard();
  }catch(error){
    const message=error instanceof TypeError && /fetch/i.test(error.message)
      ? "Could not reach Neon Auth. Check your connection and try again. If this keeps happening, the authentication service or its browser access settings need attention."
      : (error.message||"Email sign-in failed.");
    if(authMode!=="signup" && isEmailVerificationError(error)){
      $("emailOtpPanel").classList.remove("hidden");
      showStatus("Your email has not been verified yet. Send a new code below, enter it, and verify once to unlock your account.","error");
    }else{
      showStatus(message,"error");
    }
  }
  finally{$("emailLogin").disabled=false;}
});
$("emailRegister").addEventListener("click",()=>{
  if(authMode==="signup"){
    setMode("signin");
    showStatus("Enter your email and password to sign in.");
  }else{
    setMode("signup");
    showStatus("Create an account with your name, email, and password. No email verification is required.");
  }
});
async function sendVerificationCode(){
  const email=$("accountEmail").value.trim();
  if(!email){showStatus("Enter your email address first.","error");return;}
  $("emailOtpPanel").classList.remove("hidden");
  $("resendEmailOtp").disabled=true;
  $("verifyEmailOtp").disabled=true;
  try{
    const result=await auth.emailOtp.sendVerificationOtp({email,type:"email-verification"});
    if(result.error) throw result.error;
    showStatus("A verification code has been sent. Check your inbox and spam folder, then enter it below.","success");
    $("emailOtp").focus();
  }catch(error){
    showStatus(error.message||"Could not send a verification code. Please try again later.","error");
  }finally{
    $("resendEmailOtp").disabled=false;
    $("verifyEmailOtp").disabled=false;
  }
}
$("resendEmailOtp").addEventListener("click",sendVerificationCode);
$("verifyEmailOtp").addEventListener("click",async()=>{
  const email=$("accountEmail").value.trim(),otp=$("emailOtp").value.trim();
  if(!email||!otp){showStatus("Enter your email and verification code.","error");return;}
  $("verifyEmailOtp").disabled=true;
  try{
    const result=await auth.emailOtp.verifyEmail({email,otp});
    if(result.error) throw result.error;
    $("emailOtpPanel").classList.add("hidden");
    showStatus("Email verified. Signing you in securely…");
    const login=await auth.signIn.email({email,password:$("accountPassword").value});
    if(login.error) throw login.error;
    await getBearer();await loadDashboard();
  }catch(error){
    const message=error instanceof TypeError && /fetch/i.test(error.message)
      ? "Could not reach the email verification service. Check your connection and try again."
      : (error.message||"Email verification failed.");
    showStatus(message,"error");
  }
  finally{$("verifyEmailOtp").disabled=false;}
});
$("refresh").addEventListener("click",async()=>{try{await loadDashboard();}catch(error){showStatus(error.message,"error");}});

$("showDeleteAccount").addEventListener("click",()=>{
 $("deleteAccountForm").classList.remove("hidden");
 $("deleteAccountEmail").focus();
});
$("cancelDeleteAccount").addEventListener("click",()=>{
 $("deleteAccountForm").classList.add("hidden");
 $("deleteAccountPassword").value="";
 $("deleteAccountConfirmText").value="";
 $("deleteAccountStatus").textContent="This action cannot be undone.";
 $("deleteAccountStatus").className="status";
});
$("confirmDeleteAccount").addEventListener("click",async()=>{
 const button=$("confirmDeleteAccount");
 const email=$("deleteAccountEmail").value.trim();
 const password=$("deleteAccountPassword").value;
 const confirmation=$("deleteAccountConfirmText").value.trim();
 const status=$("deleteAccountStatus");
 const setDeleteStatus=(message,type="")=>{status.textContent=message;status.className="status "+type;};
 if(!email||!password){setDeleteStatus("Enter your account email and current password.","error");return;}
 if(confirmation!=="DELETE"){setDeleteStatus("Type DELETE exactly to confirm permanent removal.","error");return;}
 if(!window.confirm("Permanently delete your Noxbot account? This cannot be undone."))return;
 button.disabled=true;
 try{
   const reauth=await auth.signIn.email({email,password});
   if(reauth?.error)throw reauth.error;
   await getBearer();
   await api("/api/account/delete",{method:"DELETE"});
   try{await auth.signOut();}catch{}
   bearer="";
   try{localStorage.removeItem("noxbot_customer_signed_in");}catch{}
   window.dispatchEvent(new Event("noxbot-auth-changed"));
   if(socialRefreshTimer){clearInterval(socialRefreshTimer);socialRefreshTimer=null;}
   if(privateSignalTimer){clearInterval(privateSignalTimer);privateSignalTimer=null;}
   if(privatePeerConnection){privatePeerConnection.close();privatePeerConnection=null;}
   if(privateLocalStream){privateLocalStream.getTracks().forEach(track=>track.stop());privateLocalStream=null;}
   $("dashboard").classList.add("hidden");
   $("loginPanel").classList.remove("hidden");
   $("customerSidebar").classList.add("hidden");
   $("topMessagesButton").classList.add("hidden");$("topCallsButton").classList.add("hidden");closeAccountFeature();
   document.querySelector("main").classList.remove("account-ready");
   $("deleteAccountForm").classList.add("hidden");
   showStatus("Your Noxbot account has been permanently deleted. Wallet and on-chain financial records were not changed.","success");
 }catch(error){
   setDeleteStatus(error.message||"Could not delete your account. Please sign in again and retry.","error");
 }finally{button.disabled=false;}
});
$("logout").addEventListener("click",async()=>{
  const button=$("logout");button.disabled=true;
  try{
    const result=await auth.signOut();
    if(result?.error) throw result.error;
    bearer="";
    try{localStorage.removeItem("noxbot_customer_signed_in");}catch{}
    window.dispatchEvent(new Event("noxbot-auth-changed"));
    if(socialRefreshTimer){clearInterval(socialRefreshTimer);socialRefreshTimer=null;}
    $("dashboard").classList.add("hidden");
    $("loginPanel").classList.remove("hidden");
    $("customerSidebar").classList.add("hidden");
    $("topMessagesButton").classList.add("hidden");$("topCallsButton").classList.add("hidden");closeAccountFeature();
    document.querySelector("main").classList.remove("account-ready");
    showStatus("You have signed out.","success");
  }catch(error){
    showStatus(error.message||"Could not sign out. Please try again.","error");
  }finally{button.disabled=false;}
});
setMode("signin");
restoreSession();
</script>

<script>
(()=> {
const langs=["ar","en","fr","es","de","pt","tr","ru","zh","ja","ko","hi","id"];
const phrases={"⌂ القائمة الرئيسية":["⌂ القائمة الرئيسية","⌂ Main menu","⌂ Menu principal","⌂ Menú principal","⌂ Hauptmenü","⌂ Menu principal","⌂ Ana menü","⌂ Главное меню","⌂ 主菜单","⌂ メインメニュー","⌂ 기본 메뉴","⌂ मुख्य मेनू","⌂ Menu utama"],"👤 منطقة العميل":["👤 منطقة العميل","👤 Customer area","👤 Espace client","👤 Área del cliente","👤 Kundenbereich","👤 Área do cliente","👤 Müşteri alanı","👤 Кабинет клиента","👤 客户中心","👤 顧客エリア","👤 고객 영역","👤 ग्राहक क्षेत्र","👤 Area pelanggan"],"🔗 ربط المحفظة":["🔗 ربط المحفظة","🔗 Connect wallet","🔗 Connecter le portefeuille","🔗 Conectar billetera","🔗 Wallet verbinden","🔗 Conectar carteira","🔗 Cüzdanı bağla","🔗 Подключить кошелёк","🔗 连接钱包","🔗 ウォレット接続","🔗 지갑 연결","🔗 वॉलेट कनेक्ट करें","🔗 Hubungkan dompet"],"🛡️ صفحة المالك":["🛡️ صفحة المالك","🛡️ Owner portal","🛡️ Espace propriétaire","🛡️ Panel del propietario","🛡️ Eigentümerbereich","🛡️ Painel do proprietário","🛡️ Yönetici alanı","🛡️ Панель владельца","🛡️ 所有者面板","🛡️ オーナーパネル","🛡️ 소유자 패널","🛡️ मालिक पैनल","🛡️ Portal pemilik"],"فتح القائمة":["فتح القائمة","Open menu","Ouvrir le menu","Abrir menú","Menü öffnen","Abrir menu","Menüyü aç","Открыть меню","打开菜单","メニューを開く","메뉴 열기","मेनू खोलें","Buka menu"],"التنقل الرئيسي":["التنقل الرئيسي","Main navigation","Navigation principale","Navegación principal","Hauptnavigation","Navegação principal","Ana gezinme","Главная навигация","主导航","メインナビゲーション","기본 탐색","मुख्य नेविगेशन","Navigasi utama"],
"Incoming private calls":["المكالمات الخاصة الواردة","Incoming private calls","Appels privés entrants","Llamadas privadas entrantes","Eingehende private Anrufe","Chamadas privadas recebidas","Gelen özel aramalar","Входящие частные звонки","收到的私人通话","着信したプライベート通話","수신 비공개 통화","आने वाली निजी कॉल","Panggilan pribadi masuk"],
"No incoming calls.":["لا توجد مكالمات واردة.","No incoming calls.","Aucun appel entrant.","No hay llamadas entrantes.","Keine eingehenden Anrufe.","Nenhuma chamada recebida.","Gelen arama yok.","Нет входящих звонков.","没有来电。","着信はありません。","수신 전화가 없습니다.","कोई आने वाली कॉल नहीं।","Tidak ada panggilan masuk."],
"Join call":["انضم للمكالمة","Join call","Rejoindre l’appel","Unirse a la llamada","Anruf beitreten","Entrar na chamada","Aramaya katıl","Присоединиться","加入通话","通話に参加","통화 참여","कॉल में शामिल हों","Gabung panggilan"],
"Video call":["مكالمة فيديو","Video call","Appel vidéo","Videollamada","Videoanruf","Chamada de vídeo","Görüntülü arama","Видеозвонок","视频通话","ビデオ通話","영상 통화","वीडियो कॉल","Panggilan video"],
"Audio call":["مكالمة صوتية","Audio call","Appel audio","Llamada de audio","Audioanruf","Chamada de áudio","Sesli arama","Аудиозвонок","语音通话","音声通話","음성 통화","ऑडियो कॉल","Panggilan audio"],
"Registered referrals: 0":["الإحالات المسجلة: 0","Registered referrals: 0"],
"Your personal referral link is loading…":["جارٍ تجهيز رابط الإحالة الشخصي…","Your personal referral link is loading…"],
"Copy referral link":["نسخ رابط الإحالة","Copy referral link","Copier le lien de parrainage","Copiar enlace de referido","Empfehlungslink kopieren","Copiar link de indicação","Davet bağlantısını kopyala","Скопировать реферальную ссылку","复制推荐链接","紹介リンクをコピー","추천 링크 복사","रेफ़रल लिंक कॉपी करें","Salin tautan referral"],
"MY DASHBOARD":["لوحة التحكم","MY DASHBOARD","MON TABLEAU DE BORD","MI PANEL","MEIN DASHBOARD","MEU PAINEL","PANELİM","МОЯ ПАНЕЛЬ","我的仪表板","マイダッシュボード","내 대시보드","मेरा डैशबोर्ड","DASHBOARD SAYA"],
"Trading terminal ↗":["منصة التداول ↗","Trading terminal ↗","Terminal de trading ↗","Terminal de trading ↗","Trading-Terminal ↗","Terminal de negociação ↗","İşlem terminali ↗","Торговый терминал ↗","交易终端 ↗","取引ターミナル ↗","거래 터미널 ↗","ट्रेडिंग टर्मिनल ↗","Terminal trading ↗"],
"Your personal Noxbot account":["حسابك الشخصي في Noxbot","Your personal Noxbot account","Votre compte Noxbot personnel","Tu cuenta personal de Noxbot","Dein persönliches Noxbot-Konto","Sua conta pessoal Noxbot","Kişisel Noxbot hesabınız","Ваш личный аккаунт Noxbot","您的 Noxbot 个人账户","Noxbot個人アカウント","Noxbot 개인 계정","आपका व्यक्तिगत Noxbot खाता","Akun Noxbot pribadi Anda"],
"Create a private dashboard using your email address and a strong password. No deposit or wallet connection is required to explore market analysis and paper trading.":["أنشئ لوحة تحكم خاصة باستخدام بريدك الإلكتروني وكلمة مرور قوية. لا يلزم إيداع أو ربط محفظة لاستكشاف تحليل السوق والتداول الافتراضي.","Create a private dashboard using your email address and a strong password. No deposit or wallet connection is required to explore market analysis and paper trading."],
"Sign in": ["تسجيل الدخول","Sign in"],
 "Create account": ["إنشاء حساب","Create account"],
 "Forgot password?": ["نسيت كلمة المرور؟","Forgot password?"],
 "Email address": ["البريد الإلكتروني","Email address"],
 "Password": ["كلمة المرور","Password"],
 "Your name": ["اسمك","Your name"],
 "Use 12+ characters with uppercase, lowercase, a number, and a symbol.": ["استخدم 12 حرفًا على الأقل مع حرف كبير وصغير ورقم ورمز.","Use 12+ characters with uppercase, lowercase, a number, and a symbol."],
 "Continue with Google":["المتابعة باستخدام Google","Continue with Google","Continuer avec Google","Continuar con Google","Mit Google fortfahren","Continuar com o Google","Google ile devam et","Продолжить с Google","使用 Google 继续","Googleで続行","Google로 계속","Google से जारी रखें","Lanjutkan dengan Google"],
"You are signed out.":["لم تسجل الدخول بعد.","You are signed out.","Vous êtes déconnecté.","Has cerrado sesión.","Sie sind abgemeldet.","Você saiu da conta.","Oturumunuz kapalı.","Вы вышли из системы.","您已退出登录。","ログアウトしています。","로그아웃되었습니다.","आप लॉग आउट हैं।","Anda telah keluar."],
"My trading dashboard":["لوحة التداول الخاصة بي","My trading dashboard","Mon tableau de trading","Mi panel de trading","Mein Trading-Dashboard","Meu painel de negociação","İşlem panelim","Моя торговая панель","我的交易仪表板","マイトレードダッシュボード","내 거래 대시보드","मेरा ट्रेडिंग डैशबोर्ड","Dashboard trading saya"],
"PRIVATE ACCOUNT":["حساب خاص","PRIVATE ACCOUNT","COMPTE PRIVÉ","CUENTA PRIVADA","PRIVATES KONTO","CONTA PRIVADA","ÖZEL HESAP","ЛИЧНЫЙ АККАУНТ","私人账户","プライベートアカウント","개인 계정","निजी खाता","AKUN PRIBADI"],
"Refresh":["تحديث","Refresh","Actualiser","Actualizar","Aktualisieren","Atualizar","Yenile","Обновить","刷新","更新","새로고침","रीफ़्रेश करें","Segarkan"],
"Sign out":["تسجيل الخروج","Sign out","Se déconnecter","Cerrar sesión","Abmelden","Sair","Çıkış yap","Выйти","退出登录","ログアウト","로그아웃","साइन आउट","Keluar"],
"Signed in":["تم تسجيل الدخول","Signed in","Connecté","Conectado","Angemeldet","Conectado","Giriş yapıldı","Вход выполнен","已登录","ログイン済み","로그인됨","साइन इन किया गया","Masuk"],
"Virtual starting balance":["الرصيد الافتراضي الابتدائي","Virtual starting balance","Solde virtuel initial","Saldo virtual inicial","Virtuelles Startguthaben","Saldo virtual inicial","Başlangıç sanal bakiyesi","Начальный виртуальный баланс","虚拟初始余额","仮想開始残高","가상 시작 잔액","प्रारंभिक वर्चुअल बैलेंस","Saldo awal virtual"],
"Available paper cash":["النقد الافتراضي المتاح","Available paper cash","Liquidités simulées disponibles","Efectivo simulado disponible","Verfügbares Paper-Guthaben","Saldo simulado disponível","Kullanılabilir sanal nakit","Доступные виртуальные средства","可用模拟资金","利用可能な仮想資金","사용 가능한 모의 현금","उपलब्ध पेपर नकद","Saldo simulasi tersedia"],
"Realized paper P/L":["الربح/الخسارة الافتراضي المحقق","Realized paper P/L","P/L simulé réalisé","P/G simulado realizado","Realisierter Paper-Gewinn/-Verlust","Lucro/prejuízo simulado realizado","Gerçekleşen sanal K/Z","Реализованный виртуальный P/L","已实现模拟盈亏","確定済み仮想損益","실현 모의 손익","वास्तविक पेपर लाभ/हानि","P/L simulasi terealisasi"],
"Open positions":["المراكز المفتوحة","Open positions","Positions ouvertes","Posiciones abiertas","Offene Positionen","Posições abertas","Açık pozisyonlar","Открытые позиции","未平仓头寸","保有ポジション","열린 포지션","खुली पोज़िशन","Posisi terbuka"],
"Closed trades":["الصفقات المغلقة","Closed trades","Transactions clôturées","Operaciones cerradas","Geschlossene Trades","Operações fechadas","Kapanan işlemler","Закрытые сделки","已平仓交易","決済済み取引","종료된 거래","बंद ट्रेड","Transaksi tertutup"],
"Account type":["نوع الحساب","Account type","Type de compte","Tipo de cuenta","Kontotyp","Tipo de conta","Hesap türü","Тип аккаунта","账户类型","アカウント種別","계정 유형","खाता प्रकार","Jenis akun"],
"Paper only":["افتراضي فقط","Paper only","Simulation uniquement","Solo simulado","Nur Paper-Trading","Somente simulado","Yalnızca sanal","Только виртуальная торговля","仅模拟交易","ペーパートレードのみ","모의 거래 전용","केवल पेपर ट्रेडिंग","Hanya simulasi"],
"Five strategy bots":["روبوتات الاستراتيجيات الخمسة","Five strategy bots","Cinq bots stratégiques","Cinco bots de estrategia","Fünf Strategie-Bots","Cinco bots de estratégia","Beş strateji botu","Пять стратегических ботов","五个策略机器人","5つの戦略ボット","5개 전략 봇","पाँच रणनीति बॉट","Lima bot strategi"],
"Open positions":["المراكز المفتوحة","Open positions","Positions ouvertes","Posiciones abiertas","Offene Positionen","Posições abertas","Açık pozisyonlar","Открытые позиции","未平仓头寸","保有ポジション","열린 포지션","खुली पोज़िशन","Posisi terbuka"],
"Trade history":["سجل الصفقات","Trade history","Historique des transactions","Historial de operaciones","Handelsverlauf","Histórico de negociações","İşlem geçmişi","История сделок","交易记录","取引履歴","거래 내역","ट्रेड इतिहास","Riwayat transaksi"],
"Recent risk events":["أحداث المخاطر الأخيرة","Recent risk events","Événements de risque récents","Eventos de riesgo recientes","Letzte Risikoereignisse","Eventos de risco recentes","Son risk olayları","Последние события риска","近期风险事件","最近のリスクイベント","최근 위험 이벤트","हाल की जोखिम घटनाएँ","Peristiwa risiko terbaru"],
"No open paper positions.":["لا توجد مراكز افتراضية مفتوحة.","No open paper positions.","Aucune position simulée ouverte.","No hay posiciones simuladas abiertas.","Keine offenen Paper-Positionen.","Não há posições simuladas abertas.","Açık sanal pozisyon yok.","Нет открытых виртуальных позиций.","没有未平仓的模拟头寸。","未決済の仮想ポジションはありません。","열린 모의 포지션이 없습니다.","कोई खुली पेपर पोज़िशन नहीं है।","Tidak ada posisi simulasi terbuka."],
"No closed paper trades yet.":["لا توجد صفقات افتراضية مغلقة بعد.","No closed paper trades yet.","Aucune transaction simulée clôturée.","Aún no hay operaciones simuladas cerradas.","Noch keine geschlossenen Paper-Trades.","Ainda não há operações simuladas fechadas.","Henüz kapanmış sanal işlem yok.","Пока нет закрытых виртуальных сделок.","暂无已平仓模拟交易。","決済済みの仮想取引はまだありません。","아직 종료된 모의 거래가 없습니다.","अभी तक कोई बंद पेपर ट्रेड नहीं है।","Belum ada transaksi simulasi tertutup."],
"No recent events.":["لا توجد أحداث حديثة.","No recent events.","Aucun événement récent.","No hay eventos recientes.","Keine aktuellen Ereignisse.","Nenhum evento recente.","Yakın zamanda olay yok.","Нет недавних событий.","没有近期事件。","最近のイベントはありません。","최근 이벤트가 없습니다.","हाल की कोई घटना नहीं है।","Tidak ada peristiwa terbaru."],
"Loading your private account…":["جارٍ تحميل حسابك الخاص…","Loading your private account…","Chargement de votre compte privé…","Cargando tu cuenta privada…","Ihr privates Konto wird geladen…","Carregando sua conta privada…","Özel hesabınız yükleniyor…","Загрузка личного аккаунта…","正在加载您的私人账户…","個人アカウントを読み込み中…","개인 계정을 불러오는 중…","आपका निजी खाता लोड हो रहा है…","Memuat akun pribadi Anda…"],
"Your private dashboard is up to date.":["تم تحديث لوحة تحكمك الخاصة.","Your private dashboard is up to date.","Votre tableau de bord privé est à jour.","Tu panel privado está actualizado.","Dein privates Dashboard ist aktuell.","Seu painel privado está atualizado.","Özel paneliniz güncel.","Личная панель обновлена.","您的私人仪表板已更新。","個人ダッシュボードは最新です。","개인 대시보드가 최신 상태입니다.","आपका निजी डैशबोर्ड अद्यतित है।","Dashboard pribadi Anda sudah diperbarui."],
"Signing in securely…": ["جارٍ تسجيل الدخول بأمان…","Signing in securely…"],
 "Connecting securely to Google…":["جارٍ الاتصال الآمن بـ Google…","Connecting securely to Google…","Connexion sécurisée à Google…","Conectando de forma segura con Google…","Sichere Verbindung zu Google…","Conectando com segurança ao Google…","Google'a güvenli bağlantı kuruluyor…","Безопасное подключение к Google…","正在安全连接 Google…","Googleに安全に接続中…","Google에 안전하게 연결 중…","Google से सुरक्षित रूप से कनेक्ट हो रहा है…","Menghubungkan ke Google dengan aman…"],
"Google sign-in is enabled. For reliable public production use, configure your own Google OAuth Client ID and Client Secret in Neon Auth; Neon shared credentials are for development and pre-production only.":["تسجيل Google متاح برمجيًا. لاستخدامه الفعلي في الإنتاج، يجب إعداد Client ID وClient Secret خاصين بالموقع في Neon Auth؛ بيانات Neon المشتركة للتطوير والاختبار فقط.","Google sign-in is enabled. For reliable public production use, configure your own Google OAuth Client ID and Client Secret in Neon Auth; Neon shared credentials are for development and pre-production only."],
"This account uses simulated funds only. Email sign-in does not create a wallet, accept deposits, authorize withdrawals, or enable real-money trading.":["يستخدم هذا الحساب أموالًا افتراضية فقط. تسجيل البريد الإلكتروني لا ينشئ محفظة ولا يقبل الإيداعات ولا يصرّح بالسحب أو التداول بأموال حقيقية.","This account uses simulated funds only. Email sign-in does not create a wallet, accept deposits, authorize withdrawals, or enable real-money trading."],
"The five bots analyze the same Solana market in parallel. Their paper accounts and results remain isolated to your account.":["تحلل البوتات الخمسة سوق Solana نفسه بالتوازي. وتظل حساباتها الافتراضية ونتائجها معزولة داخل حسابك.","The five bots analyze the same Solana market in parallel. Their paper accounts and results remain isolated to your account."],
"Private email account · " : ["حساب بريد إلكتروني خاص · ","Private email account · "],
"Cash ":["نقد افتراضي ","Cash ","Liquidités ","Efectivo ","Guthaben ","Saldo ","Nakit ","Средства ","现金 ","現金 ","현금 ","नकद ","Saldo "],
" · P/L ":[" · ربح/خسارة "," · P/L "," · P/L "," · P/G "," · G/V "," · P/L "," · K/Z "," · P/L "," · 盈亏 "," · 損益 "," · 손익 "," · लाभ/हानि "," · P/L "]
};
Object.assign(phrases,{"Create a private dashboard using your email address and a strong password. No deposit or wallet connection is required to explore market analysis and paper trading.":["أنشئ لوحة تحكم خاصة ببريدك الإلكتروني وكلمة مرور قوية. لا يلزم إيداع أو ربط محفظة لاستكشاف تحليل السوق والتداول الافتراضي.","Create a private dashboard using your email address and a strong password. No deposit or wallet connection is required to explore market analysis and paper trading.","Créez un tableau de bord privé avec votre adresse e-mail et un mot de passe robuste. Aucun dépôt ni portefeuille n’est requis pour découvrir l’analyse du marché et le trading simulé.","Crea un panel privado con tu correo electrónico y una contraseña segura. No necesitas depositar ni conectar una cartera para explorar el análisis del mercado y el trading simulado.","Erstellen Sie ein privates Dashboard mit Ihrer E-Mail-Adresse und einem sicheren Passwort. Für Marktanalysen und simuliertes Trading sind weder Einzahlung noch Wallet-Verbindung erforderlich.","Crie um painel privado com seu e-mail e uma senha forte. Não é necessário depósito nem conexão de carteira para explorar análises de mercado e negociação simulada.","E-posta adresiniz ve güçlü bir parolayla özel bir panel oluşturun. Piyasa analizini ve sanal işlemleri keşfetmek için para yatırmanız veya cüzdan bağlamanız gerekmez.","Создайте личную панель с помощью электронной почты и надежного пароля. Для анализа рынка и демоторговли не нужны депозит или подключение кошелька.","使用电子邮箱和高强度密码创建私人仪表板。浏览市场分析和模拟交易无需存款或连接钱包。","メールアドレスと強力なパスワードで専用ダッシュボードを作成します。市場分析やペーパートレードの利用に入金やウォレット接続は不要です。","이메일 주소와 강력한 비밀번호로 개인 대시보드를 만드세요. 시장 분석과 모의 거래를 이용하는 데 입금이나 지갑 연결이 필요하지 않습니다.","अपने ईमेल पते और मज़बूत पासवर्ड से निजी डैशबोर्ड बनाएँ। बाज़ार विश्लेषण और पेपर ट्रेडिंग देखने के लिए जमा या वॉलेट कनेक्शन आवश्यक नहीं है।","Buat dasbor pribadi dengan alamat email dan kata sandi yang kuat. Tidak perlu deposit atau menghubungkan dompet untuk menjelajahi analisis pasar dan perdagangan simulasi."],"Sign in":["تسجيل الدخول","Sign in","Se connecter","Iniciar sesión","Anmelden","Entrar","Giriş yap","Войти","登录","ログイン","로그인","साइन इन करें","Masuk"],"Create account":["إنشاء حساب","Create account","Créer un compte","Crear cuenta","Konto erstellen","Criar conta","Hesap oluştur","Создать аккаунт","创建账户","アカウントを作成","계정 만들기","खाता बनाएँ","Buat akun"],"Back to sign in":["العودة إلى تسجيل الدخول","Back to sign in","Retour à la connexion","Volver a iniciar sesión","Zurück zur Anmeldung","Voltar para entrar","Girişe dön","Вернуться ко входу","返回登录","ログインに戻る","로그인으로 돌아가기","साइन इन पर वापस जाएँ","Kembali ke masuk"],"Email address":["البريد الإلكتروني","Email address","Adresse e-mail","Correo electrónico","E-Mail-Adresse","Endereço de e-mail","E-posta adresi","Адрес электронной почты","电子邮件地址","メールアドレス","이메일 주소","ईमेल पता","Alamat email"],"Your name":["اسمك","Your name","Votre nom","Tu nombre","Ihr Name","Seu nome","Adınız","Ваше имя","你的姓名","お名前","이름","आपका नाम","Nama Anda"],"Password":["كلمة المرور","Password","Mot de passe","Contraseña","Passwort","Senha","Parola","Пароль","密码","パスワード","비밀번호","पासवर्ड","Kata sandi"],"Use 12+ characters with uppercase, lowercase, a number, and a symbol.":["استخدم 12 حرفًا على الأقل، مع حرف كبير وصغير ورقم ورمز.","Use 12+ characters with uppercase, lowercase, a number, and a symbol.","Utilisez au moins 12 caractères avec une majuscule, une minuscule, un chiffre et un symbole.","Usa al menos 12 caracteres con mayúscula, minúscula, número y símbolo.","Verwenden Sie mindestens 12 Zeichen mit Groß- und Kleinbuchstaben, einer Zahl und einem Symbol.","Use pelo menos 12 caracteres com letra maiúscula, minúscula, número e símbolo.","Büyük ve küçük harf, rakam ve sembol içeren en az 12 karakter kullanın.","Используйте не менее 12 символов: заглавную и строчную буквы, цифру и символ.","至少使用 12 个字符，并包含大小写字母、数字和符号。","大文字、小文字、数字、記号を含む12文字以上を使用してください。","대문자, 소문자, 숫자, 기호를 포함해 12자 이상 사용하세요.","कम से कम 12 अक्षर रखें, जिनमें बड़े और छोटे अक्षर, अंक और प्रतीक हों।","Gunakan minimal 12 karakter yang mencakup huruf besar, huruf kecil, angka, dan simbol."],"At least 12 characters":["12 حرفًا على الأقل","At least 12 characters","Au moins 12 caractères","Al menos 12 caracteres","Mindestens 12 Zeichen","Pelo menos 12 caracteres","En az 12 karakter","Не менее 12 символов","至少 12 个字符","12文字以上","12자 이상","कम से कम 12 अक्षर","Minimal 12 karakter"],"Email verification code":["رمز التحقق من البريد الإلكتروني","Email verification code","Code de vérification de l’e-mail","Código de verificación del correo","E-Mail-Bestätigungscode","Código de verificação do e-mail","E-posta doğrulama kodu","Код подтверждения электронной почты","电子邮件验证码","メール確認コード","이메일 인증 코드","ईमेल सत्यापन कोड","Kode verifikasi email"],"Enter code from your email":["أدخل الرمز المرسل إلى بريدك","Enter code from your email","Saisissez le code reçu par e-mail","Introduce el código recibido por correo","Geben Sie den Code aus Ihrer E-Mail ein","Digite o código recebido por e-mail","E-postanıza gelen kodu girin","Введите код из письма","输入邮件中的验证码","メールに届いたコードを入力","이메일로 받은 코드를 입력하세요","ईमेल में मिला कोड दर्ज करें","Masukkan kode dari email Anda"],"Verify email":["تحقق من البريد الإلكتروني","Verify email","Vérifier l’e-mail","Verificar correo","E-Mail bestätigen","Verificar e-mail","E-postayı doğrula","Подтвердить почту","验证邮箱","メールを確認","이메일 인증","ईमेल सत्यापित करें","Verifikasi email"],"Enter your email and password to continue.":["أدخل بريدك الإلكتروني وكلمة المرور للمتابعة.","Enter your email and password to continue.","Saisissez votre adresse e-mail et votre mot de passe pour continuer.","Introduce tu correo electrónico y contraseña para continuar.","Geben Sie Ihre E-Mail-Adresse und Ihr Passwort ein, um fortzufahren.","Digite seu e-mail e senha para continuar.","Devam etmek için e-posta adresinizi ve parolanızı girin.","Введите электронную почту и пароль, чтобы продолжить.","请输入电子邮件和密码以继续。","続行するにはメールアドレスとパスワードを入力してください。","계속하려면 이메일과 비밀번호를 입력하세요.","जारी रखने के लिए ईमेल और पासवर्ड दर्ज करें।","Masukkan email dan kata sandi untuk melanjutkan."],"Account created. Enter the verification code sent to your email.":["تم إنشاء الحساب. أدخل رمز التحقق المرسل إلى بريدك الإلكتروني.","Account created. Enter the verification code sent to your email.","Compte créé. Saisissez le code envoyé à votre adresse e-mail.","Cuenta creada. Introduce el código enviado a tu correo.","Konto erstellt. Geben Sie den an Ihre E-Mail gesendeten Code ein.","Conta criada. Digite o código enviado para seu e-mail.","Hesap oluşturuldu. E-postanıza gönderilen doğrulama kodunu girin.","Аккаунт создан. Введите код подтверждения из письма.","账户已创建。请输入发送到您邮箱的验证码。","アカウントを作成しました。メールに届いた確認コードを入力してください。","계정이 생성되었습니다. 이메일로 전송된 인증 코드를 입력하세요.","खाता बन गया। ईमेल पर भेजा गया सत्यापन कोड दर्ज करें।","Akun dibuat. Masukkan kode verifikasi yang dikirim ke email Anda."],"Signing in securely…":["جارٍ تسجيل الدخول بأمان…","Signing in securely…","Connexion sécurisée…","Iniciando sesión de forma segura…","Sichere Anmeldung…","Entrando com segurança…","Güvenli giriş yapılıyor…","Выполняется безопасный вход…","正在安全登录…","安全にログインしています…","안전하게 로그인하는 중…","सुरक्षित रूप से साइन इन हो रहा है…","Sedang masuk dengan aman…"],"Create an account with a strong password. Email verification is required.":["أنشئ حسابًا بكلمة مرور قوية. يلزم تأكيد البريد الإلكتروني.","Create an account with a strong password. Email verification is required.","Créez un compte avec un mot de passe robuste. La vérification de l’e-mail est obligatoire.","Crea una cuenta con una contraseña segura. Es obligatorio verificar el correo.","Erstellen Sie ein Konto mit einem sicheren Passwort. Eine E-Mail-Bestätigung ist erforderlich.","Crie uma conta com uma senha forte. A verificação de e-mail é obrigatória.","Güçlü bir parolayla hesap oluşturun. E-posta doğrulaması gereklidir.","Создайте аккаунт с надежным паролем. Требуется подтверждение электронной почты.","使用强密码创建账户。必须验证电子邮件。","強力なパスワードでアカウントを作成してください。メール認証が必要です。","강력한 비밀번호로 계정을 만드세요. 이메일 인증이 필요합니다.","मज़बूत पासवर्ड से खाता बनाएँ। ईमेल सत्यापन आवश्यक है।","Buat akun dengan kata sandi yang kuat. Verifikasi email diperlukan."],"Could not reach Neon Auth. Check your connection and try again. If this keeps happening, the authentication service or its browser access settings need attention.":["تعذر الاتصال بخدمة تسجيل الدخول. تحقق من اتصالك وحاول مجددًا. إذا استمرت المشكلة، فقد تحتاج خدمة المصادقة أو إعدادات الوصول من المتصفح إلى الإصلاح.","Could not reach Neon Auth. Check your connection and try again. If this keeps happening, the authentication service or its browser access settings need attention.","Impossible de joindre Neon Auth. Vérifiez votre connexion et réessayez. Si le problème persiste, le service d’authentification ou ses paramètres d’accès navigateur doivent être vérifiés.","No se pudo conectar con Neon Auth. Comprueba tu conexión e inténtalo de nuevo. Si continúa, hay que revisar el servicio de autenticación o el acceso del navegador.","Neon Auth ist nicht erreichbar. Prüfen Sie Ihre Verbindung und versuchen Sie es erneut. Wenn das Problem bleibt, müssen der Authentifizierungsdienst oder seine Browserzugriffseinstellungen geprüft werden.","Não foi possível acessar o Neon Auth. Verifique sua conexão e tente novamente. Se persistir, será necessário revisar o serviço de autenticação ou o acesso do navegador.","Neon Auth bağlantısı kurulamadı. Bağlantınızı kontrol edip tekrar deneyin. Sorun sürerse kimlik doğrulama hizmeti veya tarayıcı erişim ayarları incelenmelidir.","Не удалось подключиться к Neon Auth. Проверьте соединение и повторите попытку. Если проблема сохраняется, проверьте службу аутентификации или настройки доступа браузера.","无法连接 Neon Auth。请检查网络连接并重试。如果问题持续，需要检查身份验证服务或浏览器访问设置。","Neon Authに接続できません。接続を確認して再試行してください。問題が続く場合は認証サービスまたはブラウザーのアクセス設定を確認してください。","Neon Auth에 연결할 수 없습니다. 연결을 확인하고 다시 시도하세요. 문제가 계속되면 인증 서비스 또는 브라우저 액세스 설정을 확인해야 합니다.","Neon Auth से कनेक्ट नहीं हो सका। अपना कनेक्शन जाँचें और फिर प्रयास करें। समस्या बनी रहे तो प्रमाणीकरण सेवा या ब्राउज़र एक्सेस सेटिंग जाँचें।","Tidak dapat terhubung ke Neon Auth. Periksa koneksi Anda dan coba lagi. Jika terus terjadi, layanan autentikasi atau pengaturan akses browser perlu diperiksa."],"Could not reach the email verification service. Check your connection and try again.":["تعذر الاتصال بخدمة التحقق من البريد الإلكتروني. تحقق من اتصالك وحاول مجددًا.","Could not reach the email verification service. Check your connection and try again.","Impossible de joindre le service de vérification de l’e-mail. Vérifiez votre connexion et réessayez.","No se pudo conectar con el servicio de verificación del correo. Comprueba tu conexión e inténtalo de nuevo.","Der E-Mail-Bestätigungsdienst ist nicht erreichbar. Prüfen Sie Ihre Verbindung und versuchen Sie es erneut.","Não foi possível acessar o serviço de verificação de e-mail. Verifique sua conexão e tente novamente.","E-posta doğrulama hizmetine ulaşılamadı. Bağlantınızı kontrol edip tekrar deneyin.","Не удалось подключиться к службе подтверждения почты. Проверьте соединение и повторите попытку.","无法连接电子邮件验证服务。请检查网络连接并重试。","メール認証サービスに接続できません。接続を確認して再試行してください。","이메일 인증 서비스에 연결할 수 없습니다. 연결을 확인하고 다시 시도하세요.","ईमेल सत्यापन सेवा से कनेक्ट नहीं हो सका। अपना कनेक्शन जाँचें और फिर प्रयास करें।","Tidak dapat terhubung ke layanan verifikasi email. Periksa koneksi Anda dan coba lagi."]});
Object.assign(phrases, {"Verify existing email":["تحقق من البريد الحالي","Verify existing email","Vérifier l’e-mail existant","Verificar el correo existente","Vorhandene E-Mail bestätigen","Verificar e-mail existente","Mevcut e-postayı doğrula","Подтвердить существующую почту","验证现有邮箱","既存のメールを確認","기존 이메일 인증","मौजूदा ईमेल सत्यापित करें","Verifikasi email yang sudah ada"],"Resend verification code":["إعادة إرسال رمز التحقق","Resend verification code","Renvoyer le code de vérification","Reenviar código de verificación","Bestätigungscode erneut senden","Reenviar código de verificação","Doğrulama kodunu yeniden gönder","Отправить код повторно","重新发送验证码","確認コードを再送信","인증 코드 다시 보내기","सत्यापन कोड फिर भेजें","Kirim ulang kode verifikasi"],"Enter your email address first.":["أدخل بريدك الإلكتروني أولًا.","Enter your email address first.","Saisissez d’abord votre adresse e-mail.","Primero introduce tu correo electrónico.","Geben Sie zuerst Ihre E-Mail-Adresse ein.","Digite seu e-mail primeiro.","Önce e-posta adresinizi girin.","Сначала введите адрес электронной почты.","请先输入电子邮件地址。","先にメールアドレスを入力してください。","먼저 이메일 주소를 입력하세요.","पहले अपना ईमेल पता दर्ज करें।","Masukkan alamat email terlebih dahulu."],"Your email has not been verified yet. Send a new code below, enter it, and verify once to unlock your account.":["لم يتم تأكيد بريدك بعد. أرسل رمزًا جديدًا بالأسفل، وأدخله ثم أكّد البريد مرة واحدة لفتح حسابك.","Your email has not been verified yet. Send a new code below, enter it, and verify once to unlock your account.","Votre adresse e-mail n’a pas encore été vérifiée. Envoyez un nouveau code ci-dessous, saisissez-le et validez une seule fois pour déverrouiller votre compte.","Tu correo aún no está verificado. Envía un código nuevo abajo, introdúcelo y verifícalo una vez para desbloquear tu cuenta.","Ihre E-Mail wurde noch nicht bestätigt. Senden Sie unten einen neuen Code, geben Sie ihn ein und bestätigen Sie Ihre E-Mail einmalig, um Ihr Konto freizuschalten.","Seu e-mail ainda não foi verificado. Envie um novo código abaixo, digite-o e confirme uma única vez para liberar sua conta.","E-postanız henüz doğrulanmadı. Aşağıdan yeni bir kod gönderin, girin ve hesabınızın kilidini açmak için bir kez doğrulayın.","Ваш адрес электронной почты ещё не подтверждён. Запросите новый код ниже, введите его и подтвердите адрес один раз, чтобы разблокировать аккаунт.","您的电子邮件尚未验证。请在下方发送新验证码，输入并完成一次验证即可解锁账户。","メールアドレスはまだ確認されていません。下から新しいコードを送信して入力し、一度確認するとアカウントが利用可能になります。","이메일이 아직 인증되지 않았습니다. 아래에서 새 코드를 보내고 입력한 뒤 한 번 인증하면 계정이 잠금 해제됩니다.","आपका ईमेल अभी सत्यापित नहीं है। नीचे नया कोड भेजें, उसे दर्ज करें और खाता अनलॉक करने के लिए एक बार सत्यापित करें।","Email Anda belum diverifikasi. Kirim kode baru di bawah, masukkan, lalu verifikasi sekali untuk membuka akun."],"This email still needs its one-time verification. Use Verify existing email to receive a new code, then verify it once.":["ما زال هذا البريد يحتاج إلى تأكيد لمرة واحدة. اضغط «تحقق من البريد الحالي» لاستلام رمز جديد ثم أكّده.","This email still needs its one-time verification. Use Verify existing email to receive a new code, then verify it once.","Cette adresse doit encore être vérifiée une seule fois. Utilisez « Vérifier l’e-mail existant » pour recevoir un nouveau code, puis validez-le.","Este correo todavía necesita una verificación única. Usa «Verificar el correo existente» para recibir un código nuevo y confírmalo.","Diese E-Mail muss noch einmalig bestätigt werden. Wählen Sie „Vorhandene E-Mail bestätigen“, um einen neuen Code zu erhalten und ihn zu bestätigen.","Este e-mail ainda precisa de uma verificação única. Use “Verificar e-mail existente” para receber um novo código e confirme-o.","Bu e-posta için tek seferlik doğrulama gerekiyor. Yeni kod almak için “Mevcut e-postayı doğrula” seçeneğini kullanın ve kodu doğrulayın.","Для этого адреса требуется однократное подтверждение. Нажмите «Подтвердить существующую почту», чтобы получить новый код и подтвердить адрес.","此邮箱仍需完成一次性验证。点击“验证现有邮箱”获取新验证码，然后完成验证。","このメールアドレスは一度だけ確認が必要です。「既存のメールを確認」を選択して新しいコードを受け取り、確認してください。","이 이메일은 한 번 인증해야 합니다. “기존 이메일 인증”을 눌러 새 코드를 받은 다음 인증하세요.","इस ईमेल का एक बार सत्यापन आवश्यक है। नया कोड पाने के लिए “मौजूदा ईमेल सत्यापित करें” चुनें और उसे सत्यापित करें।","Email ini masih memerlukan verifikasi satu kali. Pilih “Verifikasi email yang sudah ada” untuk menerima kode baru, lalu verifikasi."],"A verification code has been sent. Check your inbox and spam folder, then enter it below.":["تم إرسال رمز التحقق. افحص الوارد ومجلد الرسائل غير المرغوب فيها ثم أدخله بالأسفل.","A verification code has been sent. Check your inbox and spam folder, then enter it below.","Un code de vérification a été envoyé. Consultez votre boîte de réception et les courriers indésirables, puis saisissez-le ci-dessous.","Se ha enviado un código de verificación. Revisa tu bandeja de entrada y spam e introdúcelo abajo.","Ein Bestätigungscode wurde gesendet. Prüfen Sie Posteingang und Spam-Ordner und geben Sie ihn unten ein.","Um código de verificação foi enviado. Confira a caixa de entrada e o spam e digite-o abaixo.","Doğrulama kodu gönderildi. Gelen kutunuzu ve spam klasörünü kontrol edip aşağıya girin.","Код подтверждения отправлен. Проверьте входящие и папку со спамом, затем введите его ниже.","验证码已发送。请检查收件箱和垃圾邮件文件夹，然后在下方输入。","確認コードを送信しました。受信トレイと迷惑メールを確認し、下に入力してください。","인증 코드가 전송되었습니다. 받은편지함과 스팸함을 확인한 후 아래에 입력하세요.","सत्यापन कोड भेज दिया गया है। इनबॉक्स और स्पैम फ़ोल्डर देखें, फिर नीचे दर्ज करें।","Kode verifikasi telah dikirim. Periksa kotak masuk dan folder spam, lalu masukkan di bawah."],"Email verified. Signing you in securely…":["تم تأكيد البريد. جارٍ تسجيل الدخول بأمان…","Email verified. Signing you in securely…","E-mail vérifié. Connexion sécurisée en cours…","Correo verificado. Iniciando sesión de forma segura…","E-Mail bestätigt. Sichere Anmeldung läuft…","E-mail verificado. Entrando com segurança…","E-posta doğrulandı. Güvenli giriş yapılıyor…","Почта подтверждена. Выполняется безопасный вход…","邮箱已验证。正在安全登录…","メールを確認しました。安全にログインしています…","이메일이 인증되었습니다. 안전하게 로그인하는 중…","ईमेल सत्यापित हुआ। सुरक्षित रूप से साइन इन हो रहा है…","Email terverifikasi. Sedang masuk dengan aman…"]} );
Object.assign(phrases,{
"Community & private messages":["المجتمع والرسائل الخاصة","Community & private messages"],
"Find Noxbot members, manage friend requests, and message accepted friends. Only verified accounts can use this area.":["ابحث عن أعضاء Noxbot وأدر طلبات الصداقة وتواصل مع أصدقائك المقبولين. هذه المنطقة للحسابات الموثّقة فقط.","Find Noxbot members, manage friend requests, and message accepted friends. Only verified accounts can use this area."],
"My social profile":["ملفي الاجتماعي","My social profile"],"Display name":["اسم العرض","Display name"],"Short bio":["نبذة قصيرة","Short bio"],"Save profile":["حفظ الملف","Save profile"],"Find members":["البحث عن أعضاء","Find members"],"Search by name or @username":["ابحث بالاسم أو @اسم المستخدم","Search by name or @username"],"Search":["بحث","Search"],"Friend requests":["طلبات الصداقة","Friend requests"],"No incoming requests.":["لا توجد طلبات واردة.","No incoming requests."],"Friends":["الأصدقاء","Friends"],"No friends yet.":["لا يوجد أصدقاء بعد.","No friends yet."],"Private chat":["محادثة خاصة","Private chat"],"Choose a friend to open a private conversation.":["اختر صديقًا لفتح محادثة خاصة.","Choose a friend to open a private conversation."],"Write a message…":["اكتب رسالة…","Write a message…"],"Send":["إرسال","Send"],"Block":["حظر","Block"],"Report":["إبلاغ","Report"],"Add friend":["إضافة صديق","Add friend"],"Accept":["قبول","Accept"],"Decline":["رفض","Decline"],
"Notifications":["الإشعارات","Notifications","Notifications","Notificaciones","Benachrichtigungen","Notificações","Bildirimler","Уведомления","通知","通知","알림","सूचनाएँ","Notifikasi"],
"No notifications yet.":["لا توجد إشعارات بعد.","No notifications yet.","Aucune notification pour le moment.","Aún no hay notificaciones.","Noch keine Benachrichtigungen.","Ainda não há notificações.","Henüz bildirim yok.","Пока нет уведомлений.","暂无通知。","通知はまだありません。","아직 알림이 없습니다.","अभी कोई सूचना नहीं है।","Belum ada notifikasi."],
"Mark all read":["تحديد الكل كمقروء","Mark all read","Tout marquer comme lu","Marcar todo como leído","Alle als gelesen markieren","Marcar tudo como lido","Tümünü okundu olarak işaretle","Отметить все как прочитанные","全部标为已读","すべて既読にする","모두 읽음으로 표시","सभी को पढ़ा हुआ चिह्नित करें","Tandai semua telah dibaca"],
"New friend request":["طلب صداقة جديد","New friend request","Nouvelle demande d’ami","Nueva solicitud de amistad","Neue Freundschaftsanfrage","Novo pedido de amizade","Yeni arkadaşlık isteği","Новый запрос в друзья","新的好友请求","新しい友達リクエスト","새 친구 요청","नया मित्र अनुरोध","Permintaan teman baru"],
"Friend request accepted":["تم قبول طلب الصداقة","Friend request accepted","Demande d’ami acceptée","Solicitud de amistad aceptada","Freundschaftsanfrage angenommen","Pedido de amizade aceito","Arkadaşlık isteği kabul edildi","Запрос в друзья принят","好友请求已接受","友達リクエストが承認されました","친구 요청이 수락되었습니다","मित्र अनुरोध स्वीकार किया गया","Permintaan teman diterima"],
"Friend request declined":["تم رفض طلب الصداقة","Friend request declined","Demande d’ami refusée","Solicitud de amistad rechazada","Freundschaftsanfrage abgelehnt","Pedido de amizade recusado","Arkadaşlık isteği reddedildi","Запрос в друзья отклонён","好友请求已拒绝","友達リクエストが拒否されました","친구 요청이 거절되었습니다","मित्र अनुरोध अस्वीकार किया गया","Permintaan teman ditolak"],
"New private message":["رسالة خاصة جديدة","New private message","Nouveau message privé","Nuevo mensaje privado","Neue private Nachricht","Nova mensagem privada","Yeni özel mesaj","Новое личное сообщение","新的私信","新しいプライベートメッセージ","새 비공개 메시지","नया निजी संदेश","Pesan pribadi baru"]
});
Object.assign(phrases,{
"Community & private messages":["المجتمع والرسائل الخاصة","Community & private messages","Communauté et messages privés","Comunidad y mensajes privados","Community und private Nachrichten","Comunidade e mensagens privadas","Topluluk ve özel mesajlar","Сообщество и личные сообщения","社区与私信","コミュニティとプライベートメッセージ","커뮤니티 및 비공개 메시지","समुदाय और निजी संदेश","Komunitas & pesan pribadi"],
"Find Noxbot members, manage friend requests, and message accepted friends. Only verified accounts can use this area.":["ابحث عن أعضاء Noxbot وأدر طلبات الصداقة وتواصل مع أصدقائك المقبولين. هذه المنطقة للحسابات الموثّقة فقط.","Find Noxbot members, manage friend requests, and message accepted friends. Only verified accounts can use this area.","Trouvez des membres Noxbot, gérez les demandes d’amitié et échangez avec vos amis acceptés. Réservé aux comptes vérifiés.","Busca miembros de Noxbot, administra solicitudes de amistad y escribe a tus amigos aceptados. Solo para cuentas verificadas.","Finde Noxbot-Mitglieder, verwalte Freundschaftsanfragen und schreibe bestätigten Freunden. Nur für verifizierte Konten.","Encontre membros do Noxbot, gerencie solicitações de amizade e converse com amigos aceitos. Apenas contas verificadas.","Noxbot üyelerini bul, arkadaşlık isteklerini yönet ve kabul ettiğin arkadaşlarınla mesajlaş. Yalnızca doğrulanmış hesaplar.","Находите участников Noxbot, управляйте запросами в друзья и пишите принятым друзьям. Только для подтверждённых аккаунтов.","查找 Noxbot 成员、管理好友请求并向已接受的好友发送消息。仅限已验证账户使用。","Noxbotメンバーを検索し、友達リクエストを管理し、承認済みの友達にメッセージを送信できます。認証済みアカウントのみ利用できます。","Noxbot 회원을 찾고 친구 요청을 관리하며 수락한 친구에게 메시지를 보낼 수 있습니다. 인증된 계정만 이용할 수 있습니다.","Noxbot सदस्यों को खोजें, मित्र अनुरोध प्रबंधित करें और स्वीकृत मित्रों को संदेश भेजें। केवल सत्यापित खाते इसका उपयोग कर सकते हैं।","Temukan anggota Noxbot, kelola permintaan teman, dan kirim pesan kepada teman yang diterima. Hanya akun terverifikasi yang dapat menggunakan fitur ini."],
"My social profile":["ملفي الاجتماعي","My social profile","Mon profil social","Mi perfil social","Mein soziales Profil","Meu perfil social","Sosyal profilim","Мой социальный профиль","我的社交资料","ソーシャルプロフィール","내 소셜 프로필","मेरी सामाजिक प्रोफ़ाइल","Profil sosial saya"],
"Display name":["اسم العرض","Display name","Nom affiché","Nombre visible","Anzeigename","Nome de exibição","Görünen ad","Отображаемое имя","显示名称","表示名","표시 이름","प्रदर्शित नाम","Nama tampilan"],
"Short bio":["نبذة قصيرة","Short bio","Courte bio","Biografía breve","Kurzbeschreibung","Biografia curta","Kısa biyografi","Краткая биография","简短简介","短い自己紹介","짧은 소개","संक्षिप्त परिचय","Bio singkat"],
"Save profile":["حفظ الملف","Save profile","Enregistrer le profil","Guardar perfil","Profil speichern","Salvar perfil","Profili kaydet","Сохранить профиль","保存资料","プロフィールを保存","프로필 저장","प्रोफ़ाइल सहेजें","Simpan profil"],
"Find members":["البحث عن أعضاء","Find members","Trouver des membres","Buscar miembros","Mitglieder finden","Encontrar membros","Üye bul","Найти участников","查找成员","メンバーを検索","회원 찾기","सदस्य खोजें","Cari anggota"],
"Search by name or @username":["ابحث بالاسم أو @اسم المستخدم","Search by name or @username","Rechercher par nom ou @identifiant","Buscar por nombre o @usuario","Nach Name oder @Benutzername suchen","Pesquisar por nome ou @usuário","Ad veya @kullanıcı adıyla ara","Поиск по имени или @имени","按姓名或@用户名搜索","名前または@ユーザー名で検索","이름 또는 @사용자 이름으로 검색","नाम या @उपयोगकर्ता नाम से खोजें","Cari berdasarkan nama atau @username"],
"Search":["بحث","Search","Rechercher","Buscar","Suchen","Pesquisar","Ara","Поиск","搜索","検索","검색","खोजें","Cari"],
"Friend requests":["طلبات الصداقة","Friend requests","Demandes d’amitié","Solicitudes de amistad","Freundschaftsanfragen","Solicitações de amizade","Arkadaşlık istekleri","Запросы в друзья","好友请求","友達リクエスト","친구 요청","मित्र अनुरोध","Permintaan teman"],
"No incoming requests.":["لا توجد طلبات واردة.","No incoming requests.","Aucune demande reçue.","No hay solicitudes entrantes.","Keine eingehenden Anfragen.","Nenhuma solicitação recebida.","Gelen istek yok.","Входящих запросов нет.","没有收到好友请求。","受信したリクエストはありません。","받은 친구 요청이 없습니다.","कोई अनुरोध प्राप्त नहीं हुआ।","Tidak ada permintaan masuk."],
"Friends":["الأصدقاء","Friends","Amis","Amigos","Freunde","Amigos","Arkadaşlar","Друзья","好友","友達","친구","मित्र","Teman"],
"No friends yet.":["لا يوجد أصدقاء بعد.","No friends yet.","Pas encore d’amis.","Aún no tienes amigos.","Noch keine Freunde.","Você ainda não tem amigos.","Henüz arkadaş yok.","Пока нет друзей.","还没有好友。","まだ友達はいません。","아직 친구가 없습니다.","अभी कोई मित्र नहीं है।","Belum ada teman."],
"Private chat":["محادثة خاصة","Private chat","Discussion privée","Chat privado","Privater Chat","Conversa privada","Özel sohbet","Личный чат","私人聊天","プライベートチャット","비공개 채팅","निजी चैट","Obrolan pribadi"],
"Choose a friend to open a private conversation.":["اختر صديقًا لفتح محادثة خاصة.","Choose a friend to open a private conversation.","Choisissez un ami pour ouvrir une conversation privée.","Elige un amigo para abrir una conversación privada.","Wähle einen Freund für einen privaten Chat.","Escolha um amigo para abrir uma conversa privada.","Özel sohbet açmak için bir arkadaş seç.","Выберите друга, чтобы открыть личный чат.","选择一位好友以开启私人对话。","友達を選択してプライベート会話を開始してください。","친구를 선택해 비공개 대화를 시작하세요.","निजी बातचीत खोलने के लिए मित्र चुनें।","Pilih teman untuk membuka percakapan pribadi."],
"Write a message…":["اكتب رسالة…","Write a message…","Écrire un message…","Escribe un mensaje…","Nachricht schreiben…","Escreva uma mensagem…","Mesaj yaz…","Напишите сообщение…","写消息…","メッセージを書く…","메시지 작성…","संदेश लिखें…","Tulis pesan…"],
"Send":["إرسال","Send","Envoyer","Enviar","Senden","Enviar","Gönder","Отправить","发送","送信","보내기","भेजें","Kirim"],
"Block":["حظر","Block","Bloquer","Bloquear","Blockieren","Bloquear","Engelle","Заблокировать","屏蔽","ブロック","차단","ब्लॉक करें","Blokir"],
"Report":["إبلاغ","Report","Signaler","Denunciar","Melden","Denunciar","Bildir","Пожаловаться","举报","報告","신고","रिपोर्ट करें","Laporkan"],
"Add friend":["إضافة صديق","Add friend","Ajouter un ami","Añadir amigo","Freund hinzufügen","Adicionar amigo","Arkadaş ekle","Добавить в друзья","添加好友","友達を追加","친구 추가","मित्र जोड़ें","Tambah teman"],
"Accept":["قبول","Accept","Accepter","Aceptar","Annehmen","Aceitar","Kabul et","Принять","接受","承認","수락","स्वीकार करें","Terima"],
"Decline":["رفض","Decline","Refuser","Rechazar","Ablehnen","Recusar","Reddet","Отклонить","拒绝","拒否","거절","अस्वीकार करें","Tolak"]
});
Object.assign(phrases,{
"✉ Messages & friends":["✉ الرسائل والأصدقاء","✉ Messages & friends","✉ Messages et amis","✉ Mensajes y amigos","✉ Nachrichten & Freunde","✉ Mensagens e amigos","✉ Mesajlar ve arkadaşlar","✉ Сообщения и друзья","✉ 消息与好友","✉ メッセージと友達","✉ 메시지 및 친구","✉ संदेश और मित्र","✉ Pesan & teman"],
"◉ Private calls":["◉ المكالمات الخاصة","◉ Private calls","◉ Appels privés","◉ Llamadas privadas","◉ Private Anrufe","◉ Chamadas privadas","◉ Özel aramalar","◉ Частные звонки","◉ 私人通话","◉ プライベート通話","◉ 비공개 통화","◉ निजी कॉल","◉ Panggilan pribadi"],
"Private calls":["المكالمات الخاصة","Private calls","Appels privés","Llamadas privadas","Private Anrufe","Chamadas privadas","Özel aramalar","Частные звонки","私人通话","プライベート通話","비공개 통화","निजी कॉल","Panggilan pribadi"],
"Members only · Sign-in required":["للمشتركين المسجلين فقط · يتطلب تسجيل الدخول","Members only · Sign-in required","Membres uniquement · Connexion requise","Solo miembros · Se requiere iniciar sesión","Nur Mitglieder · Anmeldung erforderlich","Somente membros · É necessário entrar","Yalnızca üyeler · Giriş gerekli","Только участники · Требуется вход","仅限成员 · 需要登录","メンバー限定 · ログインが必要","회원 전용 · 로그인 필요","केवल सदस्य · साइन इन आवश्यक","Khusus anggota · Harus masuk"],
"Start a private audio or video call with an accepted Noxbot friend. Invitations are delivered privately, and only the invited account can join. Private call access is checked by the server.":["ابدأ مكالمة صوتية أو مرئية خاصة مع صديق مقبول في Noxbot. تُرسل الدعوات بشكل خاص ولا يمكن الانضمام إلا للحساب المدعو. يتحقق الخادم من صلاحية الدخول.","Start a private audio or video call with an accepted Noxbot friend. Invitations are delivered privately, and only the invited account can join. Private call access is checked by the server.","Lancez un appel audio ou vidéo privé avec un ami Noxbot accepté. Les invitations sont envoyées en privé et seul le compte invité peut rejoindre. L’accès est vérifié par le serveur.","Inicia una llamada privada de audio o vídeo con un amigo aceptado de Noxbot. Las invitaciones se envían en privado y solo puede entrar la cuenta invitada. El servidor verifica el acceso.","Starte einen privaten Audio- oder Videoanruf mit einem bestätigten Noxbot-Freund. Einladungen werden privat gesendet; nur das eingeladene Konto kann teilnehmen. Der Server prüft den Zugriff.","Inicie uma chamada privada de áudio ou vídeo com um amigo aceito no Noxbot. Os convites são enviados em privado e apenas a conta convidada pode entrar. O servidor verifica o acesso.","Kabul edilmiş bir Noxbot arkadaşınla özel sesli veya görüntülü arama başlat. Davetler özel gönderilir ve yalnızca davet edilen hesap katılabilir. Erişimi sunucu denetler.","Начните частный аудио- или видеозвонок с принятым другом Noxbot. Приглашения отправляются лично, присоединиться может только приглашённый аккаунт. Доступ проверяет сервер.","与已接受的 Noxbot 好友发起私人语音或视频通话。邀请将私下发送，只有受邀账户可以加入。服务器会验证访问权限。","承認済みのNoxbotの友達と音声またはビデオのプライベート通話を開始します。招待は非公開で送信され、招待されたアカウントのみ参加できます。アクセスはサーバーで確認されます。","수락한 Noxbot 친구와 비공개 음성 또는 영상 통화를 시작하세요. 초대는 비공개로 전송되며 초대된 계정만 참여할 수 있습니다. 서버가 접근 권한을 확인합니다.","स्वीकृत Noxbot मित्र के साथ निजी ऑडियो या वीडियो कॉल शुरू करें। आमंत्रण निजी रूप से भेजे जाते हैं और केवल आमंत्रित खाता ही जुड़ सकता है। सर्वर पहुंच की जांच करता है।","Mulai panggilan audio atau video pribadi dengan teman Noxbot yang diterima. Undangan dikirim secara pribadi dan hanya akun yang diundang yang dapat bergabung. Akses diperiksa oleh server."],
"Start private video call":["بدء مكالمة فيديو خاصة","Start private video call","Démarrer un appel vidéo privé","Iniciar videollamada privada","Privaten Videoanruf starten","Iniciar chamada de vídeo privada","Özel görüntülü arama başlat","Начать частный видеозвонок","开始私人视频通话","プライベートビデオ通話を開始","비공개 영상 통화 시작","निजी वीडियो कॉल शुरू करें","Mulai panggilan video pribadi"],
"Start private audio call":["بدء مكالمة صوتية خاصة","Start private audio call","Démarrer un appel audio privé","Iniciar llamada de audio privada","Privaten Audioanruf starten","Iniciar chamada de áudio privada","Özel sesli arama başlat","Начать частный аудиозвонок","开始私人语音通话","プライベート音声通話を開始","비공개 음성 통화 시작","निजी ऑडियो कॉल शुरू करें","Mulai panggilan audio pribadi"],
"Find a friend":["البحث عن صديق","Find a friend","Trouver un ami","Buscar un amigo","Freund finden","Encontrar um amigo","Arkadaş bul","Найти друга","查找好友","友達を探す","친구 찾기","मित्र खोजें","Cari teman"],
"Choose an accepted friend in Messages & friends to start a private call.":["اختر صديقًا مقبولًا من قسم الرسائل والأصدقاء لبدء مكالمة خاصة.","Choose an accepted friend in Messages & friends to start a private call.","Choisissez un ami accepté dans Messages et amis pour démarrer un appel privé.","Elige un amigo aceptado en Mensajes y amigos para iniciar una llamada privada.","Wähle unter Nachrichten & Freunde einen bestätigten Freund für einen privaten Anruf.","Escolha um amigo aceito em Mensagens e amigos para iniciar uma chamada privada.","Özel arama başlatmak için Mesajlar ve arkadaşlar bölümünden kabul edilmiş bir arkadaş seçin.","Выберите принятого друга в разделе «Сообщения и друзья», чтобы начать частный звонок.","在“消息与好友”中选择已接受的好友以开始私人通话。","「メッセージと友達」で承認済みの友達を選択してプライベート通話を開始してください。","메시지 및 친구에서 수락한 친구를 선택해 비공개 통화를 시작하세요.","निजी कॉल शुरू करने के लिए संदेश और मित्रों में स्वीकृत मित्र चुनें।","Pilih teman yang diterima di Pesan & teman untuk memulai panggilan pribadi."],
"Close":["إغلاق","Close","Fermer","Cerrar","Schließen","Fechar","Kapat","Закрыть","关闭","閉じる","닫기","बंद करें","Tutup"]
});

Object.assign(phrases,{
"Email & Solana wallet":["البريد الإلكتروني ومحفظة Solana","Email & Solana wallet"],
"Connect a wallet to this verified email profile. Both the email session and a wallet signature are required. Linking does not move funds or enable live trading.":["اربط محفظة بهذا الملف الشخصي بعد توثيق البريد. يتطلب الربط جلسة البريد وتوقيع المحفظة معًا. الربط لا ينقل الأموال ولا يفعّل التداول الحقيقي.","Connect a wallet to this verified email profile. Both the email session and a wallet signature are required. Linking does not move funds or enable live trading."],
"Checking linked wallet…":["جارٍ التحقق من المحفظة المرتبطة…","Checking linked wallet…"],
"Connect Phantom":["ربط Phantom","Connect Phantom"],
"Connect Solflare":["ربط Solflare","Connect Solflare"],
"Connect Backpack":["ربط Backpack","Connect Backpack"]
});
Object.assign(phrases,{
"MY SPACE":["مساحتي","MY SPACE","MON ESPACE","MI ESPACIO","MEIN BEREICH","MEU ESPAÇO","ALANIM","МОЁ ПРОСТРАНСТВО","我的空间","マイスペース","내 공간","मेरा स्थान","RUANG SAYA"],
"Overview":["نظرة عامة","Overview","Aperçu","Resumen","Übersicht","Visão geral","Genel bakış","Обзор","概览","概要","개요","अवलोकन","Ringkasan"],
"Messages & friends":["الرسائل والأصدقاء","Messages & friends","Messages et amis","Mensajes y amigos","Nachrichten & Freunde","Mensagens e amigos","Mesajlar ve arkadaşlar","Сообщения и друзья","消息与好友","メッセージと友達","메시지 및 친구","संदेश और मित्र","Pesan & teman"],
"Video calls":["مكالمات الفيديو","Video calls","Appels vidéo","Videollamadas","Videoanrufe","Chamadas de vídeo","Görüntülü aramalar","Видеозвонки","视频通话","ビデオ通話","영상 통화","वीडियो कॉल","Panggilan video"],
"INVITE":["دعوة","INVITE","INVITER","INVITAR","EINLADEN","CONVIDAR","DAVET ET","ПРИГЛАСИТЬ","邀请","招待","초대","आमंत्रित करें","UNDANG"],
"Invite friends":["ادعُ أصدقاءك","Invite friends","Inviter des amis","Invitar amigos","Freunde einladen","Convidar amigos","Arkadaşlarını davet et","Пригласить друзей","邀请好友","友達を招待","친구 초대","मित्रों को आमंत्रित करें","Undang teman"],
"Share your personal Noxbot link.":["شارك رابط Noxbot الشخصي الخاص بك.","Share your personal Noxbot link.","Partagez votre lien Noxbot personnel.","Comparte tu enlace personal de Noxbot.","Teile deinen persönlichen Noxbot-Link.","Compartilhe seu link pessoal do Noxbot.","Kişisel Noxbot bağlantını paylaş.","Поделитесь личной ссылкой Noxbot.","分享你的 Noxbot 个人链接。","自分専用のNoxbotリンクを共有しましょう。","나만의 Noxbot 링크를 공유하세요.","अपना निजी Noxbot लिंक साझा करें।","Bagikan tautan Noxbot pribadi Anda."],
"Copy referral link":["نسخ رابط الإحالة","Copy referral link","Copier le lien de parrainage","Copiar enlace de referido","Empfehlungslink kopieren","Copiar link de indicação","Davet bağlantısını kopyala","Скопировать реферальную ссылку","复制推荐链接","紹介リンクをコピー","추천 링크 복사","रेफ़रल लिंक कॉपी करें","Salin tautan referral"],
"Your profile link will appear after sign-in.":["سيظهر رابط ملفك بعد تسجيل الدخول.","Your profile link will appear after sign-in."],
"Video call":["مكالمة فيديو","Video call","Appel vidéo","Videollamada","Videoanruf","Chamada de vídeo","Görüntülü ara","Видеозвонок","视频通话","ビデオ通話","영상 통화","वीडियो कॉल","Panggilan video"],
"NOXBOT · CUSTOMER SPACE":["NOXBOT · مساحة العميل","NOXBOT · CUSTOMER SPACE"]
});
Object.assign(phrases,{
"🌐 Open community room":["🌐 غرفة التواصل المباشر للجميع","🌐 Open community room","🌐 Salon communautaire ouvert","🌐 Sala comunitaria abierta","🌐 Offener Gemeinschaftsraum","🌐 Sala comunitária aberta","🌐 Herkese açık topluluk odası","🌐 Открытая общая комната","🌐 公开社区聊天室","🌐 公開コミュニティルーム","🌐 공개 커뮤니티 룸","🌐 खुला सामुदायिक कक्ष","🌐 Ruang komunitas terbuka"],
"Join the shared Noxbot public audio and video room. Visitors can enter without creating an account. Everyone in the room can see and hear the public conversation; keep private information out of public rooms.":["انضم إلى غرفة Noxbot العامة للصوت والفيديو. يمكن للزوار الدخول دون إنشاء حساب. يستطيع جميع الموجودين رؤية وسماع المحادثة العامة؛ لا تشارك معلومات خاصة داخل الغرفة.","Join the shared Noxbot public audio and video room. Visitors can enter without creating an account. Everyone in the room can see and hear the public conversation; keep private information out of public rooms.","Rejoignez le salon public audio et vidéo de Noxbot. Les visiteurs peuvent entrer sans compte. Toute personne présente peut voir et entendre la conversation publique ; ne partagez pas d’informations privées.","Únete a la sala pública de audio y vídeo de Noxbot. Los visitantes pueden entrar sin cuenta. Todos los presentes pueden ver y escuchar la conversación pública; no compartas información privada.","Treten Sie dem öffentlichen Audio- und Videoraum von Noxbot bei. Gäste können ohne Konto teilnehmen. Alle Anwesenden können das öffentliche Gespräch sehen und hören; teilen Sie keine privaten Informationen.","Entre na sala pública de áudio e vídeo do Noxbot. Visitantes podem entrar sem conta. Todos na sala podem ver e ouvir a conversa pública; não compartilhe informações privadas.","Noxbot herkese açık ses ve görüntü odasına katılın. Ziyaretçiler hesap oluşturmadan girebilir. Odadaki herkes genel konuşmayı görebilir ve duyabilir; özel bilgileri paylaşmayın.","Присоединяйтесь к публичной аудио- и видеокомнате Noxbot. Гости могут войти без аккаунта. Все участники видят и слышат общий разговор; не сообщайте личную информацию.","加入 Noxbot 公共音视频房间。访客无需创建账户即可进入。房间内所有人都能看到并听到公开对话；请勿分享私人信息。","Noxbotの公開音声・ビデオルームに参加できます。ゲストはアカウントなしで入室できます。室内の全員が公開会話を見聞きできるため、個人情報を共有しないでください。","Noxbot 공개 음성·영상 공간에 참여하세요. 방문자는 계정 없이 입장할 수 있습니다. 방 안의 모든 사람이 공개 대화를 보고 들을 수 있으므로 개인정보를 공유하지 마세요.","Noxbot के सार्वजनिक ऑडियो और वीडियो कक्ष में शामिल हों। आगंतुक बिना खाता बनाए प्रवेश कर सकते हैं। कमरे में सभी लोग सार्वजनिक बातचीत देख और सुन सकते हैं; निजी जानकारी साझा न करें.","Bergabunglah ke ruang audio dan video publik Noxbot. Pengunjung dapat masuk tanpa akun. Semua orang di ruang dapat melihat dan mendengar percakapan publik; jangan bagikan informasi pribadi."],
"Your display name":["اسم العرض","Your display name"],
"Guest name":["اسم الزائر","Guest name"],
"Join public video room":["دخول غرفة الفيديو العامة","Join public video room"],
"Join public audio room":["دخول غرفة الصوت العامة","Join public audio room"],
"Open to visitors and registered members.":["متاحة للزوار والأعضاء المسجلين.","Open to visitors and registered members."]
});

Object.assign(phrases,{
"Delete account":["حذف الحساب","Delete account","Supprimer le compte","Eliminar cuenta","Konto löschen","Excluir conta","Hesabı sil","Удалить аккаунт","删除账户","アカウントを削除","계정 삭제","खाता हटाएँ","Hapus akun"],
"Permanently remove your Noxbot sign-in, social profile, messages, and simulated trading data. If a Solana wallet is linked, its link to this email account will be removed. Your on-chain assets and wallet-based deposits, withdrawals, and financial ledger records will not be deleted or transferred.":["سيؤدي ذلك إلى حذف تسجيل الدخول والملف الاجتماعي والرسائل وبيانات التداول الافتراضي نهائيًا. إذا كانت محفظة Solana مرتبطة بالحساب فسيُزال ارتباطها بالبريد. لن تُحذف أصولك على الشبكة أو إيداعات وسحوبات وسجلات المحفظة المالية ولن تُنقل.","Permanently remove your Noxbot sign-in, social profile, messages, and simulated trading data. If a Solana wallet is linked, its link to this email account will be removed. Your on-chain assets and wallet-based deposits, withdrawals, and financial ledger records will not be deleted or transferred.","Supprime définitivement votre connexion Noxbot, votre profil social, vos messages et vos données de trading simulé. Le portefeuille Solana lié sera dissocié. Vos actifs sur la blockchain et vos registres financiers liés au portefeuille ne seront ni supprimés ni transférés.","Elimina permanentemente tu acceso a Noxbot, perfil social, mensajes y datos de trading simulado. La cartera Solana vinculada se desvinculará. Tus activos en cadena y registros financieros de la cartera no se eliminarán ni transferirán.","Dadurch werden Ihr Noxbot-Zugang, soziales Profil, Nachrichten und simulierte Handelsdaten dauerhaft gelöscht. Eine verknüpfte Solana-Wallet wird getrennt. On-Chain-Vermögenswerte und walletbezogene Finanzbuchungen werden weder gelöscht noch übertragen.","Remove permanentemente seu acesso ao Noxbot, perfil social, mensagens e dados de negociação simulada. A carteira Solana vinculada será desconectada. Seus ativos on-chain e registros financeiros da carteira não serão excluídos nem transferidos.","Noxbot girişiniz, sosyal profiliniz, mesajlarınız ve sanal işlem verileriniz kalıcı olarak silinir. Bağlı Solana cüzdanının bağlantısı kaldırılır. Zincir üstü varlıklarınız ve cüzdan finans kayıtlarınız silinmez veya aktarılmaz.","Ваш вход в Noxbot, социальный профиль, сообщения и данные симуляции будут удалены безвозвратно. Привязанный кошелёк Solana будет отвязан. Активы в блокчейне и финансовые записи кошелька не удаляются и не переводятся.","永久删除您的 Noxbot 登录、社交资料、消息和模拟交易数据。已关联的 Solana 钱包将解除绑定。链上资产及钱包财务记录不会被删除或转移。","Noxbotへのログイン、ソーシャルプロフィール、メッセージ、模擬取引データを完全に削除します。接続済みのSolanaウォレットは解除されます。オンチェーン資産やウォレットの金融記録は削除・移転されません。","Noxbot 로그인, 소셜 프로필, 메시지 및 모의 거래 데이터가 영구 삭제됩니다. 연결된 Solana 지갑은 연결 해제됩니다. 온체인 자산과 지갑 금융 기록은 삭제되거나 이전되지 않습니다.","आपका Noxbot लॉगिन, सामाजिक प्रोफ़ाइल, संदेश और सिम्युलेटेड ट्रेडिंग डेटा स्थायी रूप से हट जाएगा। जुड़ा Solana वॉलेट अलग कर दिया जाएगा। ऑन-चेन संपत्तियाँ और वॉलेट वित्तीय रिकॉर्ड हटाए या स्थानांतरित नहीं होंगे।","Hapus login Noxbot, profil sosial, pesan, dan data perdagangan simulasi secara permanen. Dompet Solana yang terhubung akan dilepas. Aset on-chain dan catatan keuangan dompet tidak akan dihapus atau dipindahkan."],
"Delete my account":["حذف حسابي","Delete my account","Supprimer mon compte","Eliminar mi cuenta","Mein Konto löschen","Excluir minha conta","Hesabımı sil","Удалить мой аккаунт","删除我的账户","アカウントを削除","내 계정 삭제","मेरा खाता हटाएँ","Hapus akun saya"],
"Email address":["البريد الإلكتروني","Email address","Adresse e-mail","Correo electrónico","E-Mail-Adresse","Endereço de e-mail","E-posta adresi","Адрес электронной почты","电子邮件地址","メールアドレス","이메일 주소","ईमेल पता","Alamat email"],
"Current password":["كلمة المرور الحالية","Current password","Mot de passe actuel","Contraseña actual","Aktuelles Passwort","Senha atual","Mevcut parola","Текущий пароль","当前密码","現在のパスワード","현재 비밀번호","वर्तमान पासवर्ड","Kata sandi saat ini"],
"Type DELETE to confirm":["اكتب DELETE للتأكيد","Type DELETE to confirm","Tapez DELETE pour confirmer","Escribe DELETE para confirmar","Geben Sie DELETE zur Bestätigung ein","Digite DELETE para confirmar","Onaylamak için DELETE yazın","Введите DELETE для подтверждения","输入 DELETE 以确认","確認するには DELETE と入力","확인하려면 DELETE 입력","पुष्टि के लिए DELETE लिखें","Ketik DELETE untuk mengonfirmasi"],
"This action cannot be undone.":["لا يمكن التراجع عن هذا الإجراء.","This action cannot be undone.","Cette action est irréversible.","Esta acción no se puede deshacer.","Diese Aktion kann nicht rückgängig gemacht werden.","Esta ação não pode ser desfeita.","Bu işlem geri alınamaz.","Это действие нельзя отменить.","此操作无法撤销。","この操作は元に戻せません。","이 작업은 되돌릴 수 없습니다.","यह कार्रवाई पूर्ववत नहीं की जा सकती।","Tindakan ini tidak dapat dibatalkan."],
"Cancel":["إلغاء","Cancel","Annuler","Cancelar","Abbrechen","Cancelar","İptal","Отмена","取消","キャンセル","취소","रद्द करें","Batal"],
"Permanently delete account":["حذف الحساب نهائيًا","Permanently delete account","Supprimer définitivement le compte","Eliminar cuenta permanentemente","Konto dauerhaft löschen","Excluir conta permanentemente","Hesabı kalıcı olarak sil","Удалить аккаунт навсегда","永久删除账户","アカウントを完全に削除","계정 영구 삭제","खाता स्थायी रूप से हटाएँ","Hapus akun secara permanen"]
});
const select=document.getElementById("accountLanguage");
let current="en";
function translateText(value,lang){const item=phrases[value];return item?(Array.isArray(item)?(item[langs.indexOf(lang)]||item[1]):(lang==="ar"?item:value)):value;}
const originals=new WeakMap();
const originalAttributes=new WeakMap();
function walk(node,lang){
 if(node.nodeType===Node.TEXT_NODE){let original=originals.get(node);if(original===undefined){original=node.nodeValue;originals.set(node,original);}const trimmed=original.trim();if(!trimmed)return;const translated=translateText(trimmed,lang);node.nodeValue=original.replace(trimmed,translated);return;}
 if(node.nodeType===Node.ELEMENT_NODE){
  if(node.tagName==="SCRIPT"||node.tagName==="STYLE"||node===select)return;
  let attrs=originalAttributes.get(node);if(!attrs){attrs={};for(const key of ["placeholder","title","aria-label"]){if(node.hasAttribute(key))attrs[key]=node.getAttribute(key);}originalAttributes.set(node,attrs);}
  for(const [key,value] of Object.entries(attrs)){const translated=translateText(value,lang);if(node.getAttribute(key)!==translated)node.setAttribute(key,translated);}
  for(const child of node.childNodes)walk(child,lang);
 }
}
function apply(lang){current=langs.includes(lang)?lang:"en";try{localStorage.setItem("noxbot-language",current);}catch{};document.documentElement.lang=current;document.documentElement.dir=current==="ar"?"rtl":"ltr";document.body.dataset.language=current;walk(document.body,current);select.value=current;}
select.value=localStorage.getItem("noxbot-language")||"ar";apply(select.value);select.addEventListener("change",()=>apply(select.value));
const observer=new MutationObserver(records=>{for(const record of records){if(record.type==="characterData"){const node=record.target;const original=originals.get(node);if(original!==undefined){const translated=translateText(original.trim(),current);if(node.nodeValue!==original.replace(original.trim(),translated))node.nodeValue=original.replace(original.trim(),translated);}}else for(const node of record.addedNodes)walk(node,current);}});
observer.observe(document.body,{subtree:true,childList:true,characterData:true});
window.NoxAccountI18n={setLanguage:apply,getLanguage:()=>current};
})();
</script>
<style id="nox-global-menu-style">
.nox-home-global-menu{position:fixed;z-index:99999;left:0;top:50%;bottom:auto;transform:translateY(-50%);display:flex;align-items:center;gap:8px;direction:ltr}
.nox-home-global-menu>button{width:52px;height:62px;padding:0;border:1px solid rgba(75,154,192,.9);border-left:0;border-radius:0 14px 14px 0;background:linear-gradient(160deg,#123b59,#07192a);color:#e9faff;font-size:23px;box-shadow:0 0 18px rgba(34,211,238,.38),0 10px 28px #0007;cursor:pointer}
.nox-home-global-menu-panel{display:none;min-width:min(360px,calc(100vw - 96px));max-width:calc(100vw - 96px);max-height:min(78vh,720px);overflow:auto;padding:10px;border:1px solid rgba(125,211,252,.45);border-radius:16px;background:rgba(5,17,32,.96);box-shadow:0 18px 45px #000b;backdrop-filter:blur(20px);-webkit-backdrop-filter:blur(20px)}
.nox-home-global-menu.is-open .nox-home-global-menu-panel{display:grid;gap:7px}
.nox-home-global-menu-panel a{display:flex;align-items:center;padding:10px 12px;border-radius:9px;background:#122b43;color:#e8f7ff;text-decoration:none;font-weight:750;font-size:13px}
.nox-home-global-menu-panel a:hover{background:#1a4967}
.nox-home-global-menu-panel .top-feature-nav{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:7px;margin:0}
.nox-home-global-menu-panel .top-feature-nav button{padding:9px 8px;font-size:12px}
.nox-home-global-menu-panel .language-control{display:flex;align-items:center;gap:7px;flex-wrap:wrap}
.nox-home-global-menu-panel .language-control>a{flex:1;justify-content:center;padding:9px 7px;font-size:12px}
.nox-home-global-menu-panel .language-orb{width:38px;height:38px;min-width:38px}
.nox-public-tools{display:grid;gap:9px;width:100%;max-width:360px;margin-top:8px}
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
@media(max-width:600px){.nox-home-global-menu{left:0;top:50%;bottom:auto;transform:translateY(-50%)}.nox-home-global-menu>button{width:48px;height:58px}.nox-home-global-menu-panel{min-width:min(290px,calc(100vw - 64px));max-width:calc(100vw - 64px)}}
</style>
<aside class="nox-home-global-menu" id="noxGlobalMenu" aria-label="التنقل الرئيسي">
<button id="noxGlobalMenuButton" type="button" aria-label="فتح القوائم والاختصارات" aria-expanded="false" title="القوائم والاختصارات">☰</button>
<nav class="nox-home-global-menu-panel" aria-label="القوائم والاختصارات">
<a href="/">⌂ الصفحة الرئيسية</a><a href="/account">👤 منطقة العميل</a><a href="/collective">🔗 ربط المحفظة</a><a href="/owner">🛡️ صفحة المالك</a><a id="noxAccountSessionAction" href="/account" style="background:linear-gradient(100deg,#0b795d,#075985);border:1px solid rgba(103,232,249,.35)">تسجيل الدخول</a>
<div class="nox-public-tools">
<section class="nox-public-tool" id="market-hours"><h4>🕒 نبض الأسواق العالمي — UTC</h4><div id="noxMarketClock" style="font-size:19px;font-weight:850;text-align:center;margin:4px 0 8px;font-variant-numeric:tabular-nums">--:--:-- UTC</div><div class="nox-market-sessions" id="noxMarketSessions"></div><small>مواعيد الجلسات تقريبية بتوقيت UTC وقد تتغير مع التوقيت الصيفي والعطلات.</small></section>
<section class="nox-public-tool" id="crypto-bubbles"><h4>🫧 فقاعات السوق — حركة العملات خلال 24 ساعة</h4><div class="nox-crypto-bubbles" id="noxCryptoBubbles"></div><small id="noxCryptoBubblesFoot">جاري تحميل أسعار السوق…</small></section>
</div></nav></aside>
<script>(()=>{const header=document.querySelector("header.top"),panel=document.querySelector(".nox-home-global-menu-panel");if(!header||!panel)return;const features=header.querySelector(".top-feature-nav"),language=header.querySelector(".language-control");if(features)panel.append(features);if(language)panel.append(language);})();</script>
<script>(()=>{const menu=document.getElementById("noxGlobalMenu"),button=document.getElementById("noxGlobalMenuButton"),sessionAction=document.getElementById("noxAccountSessionAction");if(!menu||!button)return;const syncSessionAction=()=>{const owner=Boolean(sessionStorage.getItem("sol_admin_pass")),customer=localStorage.getItem("noxbot_customer_signed_in")==="1";if(sessionAction){sessionAction.textContent=owner?"تسجيل خروج المالك":customer?"تسجيل خروج العميل":"تسجيل الدخول";sessionAction.href=owner?"/owner?logout=1":customer?"/account?logout=1":"/account";}};syncSessionAction();window.addEventListener("storage",syncSessionAction);window.addEventListener("noxbot-auth-changed",syncSessionAction);button.addEventListener("click",()=>{const open=menu.classList.toggle("is-open");button.setAttribute("aria-expanded",String(open));});document.addEventListener("keydown",event=>{if(event.key==="Escape"){menu.classList.remove("is-open");button.setAttribute("aria-expanded","false");}});const clock=document.getElementById("noxMarketClock"),sessionsRoot=document.getElementById("noxMarketSessions"),bubbles=document.getElementById("noxCryptoBubbles"),foot=document.getElementById("noxCryptoBubblesFoot");const sessions=[["سيدني",22,7],["طوكيو",0,9],["لندن",8,17],["نيويورك",13,22]];const tick=()=>{const n=new Date(),h=n.getUTCHours();clock.textContent=[h,n.getUTCMinutes(),n.getUTCSeconds()].map(v=>String(v).padStart(2,"0")).join(":")+" UTC";sessionsRoot.replaceChildren();for(const [name,start,end] of sessions){const open=start<end?h>=start&&h<end:h>=start||h<end;const item=document.createElement("div");item.className="nox-market-session "+(open?"open":"closed");const label=document.createElement("span"),state=document.createElement("strong");label.textContent=name;state.textContent=open?"مفتوح":"مغلق";item.append(label,state);sessionsRoot.append(item);}};tick();setInterval(tick,1000);const load=async()=>{try{const res=await fetch("https://api.coingecko.com/api/v3/coins/markets?vs_currency=usd&ids=bitcoin,ethereum,solana,binancecoin,ripple,dogecoin,cardano,chainlink&price_change_percentage=24h",{cache:"no-store"});if(!res.ok)throw new Error("market feed unavailable");const rows=await res.json();bubbles.replaceChildren();for(const coin of rows){const card=document.createElement("div");card.className="nox-crypto-bubble";const name=document.createElement("strong"),price=document.createElement("span"),move=document.createElement("em"),change=Number(coin.price_change_percentage_24h||0);name.textContent=String(coin.symbol||"").toUpperCase();price.textContent=Number(coin.current_price).toLocaleString("en-US",{style:"currency",currency:"USD",maximumFractionDigits:coin.current_price<1?5:2});move.className=change>=0?"up":"down";move.textContent=(change>=0?"+":"")+change.toFixed(2)+"%";card.append(name,price,move);bubbles.append(card);}foot.textContent="تحديث دوري كل 60 ثانية • تغير السعر خلال 24 ساعة";}catch{foot.textContent="تعذر تحميل بيانات العملات حاليًا؛ أعد المحاولة لاحقًا.";}};load();setInterval(load,60000);})();</script></body>
<script src="/diagnostics.js?v=20261224-audit-2"></script>
</html>`;
export const PUBLIC_COMMUNITY_PAGE = `<!doctype html>
<html lang="ar" dir="rtl">
<head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><meta name="theme-color" content="#07101e"><title>Noxbot | غرفة التواصل المباشر للجميع</title>
<style>
:root{color-scheme:dark;--bg:#07101e;--line:#285579;--muted:#9aadc5;--text:#f3f7ff}
*{box-sizing:border-box}body{margin:0;min-height:100vh;padding:clamp(12px,3vw,28px);background:radial-gradient(circle at 85% 0%,#123b59 0,transparent 38%),linear-gradient(145deg,#07101e,#091a2b);color:var(--text);font:15px/1.7 system-ui,-apple-system,"Segoe UI",sans-serif}
main{width:min(1120px,100%);margin:auto}.top{display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap;margin-bottom:18px}.brand{font-weight:900;font-size:22px}.nav{display:flex;gap:8px;flex-wrap:wrap}a,button{font:inherit}a{color:#9ddfff;text-decoration:none}.nav a{padding:9px 13px;border:1px solid #285579;border-radius:11px;background:#10243a;font-weight:800}
.card{border:1px solid var(--line);border-radius:20px;padding:clamp(15px,3vw,26px);background:linear-gradient(145deg,rgba(17,43,68,.98),rgba(8,20,35,.99));box-shadow:0 20px 65px #0005}
h1{font-size:clamp(23px,4vw,34px);margin:0 0 5px}p{color:var(--muted);margin:6px 0 16px}.eyebrow{color:#6ee7d0;font-weight:800;font-size:12px;letter-spacing:.08em}
label{display:block;color:var(--muted);font-size:13px;margin:14px 0 5px}input{width:min(420px,100%);padding:12px;border:1px solid #2c526e;border-radius:11px;background:#091423;color:white;font:inherit}
.actions{display:flex;gap:10px;flex-wrap:wrap;margin-top:14px}button{border:1px solid #2d9bc3;border-radius:11px;padding:12px 17px;background:linear-gradient(110deg,#20b8e8,#168eaa);color:#03111b;font-weight:850;cursor:pointer}button.secondary{background:#172a42;color:var(--text);border-color:#38536d}
.status{padding:12px;border:1px solid #29445e;border-radius:11px;background:#091423;color:var(--muted);margin-top:13px}.status.error{border-color:#7d3445;color:#ffb6c2}.status.success{border-color:#176b58;color:#9df2d5}
#publicCallFrameWrap{margin-top:16px}#publicCallMount{width:100%;height:min(72vh,780px);min-height:420px;border:1px solid #28506b;border-radius:14px;overflow:hidden;background:#050b13}#publicCallMount iframe{width:100%;height:100%;min-height:420px;border:0;display:block}
.note{font-size:12px;color:#91a8c1;margin-top:13px}@media(max-width:600px){.top{align-items:flex-start}.nav{width:100%}.nav a{flex:1;text-align:center}#publicCallMount{min-height:380px;height:68vh}}
</style></head><body><main>
<header class="top"><div class="brand">⚡ NOXBOT</div><nav class="nav"><a href="/">الرئيسية</a><a href="/account">تسجيل الدخول / حسابي</a></nav></header>
<section class="card"><div class="eyebrow">PUBLIC COMMUNITY • SFU</div>
<h1>🌐 غرفة التواصل المباشر للجميع</h1>
<p>انضم إلى غرفة Noxbot العامة للصوت والفيديو مباشرةً دون إنشاء حساب أو تسجيل الدخول. هذه غرفة عامة؛ لا تشارك معلومات خاصة أو حساسة داخلها.</p>
<label for="publicCallName">الاسم الظاهر للمشاركين</label><input id="publicCallName" maxlength="32" autocomplete="nickname" placeholder="اكتب اسم العرض (اختياري)">
<div class="actions"><button id="joinPublicVideo" type="button">🎥 دخول بالصوت والفيديو</button><button id="joinPublicAudio" class="secondary" type="button">🎙️ دخول صوتي فقط</button></div>
<div id="publicCallStatus" class="status" role="status" aria-live="polite">الغرفة العامة متاحة للزوار والأعضاء دون تسجيل دخول.</div>
<div id="publicCallFrameWrap" hidden><div class="actions"><button id="leavePublicCall" class="secondary" type="button">مغادرة الغرفة</button></div><div id="publicCallMount"></div></div>
<div class="note">المكالمات الخاصة بين الأعضاء تبقى منفصلة وتتطلب تسجيل الدخول والتحقق من الصلاحية.</div></section></main>
<script>
let publicRoomFrame=null;
async function openPublicCall(callType){
 const rawName=document.getElementById("publicCallName").value.trim()||"Noxbot Guest";
 const name=rawName.replace(/[<>\\u0000-\\u001f]/g,"").slice(0,32)||"Noxbot Guest";
 const status=document.getElementById("publicCallStatus"),wrap=document.getElementById("publicCallFrameWrap"),mount=document.getElementById("publicCallMount");
 wrap.hidden=false;mount.replaceChildren();status.textContent="جارٍ فتح الغرفة العامة…";status.className="status";
 const params=new URLSearchParams({room:"noxbot-public-community",roomPassword:"0",name,avatar:"0",audio:"1",video:callType==="video"?"1":"0",screen:"0",chat:"1",hide:"0",notify:"1",noiseSuppression:"1",duration:"unlimited"});
 const frame=document.createElement("iframe");frame.title="غرفة Noxbot العامة للصوت والفيديو";
 frame.allow="camera; microphone; speaker-selection; display-capture; fullscreen; autoplay; picture-in-picture";frame.allowFullscreen=true;
 frame.referrerPolicy="strict-origin-when-cross-origin";frame.loading="eager";
 frame.style.cssText="display:block;width:100%;height:100%;min-height:420px;border:0;background:#050b13";
 frame.src="https://sfu.mirotalk.com/join?"+params.toString();
 frame.addEventListener("load",()=>{status.textContent="تم تحميل واجهة الغرفة. اسمح للمتصفح باستخدام الميكروفون أو الكاميرا للانضمام.";status.className="status success";},{once:true});
 publicRoomFrame=frame;mount.append(frame);
}
document.getElementById("joinPublicVideo").addEventListener("click",()=>openPublicCall("video"));
document.getElementById("joinPublicAudio").addEventListener("click",()=>openPublicCall("audio"));
document.getElementById("leavePublicCall").addEventListener("click",()=>{if(publicRoomFrame){publicRoomFrame.src="about:blank";publicRoomFrame.remove();publicRoomFrame=null;}document.getElementById("publicCallFrameWrap").hidden=true;const status=document.getElementById("publicCallStatus");status.textContent="غادرت الغرفة العامة.";status.className="status";});</script></body><script src="/diagnostics.js?v=20261224-audit-2"></script>
</html>`;
