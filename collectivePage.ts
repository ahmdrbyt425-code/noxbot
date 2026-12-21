export const COLLECTIVE_PAGE = `<!doctype html>
<html lang="ar" dir="rtl">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<meta name="theme-color" content="#08111f">
<title>Noxbot | الصندوق الجماعي</title>
<style>
:root{color-scheme:dark;--bg:#08111f;--panel:#111d30;--line:#263952;--muted:#9aacc4;--text:#eef5ff;--accent:#22a6e8;--good:#20c997;--bad:#ff647c}
*{box-sizing:border-box}body{margin:0;background:radial-gradient(circle at 85% 0%,#12304a 0,transparent 36%),var(--bg);color:var(--text);font:15px/1.65 system-ui,-apple-system,"Segoe UI",sans-serif;padding:24px 14px}
main{width:min(900px,100%);margin:auto}.top{display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap;margin-bottom:20px}.brand{font-weight:800;font-size:22px}.pill{border:1px solid var(--line);border-radius:99px;padding:5px 11px;color:var(--muted);font-size:12px}
.grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:14px}.card{background:linear-gradient(145deg,#142238,#0e192a);border:1px solid var(--line);border-radius:18px;padding:18px;min-width:0}.wide{grid-column:1/-1}h1{font-size:24px;margin:0 0 6px}h2{font-size:17px;margin:0 0 12px}p{margin:6px 0;color:var(--muted)}.stats{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:9px;margin-top:14px}.stat{background:#091423;border:1px solid #1e3048;border-radius:12px;padding:12px;min-width:0}.stat span{display:block;color:var(--muted);font-size:12px}.stat b{display:block;font-size:18px;overflow-wrap:anywhere;margin-top:4px}.address{overflow-wrap:anywhere;direction:ltr;text-align:left;color:#b8dfff;font:12px ui-monospace,monospace;padding:12px;background:#091423;border-radius:10px;margin:10px 0}
button,input{width:100%;border-radius:10px;padding:12px;border:1px solid var(--line);font:inherit}button{background:var(--accent);color:white;font-weight:700;cursor:pointer;margin-top:8px}button.secondary{background:#1a2b42}button:disabled{opacity:.45;cursor:not-allowed}input{background:#091423;color:var(--text);margin:6px 0}button:focus-visible,input:focus-visible{outline:2px solid #7dd3fc;outline-offset:2px}
.row{display:grid;grid-template-columns:1fr 1fr;gap:10px}.notice{padding:12px;border-radius:10px;background:#0a1727;border:1px solid var(--line);color:var(--muted);white-space:pre-wrap;overflow-wrap:anywhere;margin-top:12px}.notice.error{border-color:#7d3445;color:#ffb6c2}.notice.success{border-color:#176b58;color:#9df2d5}.hidden{display:none!important}#history{max-height:260px;overflow:auto}.history-row{padding:9px 2px;border-bottom:1px solid #203149;font-size:13px;overflow-wrap:anywhere}.muted{color:var(--muted)}@media(max-width:640px){.grid{grid-template-columns:1fr}.wide{grid-column:auto}.stats{grid-template-columns:repeat(2,minmax(0,1fr))}.row{grid-template-columns:1fr}.card{padding:15px}}
</style>
</head>
<body><main>
<header class="top"><div class="brand">⚡ NOXBOT <span class="muted">/ الصندوق الجماعي</span></div><span class="pill" id="serviceState">جارٍ فحص الخدمة</span></header>
<section class="card">
<h1>الصندوق الجماعي على Solana</h1>
<p>لوحة شفافة لعرض رصيد الصندوق وحسابك وسجل العمليات. لا ترسل أي أموال قبل التحقق من عنوان الصندوق بنفسك.</p>
<div class="stats">
<div class="stat"><span>إجمالي الصندوق</span><b id="totalSol">—</b></div>
<div class="stat"><span>عدد المشاركين</span><b id="participants">—</b></div>
<div class="stat"><span>عدد الصفقات المسجلة</span><b id="trades">—</b></div>
</div>
<div class="muted" style="margin-top:14px">عنوان محفظة الصندوق</div><div class="address" id="poolWallet">جارٍ التحميل…</div>
<div class="row"><button class="secondary" id="copyWallet" type="button">نسخ العنوان</button><button class="secondary" id="reload" type="button">تحديث بيانات الصندوق</button></div>
</section>
<div class="grid" style="margin-top:14px">
<section class="card">
<h2>ربط Jupiter Wallet</h2><p>استخدم إضافة Jupiter Wallet للمتصفح، وفعّل خيار التوافق مع التطبيقات اللامركزية إذا لزم الأمر. لا تشارك المفتاح الخاص أو عبارة الاسترداد.</p>
<button id="connect" type="button">ربط المحفظة وتوقيع الدخول</button><div id="walletAddress" class="address">لم يتم ربط محفظة</div>
<div id="accountPanel" class="hidden"><div class="stats">
<div class="stat"><span>الرصيد المتاح</span><b id="available">—</b></div><div class="stat"><span>المبلغ المخصص</span><b id="allocated">—</b></div><div class="stat"><span>نسبة الملكية</span><b id="ownership">—</b></div><div class="stat"><span>إجمالي الإيداع</span><b id="deposited">—</b></div><div class="stat"><span>إجمالي السحب</span><b id="withdrawn">—</b></div><div class="stat"><span>صافي الربح/الخسارة</span><b id="profit">—</b></div>
</div><button class="secondary" id="refreshAccount" type="button">تحديث بيانات حسابي</button></div>
<div id="message" class="notice" role="status" aria-live="polite">جاهز للاتصال.</div>
</section>
<section class="card">
<h2>عمليات الحساب</h2><label for="depositSignature">تأكيد إيداع SOL برقم المعاملة</label><input id="depositSignature" autocomplete="off" placeholder="أدخل توقيع معاملة Solana">
<button id="deposit" type="button" disabled>تأكيد الإيداع</button>
<div style="height:12px"></div><label for="withdrawAmount">مبلغ السحب بـ SOL</label><input id="withdrawAmount" inputmode="decimal" placeholder="0.00">
<button id="withdraw" type="button" disabled>طلب سحب</button>
<p class="muted">الإيداع والسحب لا يعملان إلا بعد تفعيلهما رسميًا من الخادم واجتياز اختبارات الأمان.</p>
</section>
<section class="card wide"><h2>سجل حسابي</h2><div id="history" class="muted">اربط محفظتك لعرض السجل.</div></section>
</div>
</main>
<script>
"use strict";
const $=id=>document.getElementById(id);
const state={token:"",wallet:"",busy:new Set(),pool:null};
function message(text,type=""){const el=$("message");el.textContent=text;el.className="notice"+(type?" "+type:"");}
async function request(path,body){const controller=new AbortController();const timer=setTimeout(()=>controller.abort(),10000);try{const response=await fetch(path,{method:body===undefined?"GET":"POST",headers:{"Accept":"application/json",...(body===undefined?{}:{"Content-Type":"application/json"}),...(state.token?{"Authorization":"Bearer "+state.token}:{})},body:body===undefined?undefined:JSON.stringify(body),cache:"no-store",signal:controller.signal});const raw=await response.text();let data={};try{data=raw?JSON.parse(raw):{}}catch{throw new Error("استجابة الخادم غير مفهومة ("+response.status+").");}if(!response.ok)throw new Error(data.error||"تعذر تنفيذ الطلب ("+response.status+").");return data;}catch(error){if(error.name==="AbortError")throw new Error("انتهت مهلة الاتصال. تحقق من الشبكة ثم أعد المحاولة.");throw error;}finally{clearTimeout(timer);}}
async function withButton(id,fn){const button=$(id);if(state.busy.has(id))return;state.busy.add(id);button.disabled=true;const old=button.textContent;button.textContent="جارٍ التنفيذ…";try{await fn();}catch(error){message(error.message||"حدث خطأ غير متوقع.","error");}finally{state.busy.delete(id);button.textContent=old;updateControls();}}
function updateControls(){const p=state.pool||{};$("deposit").disabled=!state.token||!p.depositsEnabled||state.busy.has("deposit");$("withdraw").disabled=!state.token||!p.withdrawalsEnabled||state.busy.has("withdraw");$("connect").disabled=state.busy.has("connect");}
async function loadPool(){await withButton("reload",async()=>{const p=await request("/api/pool-info");if(!p.botWallet)throw new Error("لم يُرجع الخادم عنوان محفظة الصندوق.");state.pool=p;$("poolWallet").textContent=p.botWallet;$("totalSol").textContent=p.totalSol+" SOL";$("participants").textContent=String(p.participantsCount);$("trades").textContent=String(p.tradesCount);$("serviceState").textContent="الخدمة متصلة";$("serviceState").style.color="#9df2d5";updateControls();});}
function base58(bytes){const alphabet="123456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz";let zeros=0;while(zeros<bytes.length&&bytes[zeros]===0)zeros++;let digits=[];for(let j=zeros;j<bytes.length;j++){let carry=bytes[j];for(let i=0;i<digits.length;i++){carry+=digits[i]*256;digits[i]=carry%58;carry=Math.floor(carry/58);}while(carry){digits.push(carry%58);carry=Math.floor(carry/58);}}let out="1".repeat(zeros);for(let i=digits.length-1;i>=0;i--)out+=alphabet[digits[i]];return out||"1";}
async function login(address,signatureBytes){if(!address||!signatureBytes)throw new Error("لم تُرجع المحفظة عنوانًا وتوقيعًا صالحين.");const challenge=await request("/api/auth/challenge",{wallet:address});const verify=await request("/api/auth/verify",{wallet:address,nonce:challenge.nonce,signature:base58(signatureBytes)});state.wallet=address;state.token=verify.token;$("walletAddress").textContent=address;$("accountPanel").classList.remove("hidden");message("تم التحقق من توقيع المحفظة بنجاح.","success");await refreshAccount();}
async function connect(){const provider=window.solana;if(!provider||typeof provider.connect!=="function"||typeof provider.signMessage!=="function")throw new Error("لم يتم العثور على إضافة Jupiter Wallet. افتح الصفحة في المتصفح الذي يحتوي الإضافة، وفعّل توافق التطبيقات اللامركزية إذا لزم.");const connected=await provider.connect();const key=connected?.publicKey||provider.publicKey;if(!key)throw new Error("لم تُرجع المحفظة عنوانًا عامًا.");const address=key.toString();const challenge=await request("/api/auth/challenge",{wallet:address});const signed=await provider.signMessage(new TextEncoder().encode(challenge.message),"utf8");const signature=signed?.signature||signed;if(!(signature instanceof Uint8Array))throw new Error("صيغة توقيع المحفظة غير مدعومة.");const verify=await request("/api/auth/verify",{wallet:address,nonce:challenge.nonce,signature:base58(signature)});state.wallet=address;state.token=verify.token;$("walletAddress").textContent=address;$("accountPanel").classList.remove("hidden");message("تم ربط المحفظة والتحقق من التوقيع.","success");await refreshAccount();}
async function refreshAccount(){if(!state.token)throw new Error("اربط محفظتك أولًا.");const [b,h]=await Promise.all([request("/api/balance"),request("/api/history")]);$("available").textContent=b.availableSol+" SOL";$("allocated").textContent=b.allocatedSol+" SOL";$("ownership").textContent=b.ownershipPercent;$("deposited").textContent=b.totalDepositedSol+" SOL";$("withdrawn").textContent=b.totalWithdrawnSol+" SOL";$("profit").textContent=b.netProfitSol+" SOL";const target=$("history");target.replaceChildren();for(const item of h.entries||[]){const row=document.createElement("div");row.className="history-row";row.textContent=item.type+" · "+item.amountSol+" SOL · "+new Date(item.createdAt).toLocaleString("ar");target.append(row);}if(!h.entries?.length)target.textContent="لا توجد عمليات مسجلة بعد.";updateControls();}
async function copyWallet(){const value=$("poolWallet").textContent;if(!value||value==="جارٍ التحميل…")throw new Error("عنوان الصندوق غير متاح بعد.");try{await navigator.clipboard.writeText(value);}catch{const field=document.createElement("textarea");field.value=value;document.body.append(field);field.select();const ok=document.execCommand("copy");field.remove();if(!ok)throw new Error("تعذر نسخ العنوان تلقائيًا؛ حدده وانسخه يدويًا.");}message("تم نسخ عنوان الصندوق.","success");}
async function deposit(){const signature=$("depositSignature").value.trim();if(!signature)throw new Error("أدخل توقيع معاملة الإيداع.");const result=await request("/api/deposit",{signature});message("تم تسجيل الإيداع: "+result.creditedSol+" SOL","success");await refreshAccount();}
async function withdraw(){const amount=$("withdrawAmount").value.trim();if(!amount)throw new Error("أدخل مبلغ السحب.");const result=await request("/api/withdraw",{amountSol:amount,idempotencyKey:crypto.randomUUID().replaceAll("-","")});message("تم تنفيذ السحب. رقم المعاملة: "+result.signature,"success");await refreshAccount();}
$("reload").addEventListener("click",()=>withButton("reload",async()=>{const p=await request("/api/pool-info");if(!p.botWallet)throw new Error("عنوان الصندوق غير موجود في الاستجابة.");state.pool=p;$("poolWallet").textContent=p.botWallet;$("totalSol").textContent=p.totalSol+" SOL";$("participants").textContent=String(p.participantsCount);$("trades").textContent=String(p.tradesCount);$("serviceState").textContent="الخدمة متصلة";updateControls();}));
$("copyWallet").addEventListener("click",()=>withButton("copyWallet",copyWallet));
$("connect").addEventListener("click",()=>withButton("connect",connect));
$("refreshAccount").addEventListener("click",()=>withButton("refreshAccount",refreshAccount));
$("deposit").addEventListener("click",()=>withButton("deposit",deposit));
$("withdraw").addEventListener("click",()=>withButton("withdraw",withdraw));
(async()=>{try{const p=await request("/api/pool-info");state.pool=p;if(!p.botWallet)throw new Error("عنوان الصندوق غير متاح.");$("poolWallet").textContent=p.botWallet;$("totalSol").textContent=p.totalSol+" SOL";$("participants").textContent=String(p.participantsCount);$("trades").textContent=String(p.tradesCount);$("serviceState").textContent="الخدمة متصلة";updateControls();}catch(error){$("serviceState").textContent="الخدمة غير متاحة";$("serviceState").style.color="#ffb6c2";$("poolWallet").textContent="غير متاح";message(error.message,"error");}})();
</script>
</body></html>`;