export const COLLECTIVE_PAGE = `<!doctype html>
<html lang="en" dir="ltr">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<meta name="theme-color" content="#08111f">
<title>Noxbot | Collective Pool</title>
<style>
:root{color-scheme:dark;--bg:#07101e;--panel:#101d31;--line:#263b56;--muted:#9aadc5;--text:#f3f7ff;--accent:#28b5ee;--good:#20c997;--bad:#ff647c;--glow:rgba(40,181,238,.16)}
*{box-sizing:border-box}body{margin:0;background:radial-gradient(circle at 85% 0%,#12304a 0,transparent 36%),var(--bg);color:var(--text);font:15px/1.65 system-ui,-apple-system,"Segoe UI",sans-serif;padding:24px 14px}
main{width:min(900px,100%);margin:auto}.top{display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap;margin-bottom:20px}.brand{font-weight:800;font-size:22px}.pill{border:1px solid var(--line);border-radius:99px;padding:5px 11px;color:var(--muted);font-size:12px}
.grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:14px}.card{background:linear-gradient(145deg,rgba(22,39,62,.96),rgba(12,24,41,.97));border:1px solid var(--line);border-radius:20px;padding:20px;min-width:0;box-shadow:0 14px 38px rgba(0,0,0,.16)}.wide{grid-column:1/-1}h1{font-size:24px;margin:0 0 6px}h2{font-size:17px;margin:0 0 12px}p{margin:6px 0;color:var(--muted)}.stats{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:9px;margin-top:14px}.stat{background:#091423;border:1px solid #1e3048;border-radius:12px;padding:12px;min-width:0}.stat span{display:block;color:var(--muted);font-size:12px}.stat b{display:block;font-size:18px;overflow-wrap:anywhere;margin-top:4px}.address{overflow-wrap:anywhere;direction:ltr;text-align:left;color:#b8dfff;font:12px/1.8 ui-monospace,monospace;padding:14px;background:#071321;border:1px solid #203b59;border-radius:12px;margin:10px 0;user-select:all}.wallet-actions{display:flex;gap:10px;flex-wrap:wrap}.wallet-actions a{display:inline-flex;align-items:center;justify-content:center;padding:11px 15px;border-radius:10px;background:#142b45;border:1px solid #294866;color:#bfeaff;text-decoration:none;font-weight:700}
button,input{width:100%;border-radius:10px;padding:12px;border:1px solid var(--line);font:inherit}button{background:var(--accent);color:white;font-weight:700;cursor:pointer;margin-top:8px}button.secondary{background:#1a2b42}button:disabled{opacity:.45;cursor:not-allowed}input{background:#091423;color:var(--text);margin:6px 0}button:focus-visible,input:focus-visible{outline:2px solid #7dd3fc;outline-offset:2px}
.row{display:grid;grid-template-columns:1fr 1fr;gap:10px}.notice{padding:12px;border-radius:10px;background:#0a1727;border:1px solid var(--line);color:var(--muted);white-space:pre-wrap;overflow-wrap:anywhere;margin-top:12px}.notice.error{border-color:#7d3445;color:#ffb6c2}.notice.success{border-color:#176b58;color:#9df2d5}.hidden{display:none!important}#history{max-height:260px;overflow:auto}.history-row{padding:9px 2px;border-bottom:1px solid #203149;font-size:13px;overflow-wrap:anywhere}.muted{color:var(--muted)}.section-hint{font-size:13px;color:var(--muted);margin-top:8px}@media(max-width:820px){body{padding:14px 10px}.grid{grid-template-columns:1fr}.wide{grid-column:auto}.stats{grid-template-columns:repeat(2,minmax(0,1fr))}.row{grid-template-columns:1fr}.card{padding:14px}h1{font-size:21px}}

/* Refined responsive layout and automatic-deposit status */
:root{--accent:#38bdf8;--good:#34d399;--line:#29415f;--muted:#a8b8ce;--panel:#0d1a2c}
body{padding:clamp(12px,3vw,30px) 14px;background:radial-gradient(ellipse at 80% -10%,rgba(14,165,233,.18),transparent 42%),radial-gradient(ellipse at 5% 20%,rgba(16,185,129,.09),transparent 35%),#050b16}
main{width:min(1040px,100%)}.top{position:sticky;top:8px;z-index:5;padding:12px 15px;border:1px solid rgba(125,211,252,.13);border-radius:16px;background:rgba(7,16,30,.86);backdrop-filter:blur(18px)}
.card{background:linear-gradient(145deg,rgba(17,34,56,.96),rgba(9,19,34,.98));border-color:rgba(125,169,210,.17);box-shadow:0 18px 50px rgba(0,0,0,.22);border-radius:18px}
.card h1{letter-spacing:-.03em}.card h2{letter-spacing:-.015em}.stats{gap:10px}.stat{background:linear-gradient(145deg,#0b192b,#091321);border-color:rgba(125,169,210,.14);padding:13px}.stat b{font-variant-numeric:tabular-nums}
button,.wallet-actions a{min-height:44px;transition:transform .16s ease,border-color .16s ease,filter .16s ease}button:hover,.wallet-actions a:hover{filter:brightness(1.1);transform:translateY(-1px)}button:active{transform:translateY(0)}
input{min-height:46px}.address{border-radius:13px}.wallet-actions{display:grid;grid-template-columns:repeat(3,minmax(0,1fr))}.wallet-actions>*{width:100%;text-align:center}
.deposit-monitor{display:grid;gap:9px;padding:15px;border:1px solid rgba(52,211,153,.25);border-radius:14px;background:linear-gradient(135deg,rgba(16,185,129,.10),rgba(56,189,248,.06))}.monitor-line{display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap}.monitor-live{color:#86efac;font-weight:800}.monitor-off{color:#fbbf24;font-weight:800}.monitor-help{font-size:13px;color:var(--muted)}
.history-row{display:flex;align-items:center;justify-content:space-between;gap:12px}.history-row a{color:#7dd3fc;text-decoration:none;font-weight:700;white-space:nowrap}.history-row a:hover{text-decoration:underline}
@media(max-width:620px){body{padding:10px 8px}.top{top:4px;padding:10px 12px}.brand{font-size:18px}.card{padding:14px}.stats{grid-template-columns:repeat(2,minmax(0,1fr))}.stat{padding:10px}.stat b{font-size:16px}.wallet-actions{grid-template-columns:1fr}.history-row{align-items:flex-start;flex-direction:column;gap:4px}}
@media(prefers-reduced-motion:reduce){*,*::before,*::after{scroll-behavior:auto!important;transition:none!important;animation:none!important}}

/* Noxbot subscription area — polished responsive dashboard */
:root{--accent:#42d6bd;--good:#35d39a;--line:rgba(139,178,215,.20);--muted:#a9bbd1;--bg:#060d19}
body{font-family:Inter,system-ui,-apple-system,"Segoe UI",sans-serif;letter-spacing:-.01em}
main{width:min(1120px,100%)}
.top{border-radius:18px;background:rgba(7,16,30,.88);border-color:rgba(125,211,252,.20);box-shadow:0 14px 40px rgba(0,0,0,.22)}
.brand{font-size:20px;letter-spacing:.02em}
.grid{gap:16px}
.card{position:relative;overflow:hidden;border-radius:21px;padding:clamp(17px,2.3vw,25px);background:linear-gradient(145deg,rgba(19,37,61,.97),rgba(8,19,34,.99));border-color:rgba(125,169,210,.20);box-shadow:0 18px 48px rgba(0,0,0,.22);transition:transform .18s ease,border-color .18s ease}
.card:hover{border-color:rgba(56,189,248,.34)}
.card h1{font-size:clamp(23px,3vw,32px);line-height:1.3}
.card h2{font-size:18px;margin-bottom:15px}
.card p{line-height:1.9}
.stats{gap:11px}
.stat{border-radius:14px;padding:14px;background:linear-gradient(145deg,rgba(7,22,39,.96),rgba(9,18,32,.96));border-color:rgba(125,169,210,.16)}
.stat span{font-size:11px;letter-spacing:.01em}
.stat b{font-size:clamp(15px,2vw,19px);line-height:1.55}
.address{border-radius:14px;padding:15px;background:#06111f;border-color:rgba(56,189,248,.22);font-size:12px}
button,.wallet-actions a{border-radius:12px;min-height:46px;font-weight:800;box-shadow:0 5px 16px rgba(0,0,0,.12)}
button:not(.secondary){background:linear-gradient(135deg,#1ebd9e,#269ed2);color:#031b20}
button.secondary,.wallet-actions a{background:rgba(148,163,184,.08);border-color:rgba(148,163,184,.20);color:#d8efff}
input{border-radius:12px;padding:13px;background:#071321;border-color:rgba(125,169,210,.22)}
.deposit-monitor{border-radius:16px;padding:17px;background:linear-gradient(135deg,rgba(16,185,129,.12),rgba(56,189,248,.07));border-color:rgba(52,211,153,.24)}
.notice{border-radius:13px;line-height:1.8}
#history{max-height:340px}
.history-row{padding:12px 4px;border-color:rgba(125,169,210,.14)}
.pill{background:rgba(56,189,248,.08);border-color:rgba(56,189,248,.22);color:#bfeaff}
@media(max-width:620px){body{padding:9px 8px}.top{border-radius:14px}.brand{font-size:17px}.grid{gap:11px}.card{padding:15px;border-radius:17px}.stats{gap:8px}.stat{padding:11px}.wallet-actions{grid-template-columns:1fr}.history-row{padding:10px 2px}}
 
/* First-visit deposit and withdrawal guide */
.guide-open{border:1px solid rgba(56,189,248,.38);background:rgba(56,189,248,.12);color:#d8f4ff;border-radius:11px;padding:9px 13px;font:inherit;font-weight:700;cursor:pointer}
.guide-overlay{position:fixed;inset:0;z-index:10000;display:none;align-items:center;justify-content:center;padding:16px;background:rgba(2,6,15,.82);backdrop-filter:blur(8px)}
.guide-overlay.is-open{display:flex}
.guide-dialog{width:min(680px,100%);max-height:min(88vh,850px);overflow:auto;background:linear-gradient(155deg,#13243a,#091525);border:1px solid rgba(94,174,220,.3);border-radius:20px;padding:22px;box-shadow:0 24px 80px rgba(0,0,0,.5)}
.guide-dialog h2{margin:0 0 8px;font-size:22px}.guide-dialog h3{margin:16px 0 6px;font-size:16px;color:#8bdcff}
.guide-dialog p,.guide-dialog li{color:#c5d4e8;line-height:1.8}.guide-dialog ol{padding-right:22px;margin:6px 0}
.guide-warning{padding:12px 14px;border:1px solid rgba(251,191,36,.35);background:rgba(120,75,10,.16);border-radius:12px;color:#ffe3a1;font-weight:700;margin:14px 0}
.guide-actions{display:flex;gap:10px;flex-wrap:wrap;margin-top:18px}.guide-actions button{min-height:43px}
.guide-close{background:linear-gradient(110deg,#38bdf8,#0ea5e9);color:#031827;border:0;border-radius:11px;padding:10px 18px;font:inherit;font-weight:800;cursor:pointer}
.guide-later{background:transparent;color:#d5e3f4;border:1px solid #38516d;border-radius:11px;padding:10px 18px;font:inherit;cursor:pointer}
@media(max-width:620px){.guide-dialog{padding:17px;border-radius:16px}.guide-dialog h2{font-size:19px}.guide-open{padding:8px 10px;font-size:13px}}

/* Simple deposit and withdrawal shortcuts */
.pool-quick-actions{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px;margin:18px 0 4px}.quick-action{display:flex;flex-direction:column;align-items:flex-start;justify-content:center;gap:3px;min-height:88px;padding:14px 17px;text-align:left;border:1px solid rgba(56,189,248,.28);border-radius:15px;background:linear-gradient(135deg,rgba(16,185,129,.18),rgba(56,189,248,.10));color:#e7fbff}.quick-action>span{font-size:22px;line-height:1.1}.quick-action strong{font-size:16px}.quick-action small{font-size:12px;color:#b5c9dc;font-weight:500}.withdraw-action{background:linear-gradient(135deg,rgba(56,189,248,.18),rgba(99,102,241,.12));border-color:rgba(129,170,255,.3)}#depositSection,#withdrawSection{scroll-margin-top:100px}@media(max-width:520px){.pool-quick-actions{gap:8px}.quick-action{min-height:82px;padding:12px}.quick-action strong{font-size:14px}.quick-action small{font-size:11px}}
</style>
</head>
<body><main>
<header class="top"><div class="brand">⚡ NOXBOT <span class="muted">/ الصندوق الجماعي</span></div><div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap"><button class="guide-open" id="openGuide" type="button">دليل الإيداع والسحب</button><span class="pill" id="serviceState">جارٍ فحص الخدمة</span><label class="noxbot-language-wrap" aria-label="Language"><select id="noxbotLanguageSubscription" class="noxbot-language-select" aria-label="Language"><option value="ar">🇪🇬 العربية</option><option value="en">🇺🇸 English</option><option value="fr">🇫🇷 Français</option><option value="es">🇪🇸 Español</option><option value="de">🇩🇪 Deutsch</option><option value="pt">🇧🇷 Português</option><option value="tr">🇹🇷 Türkçe</option><option value="ru">🇷🇺 Русский</option><option value="zh">🇨🇳 简体中文</option><option value="ja">🇯🇵 日本語</option><option value="ko">🇰🇷 한국어</option><option value="hi">🇮🇳 हिन्दी</option><option value="id">🇮🇩 Bahasa Indonesia</option></select></label></div></header>
<section class="card">
<h1>الصندوق الجماعي على Solana</h1>
<p>لوحة شفافة لعرض رصيد الصندوق وحسابك وسجل العمليات. لا ترسل أي أموال قبل التحقق من عنوان الصندوق بنفسك.</p>
<div class="stats">
<div class="stat"><span>إجمالي الصندوق</span><b id="totalSol">—</b></div>
<div class="stat"><span>عدد المشاركين</span><b id="participants">—</b></div>
<div class="stat"><span>عدد الصفقات المسجلة</span><b id="trades">—</b></div>
</div>
<div class="muted" style="margin-top:14px">عنوان محفظة الصندوق</div><div class="address" id="poolWallet">جارٍ التحميل…</div>
<div class="wallet-actions"><button class="secondary" id="copyWallet" type="button">نسخ عنوان المحفظة</button><a href="https://solscan.io/account/D9qydTe5mRQv2jHRYs313vcWLGnCtVb4qPT6pubBK6ww" target="_blank" rel="noopener noreferrer">عرض على Solscan ↗</a><button class="secondary" id="reload" type="button">تحديث البيانات</button></div><div class="pool-quick-actions" aria-label="إجراءات الصندوق"><button class="quick-action deposit-action" id="quickDeposit" type="button"><span>＋</span><strong>إيداع SOL</strong><small>نسخ عنوان الصندوق</small></button><button class="quick-action withdraw-action" id="quickWithdraw" type="button"><span>↗</span><strong>سحب SOL</strong><small>الانتقال إلى طلب السحب</small></button></div><p class="section-hint">عمولة السحب 3% تُحتفظ بها في عنوان الصندوق نفسه، ولا تُحوّل إلى محفظة خارجية. رسوم شبكة Solana تُخصم بحسب المعاملة.</p>
</section>
<div class="grid" style="margin-top:14px">
<section class="card">
<h2>ربط محفظة Solana</h2><p>يعمل Noxbot على متصفح الكمبيوتر والهاتف. على الكمبيوتر ثبّت إضافة محفظة Solana المتوافقة (مثل Jupiter أو Phantom أو Solflare أو Backpack)، وافتح الموقع في المتصفح نفسه، واسمح للإضافة بالاتصال بالموقع. اضغط «ربط المحفظة وتوقيع الدخول» ثم وافق على توقيع رسالة تسجيل الدخول فقط. يدعم Noxbot إضافات المتصفح التي توفر Wallet Standard أو connect وsignMessage. لا يطلب الموقع المفتاح الخاص أو عبارة الاسترداد.</p>
<button id="connect" type="button">ربط المحفظة وتوقيع الدخول</button><div id="walletAddress" class="address">لم يتم ربط محفظة</div>
<div id="accountPanel" class="hidden"><div class="stats">
<div class="stat"><span>الرصيد المتاح</span><b id="available">—</b></div><div class="stat"><span>المبلغ المخصص</span><b id="allocated">—</b></div><div class="stat"><span>نسبة الملكية</span><b id="ownership">—</b></div><div class="stat"><span>إجمالي الإيداع</span><b id="deposited">—</b></div><div class="stat"><span>إجمالي السحب</span><b id="withdrawn">—</b></div><div class="stat"><span>صافي الربح/الخسارة</span><b id="profit">—</b></div>
</div><button class="secondary" id="refreshAccount" type="button">تحديث بيانات حسابي</button></div>
<div id="message" class="notice" role="status" aria-live="polite">جاهز للاتصال.</div>
</section>
<section class="card" id="depositSection">
<h2>الإيداع التلقائي</h2>
<div class="deposit-monitor"><div class="monitor-line"><strong>مراقبة محفظة الصندوق</strong><span id="depositWatcher" class="monitor-live">جارٍ فحص المراقبة…</span></div>
<p class="monitor-help">أرسل SOL مباشرة إلى عنوان الصندوق أعلاه من محفظتك. يكتشف Noxbot التحويل بعد التأكيد النهائي ويضيفه إلى حسابك تلقائيًا؛ لا تحتاج إلى إدخال رقم المعاملة.</p>
<p class="monitor-help">الإيداعات الآلية المدعومة حاليًا: SOL المباشر على Solana Mainnet. لا ترسل USDC إلى هذا المسار قبل إضافة دفتر محاسبي مستقل للعملات.</p></div>
</section>
<section class="card" id="withdrawSection"><h2>السحب</h2><p>أدخل المبلغ الذي تريد سحبه بعملة SOL. سيتم إرسال الطلب إلى المحفظة المرتبطة بحسابك بعد التحقق من الرصيد وحالة الخدمة.</p><label for="withdrawAmount">مبلغ السحب بـ SOL</label><input id="withdrawAmount" inputmode="decimal" placeholder="0.00"><button id="withdraw" type="button" disabled>طلب سحب SOL</button><div id="transferStatus" class="notice" role="status" aria-live="polite">جارٍ التحقق من حالة الإيداع والسحب من الخادم…</div></section>
<section class="card wide"><h2>سجل حسابي</h2><div id="history" class="muted">اربط محفظتك لعرض السجل.</div></section>
</div>
<div class="guide-overlay" id="guideOverlay" role="presentation">
<section class="guide-dialog" role="dialog" aria-modal="true" aria-labelledby="guideTitle" aria-describedby="guideIntro">
<h2 id="guideTitle">مرحبًا بك في صندوق Noxbot الجماعي</h2>
<p id="guideIntro">اقرأ الخطوات التالية قبل استخدام الإيداع أو السحب. ربط المحفظة وتوقيع رسالة الدخول لا يعني تحويل أي أموال.</p>
<div class="guide-warning" id="guideStatus" role="status" aria-live="polite">جارٍ التحقق من حالة الخدمة من الخادم…</div>
<h3>طريقة الإيداع بعد تفعيل الخدمة</h3>
<ol>
<li>اربط محفظة Solana الخاصة بك من زر «ربط المحفظة وتوقيع الدخول» ووافق على توقيع رسالة تسجيل الدخول فقط.</li>
<li>تحقق من أن الشبكة هي Solana Mainnet، ثم انسخ عنوان الصندوق الظاهر في الصفحة وتأكد من مطابقته قبل أي تحويل.</li>
<li>مسار إيداع الصندوق الجماعي الحالي مخصص لعملة SOL فقط. أرسل SOL من محفظتك بعد تفعيل الإيداعات، ووافق على التحويل داخل تطبيق محفظتك.</li>
<li>انتظر تأكيد المعاملة على الشبكة؛ يراقب Noxbot التحويل ويضيفه إلى حسابك تلقائيًا. لا ترسل USDC إلى الصندوق عبر هذا المسار حاليًا.</li>
</ol>
<p>قبل الإرسال، تأكد من شبكة Solana Mainnet، وانسخ العنوان من الصفحة نفسها وافحص بدايته ونهايته. احتفظ ببعض SOL في محفظتك لرسوم الشبكة. إذا لم يظهر الإيداع فورًا فلا تكرر التحويل؛ انتظر التأكيد النهائي وافحص رقم المعاملة على Solscan.</p>
<h3>طريقة السحب بعد تفعيل الخدمة</h3>
<ol>
<li>اربط المحفظة نفسها التي تملك رصيدًا في الصندوق، ثم حدّث بيانات حسابك.</li>
<li>راجع الرصيد المتاح، وأدخل مبلغ السحب بعملة SOL.</li>
<li>راجع الرسوم قبل إرسال الطلب: عمولة المنصة 3%، إضافة إلى رسوم شبكة Solana الفعلية أو المقدرة.</li>
<li>اضغط «طلب سحب» وتابع حالة الطلب وسجل المعاملات. يُرسل المبلغ الصافي إلى محفظتك المرتبطة بعد معالجة الطلب وتأكيد المعاملة.</li>
</ol>
<p>يُرسل السحب تلقائيًا إلى المحفظة التي سجلت الدخول بها؛ لا يوجد حقل لإدخال محفظة خارجية في هذا النموذج. راجع الرصيد المتاح قبل الطلب. عمولة المنصة 3% إضافة إلى رسوم شبكة Solana، ويُحسب صافي المبلغ بعد الرسوم. تابع سجل حسابك، ولا تعتبر السحب مكتملًا حتى تظهر حالة «مؤكد» ورقم المعاملة.</p>
<p>لا تشارك المفتاح الخاص أو عبارة الاسترداد مع أي شخص. لا يحتاج Noxbot إليهما مطلقًا. لن يطلب منك فريق الدعم توقيع معاملة غير موضحة أو إرسال أموال إلى عنوان في رسالة خاصة.</p>
<div class="guide-actions"><button class="guide-close" id="closeGuide" type="button">فهمت، متابعة إلى الموقع</button><button class="guide-later" id="laterGuide" type="button">إغلاق الدليل</button></div>
</section></div>
</main>
<script src="/i18n.js"></script>
<script>
"use strict";
const $=id=>document.getElementById(id);

const state={token:"",wallet:"",busy:new Set(),pool:null};
const guideOverlay=$("guideOverlay");
function closeGuide(){guideOverlay.classList.remove("is-open");try{localStorage.setItem("noxbot-pool-guide-seen","1");}catch{}}
function openGuide(){guideOverlay.classList.add("is-open");}
$("openGuide").addEventListener("click",openGuide);
$("closeGuide").addEventListener("click",closeGuide);
$("laterGuide").addEventListener("click",closeGuide);
guideOverlay.addEventListener("click",event=>{if(event.target===guideOverlay)closeGuide();});
document.addEventListener("keydown",event=>{if(event.key==="Escape"&&guideOverlay.classList.contains("is-open"))closeGuide();});
try{if(localStorage.getItem("noxbot-pool-guide-seen")!=="1")openGuide();}catch{openGuide();}

function message(text,type=""){const el=$("message");el.textContent=text;el.className="notice"+(type?" "+type:"");}
async function request(path,body){const controller=new AbortController();const timer=setTimeout(()=>controller.abort(),10000);try{const response=await fetch(path,{method:body===undefined?"GET":"POST",headers:{"Accept":"application/json",...(body===undefined?{}:{"Content-Type":"application/json"}),...(state.token?{"Authorization":"Bearer "+state.token}:{})},body:body===undefined?undefined:JSON.stringify(body),cache:"no-store",signal:controller.signal});const raw=await response.text();let data={};try{data=raw?JSON.parse(raw):{}}catch{throw new Error("استجابة الخادم غير مفهومة ("+response.status+").");}if(!response.ok)throw new Error(data.error||"تعذر تنفيذ الطلب ("+response.status+").");return data;}catch(error){if(error.name==="AbortError")throw new Error("انتهت مهلة الاتصال. تحقق من الشبكة ثم أعد المحاولة.");throw error;}finally{clearTimeout(timer);}}
async function withButton(id,fn){const button=$(id);if(state.busy.has(id))return;state.busy.add(id);button.disabled=true;const old=button.textContent;button.textContent="جارٍ التنفيذ…";try{await fn();}catch(error){message(error.message||"حدث خطأ غير متوقع.","error");}finally{state.busy.delete(id);button.textContent=old;updateControls();}}
function renderOperationalStatus(p){const deposits=!!p.depositsEnabled;const withdrawals=!!p.withdrawalsEnabled;const scanReady=deposits&&!!p.autoDepositScanEnabled&&p.depositScanStatus==="active";const scanError=deposits&&p.depositScanStatus==="error";const lines=[];if(deposits&&scanReady)lines.push("الإيداع: مفعّل من الخادم ومراقبة تحويلات SOL تعمل.");else if(scanError)lines.push("الإيداع: مفعّل بالإعدادات، لكن مراقبة الإيداعات تواجه خطأ؛ لا ترسل أموالًا حتى يعود الفحص للعمل.");else if(deposits)lines.push("الإيداع: مفعّل بالإعدادات، لكن المراقبة التلقائية غير نشطة؛ لا ترسل أموالًا الآن.");else lines.push("الإيداع: متوقف من إعدادات الخادم.");lines.push(withdrawals?"السحب: مفعّل من إعدادات الخادم.":"السحب: متوقف من إعدادات الخادم.");const allReady=scanReady&&withdrawals;const statusText=lines.join(" ");const transfer=$("transferStatus");if(transfer){transfer.textContent=statusText;transfer.className="notice "+(allReady?"success":"error");}const guide=$("guideStatus");if(guide){guide.textContent=allReady?"حالة الخادم: الإيداع ومراقبة تحويلات SOL والسحب مفعّلة حاليًا. تأكد من مراجعة الرسوم وحالة حسابك قبل أي عملية.":statusText+" لا ترسل أموالًا ولا تقدم طلب سحب حتى تصبح الحالة المطلوبة مفعّلة وتعمل المراقبة دون أخطاء.";}const watcher=$("depositWatcher");if(watcher){watcher.textContent=!deposits?"الإيداع متوقف من الخادم":scanError?"خطأ في مراقبة الإيداعات":!p.autoDepositScanEnabled?"المراقبة التلقائية متوقفة":p.depositScanStatus==="active"?"تعمل تلقائيًا كل "+(p.depositScanIntervalSeconds||15)+" ثانية":"حالة المراقبة غير مؤكدة";watcher.className=scanReady?"monitor-live":"monitor-off";}}\nfunction markPoolUnavailable(){for(const id of ["transferStatus","guideStatus"]){const el=$(id);if(el){el.textContent="حالة الإيداع والسحب غير متاحة حاليًا لأن الخادم لا يستجيب. لا تنفذ أي تحويل حتى تتم استعادة الاتصال والتحقق من الحالة.";el.className=id==="transferStatus"?"notice error":"guide-warning";}}const watcher=$("depositWatcher");if(watcher){watcher.textContent="تعذر التحقق من المراقبة";watcher.className="monitor-off";}state.pool=null;updateControls();}\nfunction updateControls(){const p=state.pool||{};$("withdraw").disabled=!state.token||!p.withdrawalsEnabled||state.busy.has("withdraw");$("connect").disabled=state.busy.has("connect");}
function renderPoolInfo(p){if(!p.botWallet)throw new Error("لم يُرجع الخادم عنوان محفظة الصندوق.");state.pool=p;$("poolWallet").textContent=p.botWallet;$("totalSol").textContent=p.totalSol+" SOL";$("participants").textContent=String(p.participantsCount);$("trades").textContent=String(p.tradesCount);$("serviceState").textContent="الخدمة متصلة";$("serviceState").style.color="#9df2d5";renderOperationalStatus(p);updateControls();}
async function loadPool(){await withButton("reload",async()=>renderPoolInfo(await request("/api/pool-info")));}
function base58(bytes){const alphabet="123456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz";let zeros=0;while(zeros<bytes.length&&bytes[zeros]===0)zeros++;let digits=[];for(let j=zeros;j<bytes.length;j++){let carry=bytes[j];for(let i=0;i<digits.length;i++){carry+=digits[i]*256;digits[i]=carry%58;carry=Math.floor(carry/58);}while(carry){digits.push(carry%58);carry=Math.floor(carry/58);}}let out="1".repeat(zeros);for(let i=digits.length-1;i>=0;i--)out+=alphabet[digits[i]];return out||"1";}
async function verifyWalletLogin(address,nonce,signatureBytes){if(!address||!nonce||!signatureBytes)throw new Error("لم تُرجع المحفظة عنوانًا وتوقيعًا صالحين.");const verify=await request("/api/auth/verify",{wallet:address,nonce,signature:base58(signatureBytes)});state.wallet=address;state.token=verify.token;$("walletAddress").textContent=address;$("accountPanel").classList.remove("hidden");message("تم ربط المحفظة والتحقق من التوقيع.","success");await refreshAccount();}
async function connectInjected(provider){if(typeof provider.connect!=="function"||typeof provider.signMessage!=="function")throw new Error("المحفظة المكتشفة لا تدعم توقيع رسائل تسجيل الدخول.");const connected=await provider.connect();const key=connected?.publicKey||provider.publicKey;if(!key)throw new Error("لم تُرجع المحفظة عنوانًا عامًا.");const address=key.toString();const challenge=await request("/api/auth/challenge",{wallet:address});const signed=await provider.signMessage(new TextEncoder().encode(challenge.message),"utf8");const signature=signed?.signature||signed;if(!(signature instanceof Uint8Array)&&!ArrayBuffer.isView(signature))throw new Error("صيغة توقيع المحفظة غير مدعومة.");await verifyWalletLogin(address,challenge.nonce,new Uint8Array(signature));}
async function connectWalletStandard({mobile=false}={}){let registry;let registerMwa;if(mobile){const mwa=await import("https://esm.sh/@solana-mobile/wallet-standard-mobile@0.7.2");registerMwa=mwa.registerMwa;registerMwa({appIdentity:{name:"Noxbot",uri:window.location.origin,icon:"/favicon.ico"},authorizationCache:mwa.createDefaultAuthorizationCache(),chains:["solana:mainnet"],chainSelector:mwa.createDefaultChainSelector(),onWalletNotFound:mwa.createDefaultWalletNotFoundHandler()});}const standard=await import("https://esm.sh/@wallet-standard/app@1.1.0");registry=standard.getWallets();const findWallet=()=>registry.get().find(w=>w.chains?.includes("solana:mainnet")&&w.features?.["solana:signMessage"]&&w.features?.["standard:connect"]);let wallet=findWallet();for(let attempt=0;!wallet&&attempt<12;attempt++){await new Promise(resolve=>setTimeout(resolve,250));wallet=findWallet();}if(!wallet)throw new Error(mobile?"لم يتم العثور على محفظة Solana متوافقة عبر Mobile Wallet Adapter. تأكد من تثبيت محفظة تدعم هذا المعيار.":"لم يتم العثور على محفظة Solana متوافقة. تأكد من أن محفظتك تدعم Wallet Standard أو واجهة Solana وتوقيع الرسائل، ثم أعد تحميل الصفحة.");const connected=await wallet.features["standard:connect"].connect();const account=connected.accounts?.[0];if(!account)throw new Error("لم يتم اختيار حساب في المحفظة.");const address=account.address||base58(account.publicKey);const challenge=await request("/api/auth/challenge",{wallet:address});const signed=await wallet.features["solana:signMessage"].signMessage({account,message:new TextEncoder().encode(challenge.message)});const signature=signed?.[0]?.signature||signed?.signature;if(!signature)throw new Error("لم تُرجع المحفظة توقيع تسجيل الدخول.");await verifyWalletLogin(address,challenge.nonce,new Uint8Array(signature));}
async function connectMobileWallet(){return connectWalletStandard({mobile:true});}
async function discoverInjectedProviders(){const getProviders=()=>[window.jupiter?.solana,window.phantom?.solana,window.solflare,window.backpack?.solana,window.backpack,window.coinbaseSolana,window.okxwallet?.solana,window.trustwallet?.solana,window.binanceSolana,window.exodus?.solana,window.glow?.solana,window.solana].filter((provider,index,list)=>provider&&list.indexOf(provider)===index&&typeof provider.connect==="function"&&typeof provider.signMessage==="function");let providers=getProviders();for(let attempt=0;!providers.length&&attempt<10;attempt++){await new Promise(resolve=>setTimeout(resolve,200));providers=getProviders();}return providers;}
async function connect(){const isMobile=/Android|iPhone|iPad|iPod/i.test(navigator.userAgent);const providers=await discoverInjectedProviders();if(providers.length){let lastError;for(const provider of providers){try{await connectInjected(provider);return;}catch(error){if(error?.code===4001||/rejected|رفض|cancel/i.test(error?.message||""))throw error;lastError=error;}}if(!isMobile)throw lastError||new Error("تعذر الاتصال بإضافة المحفظة في المتصفح.");}try{await connectWalletStandard();return;}catch(standardError){if(isMobile){try{await connectMobileWallet();return;}catch(mobileError){throw new Error("لم يتم العثور على محفظة Solana متوافقة. افتح Noxbot من متصفح يدعم محفظتك أو استخدم إضافة محفظة Solana، وتأكد من دعم توقيع الرسائل.");}}throw new Error("لم يتم العثور على إضافة محفظة Solana في متصفح الكمبيوتر. ثبّت إضافة محفظة متوافقة مثل Jupiter أو Phantom أو Solflare أو Backpack، ثم فعّل السماح للموقع بالاتصال وأعد تحميل Noxbot. يجب أن تدعم المحفظة Wallet Standard أو signMessage. "+(standardError?.message||""));}}
async function refreshAccount(){if(!state.token)throw new Error("اربط محفظتك أولًا.");const [b,h]=await Promise.all([request("/api/balance"),request("/api/history")]);$("available").textContent=b.availableSol+" SOL";$("allocated").textContent=b.allocatedSol+" SOL";$("ownership").textContent=b.ownershipPercent;$("deposited").textContent=b.totalDepositedSol+" SOL";$("withdrawn").textContent=b.totalWithdrawnSol+" SOL";$("profit").textContent=b.netProfitSol+" SOL";const target=$("history");target.replaceChildren();const updated=document.createElement("div");updated.className="muted";updated.textContent="آخر تحديث: "+new Date().toLocaleTimeString(document.documentElement.lang||"en");target.append(updated);for(const item of h.entries||[]){const row=document.createElement("div");row.className="history-row";const content=document.createElement("div");content.className="history-entry-details";const summary=document.createElement("strong");summary.textContent=({deposit:"إيداع مؤكد",withdrawal:"سحب مؤكد",trade_allocate:"تخصيص لصفقة",trade_settlement:"تسوية صفقة",trade_cancel:"إلغاء تخصيص",withdrawal_fee:"رسوم سحب"}[item.type]||item.type)+" · "+item.amountSol+" SOL";content.append(summary);const meta=document.createElement("div");meta.className="muted";meta.textContent=new Date(item.createdAt).toLocaleString(document.documentElement.lang||"en");content.append(meta);if(item.trade){const trade=document.createElement("div");trade.textContent="الصفقة: "+item.trade.id+" · الحالة: "+({open:"مفتوحة",closed:"تمت التسوية",cancelled:"ملغاة",needs_review:"تحتاج مراجعة"}[item.trade.status]||item.trade.status)+(item.trade.tokenMint?" · الرمز: "+item.trade.tokenMint:"");content.append(trade);}const facts=[];if(item.investedSol)facts.push("المبلغ المستثمر: "+item.investedSol+" SOL");if(item.returnedSol)facts.push("العائد: "+item.returnedSol+" SOL");if(item.profitSol!==null&&item.profitSol!==undefined)facts.push("الربح/الخسارة المحققة: "+item.profitSol+" SOL");if(item.platformFeeSol)facts.push("رسوم المنصة: "+item.platformFeeSol+" SOL");if(item.networkFeeSol)facts.push("رسوم الشبكة: "+item.networkFeeSol+" SOL");if(item.netSol)facts.push("الصافي: "+item.netSol+" SOL");if(facts.length){const detail=document.createElement("div");detail.className="muted";detail.textContent=facts.join(" · ");content.append(detail);}row.append(content);if(item.explorerUrl){const link=document.createElement("a");link.href=item.explorerUrl;link.target="_blank";link.rel="noopener noreferrer";link.textContent="عرض المعاملة ↗";row.append(link);}target.append(row);}if(!h.entries?.length){const empty=document.createElement("div");empty.className="muted";empty.textContent="لا توجد عمليات مسجلة بعد.";target.append(empty);}updateControls();}
async function copyWallet(){const value=$("poolWallet").textContent;if(!value||value==="جارٍ التحميل…")throw new Error("عنوان الصندوق غير متاح بعد.");try{await navigator.clipboard.writeText(value);}catch{const field=document.createElement("textarea");field.value=value;document.body.append(field);field.select();const ok=document.execCommand("copy");field.remove();if(!ok)throw new Error("تعذر نسخ العنوان تلقائيًا؛ حدده وانسخه يدويًا.");}message("تم نسخ عنوان الصندوق.","success");}
async function withdraw(){const amount=$("withdrawAmount").value.trim();if(!amount)throw new Error("أدخل مبلغ السحب.");const keyName="noxbot-withdraw:"+state.wallet;let idempotencyKey=sessionStorage.getItem(keyName);if(!idempotencyKey){idempotencyKey=crypto.randomUUID().replaceAll("-","");sessionStorage.setItem(keyName,idempotencyKey);}const result=await request("/api/withdraw",{amountSol:amount,idempotencyKey});if(result.status==="confirmed")sessionStorage.removeItem(keyName);message("تم تأكيد السحب. رقم المعاملة: "+result.signature,"success");await refreshAccount();}
$("quickDeposit").addEventListener("click",()=>{ $("depositSection").scrollIntoView({behavior:"smooth",block:"center"}); $("copyWallet").click(); });
$("quickWithdraw").addEventListener("click",()=>{ $("withdrawSection").scrollIntoView({behavior:"smooth",block:"center"}); $("withdrawAmount").focus({preventScroll:true}); });
$("reload").addEventListener("click",()=>withButton("reload",async()=>renderPoolInfo(await request("/api/pool-info"))));
$("copyWallet").addEventListener("click",()=>withButton("copyWallet",copyWallet));
$("connect").addEventListener("click",()=>withButton("connect",connect));
$("refreshAccount").addEventListener("click",()=>withButton("refreshAccount",refreshAccount));
$("withdraw").addEventListener("click",()=>withButton("withdraw",withdraw));
(async()=>{try{renderPoolInfo(await request("/api/pool-info"));}catch(error){$("serviceState").textContent="الخدمة غير متاحة";$("serviceState").style.color="#ffb6c2";$("poolWallet").textContent="غير متاح";markPoolUnavailable();message(error.message,"error");}})();
setInterval(async()=>{try{renderPoolInfo(await request("/api/pool-info"));if(state.token)await refreshAccount();}catch{markPoolUnavailable();}},5000);
</script>
</body></html>`;