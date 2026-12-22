(() => {
  "use strict";
  if (window.__noxConsentInstalled) return;

  const VERSION = "2026-12-22-v6";
  const KEY = "noxbot_consent_v1";
  const lang = () => (window.NoxI18n?.getLanguage?.() || document.documentElement.lang || "en").slice(0,2);
  const ar = {
    title:"مرحباً بك في Noxbot",
    intro:"قبل استخدام المنصة، يرجى مراجعة المعلومات التالية واختيار إعدادات ملفات تعريف الارتباط.",
    cookiesTitle:"ملفات تعريف الارتباط والتخزين المحلي",
    cookiesBody:"نستخدم التخزين الضروري في المتصفح لحفظ اختيار اللغة والمظهر وتفضيلات الجلسة وتذكر موافقتك. لا تضيف هذه الواجهة ملفات إعلانية أو أدوات تتبع اختيارية. يمكنك اختيار الضروري فقط أو قبول الكل. إذا أضيفت أدوات تحليل أو تسويق مستقبلاً، يجب توضيحها وطلب موافقتك قبل تشغيلها.",
    termsTitle:"الشروط والأحكام",
    termsBody:"Noxbot يوفر أدوات معلومات ومتابعة للسوق وواجهة للصندوق الجماعي. استخدامك للموقع لا ينشئ وعداً بتحقيق أرباح ولا علاقة إيداع مصرفي ولا ضماناً لرأس المال. أنت مسؤول عن التحقق من عناوين المحافظ والشبكة والأصول والرسوم قبل توقيع أي معاملة. معاملات البلوك تشين قد تكون نهائية ولا يمكن عكسها. لا تشارك المفتاح الخاص أو عبارة الاسترداد مع أي شخص.",
    privacyTitle:"سياسة الخصوصية",
    privacyBody:"قد تتم معالجة عنوان محفظتك العام وتوقيعات الدخول وبيانات المعاملات اللازمة لتشغيل الخدمات، إضافة إلى بيانات تقنية أساسية وسجل الأخطاء. لا تطلب Noxbot عبارة الاسترداد أو المفتاح الخاص. لا تضع معلومات سرية في المحادثات أو النماذج. تفاصيل الاحتفاظ بالبيانات وحقوقك القانونية يجب أن تُراجع في سياسة خصوصية نهائية يحددها مشغّل الخدمة وكيانه القانوني ووسائل التواصل معه.",
    featuresTitle:"مميزات Noxbot",
    featuresBody:"توفر المنصة متابعة أسعار السوق ومؤشرات SOL/USD وأدوات تحليل وسجل نشاط المحرك، وواجهة لمراجعة حالة الصندوق الجماعي وأرصدة الحساب والتخصيص والعمليات عند توافرها، إضافة إلى دعم فني متعدد اللغات. توافر الإيداع أو السحب أو التداول يعتمد على حالة الخدمة الفعلية وما يظهر داخل حسابك؛ لا تفترض أن أي خدمة مفعلة لمجرد ظهورها في الواجهة.",
    profitTitle:"الأرباح المحتملة",
    profitBody:"قد تحقق الاستراتيجية أرباحاً إذا تحرك السوق بما يناسبها ونجحت عمليات التنفيذ، وقد تكون الأرباح معدومة أو أقل من الرسوم، وقد تتكبد خسائر. لا يوجد معدل عائد ثابت أو يومي أو شهري يمكن التعهد به، ولا يمكن تقدير ربحك المستقبلي من الأداء السابق أو من أمثلة افتراضية. النتيجة الصافية تتأثر بتقلب الأسعار والسيولة والانزلاق والرسوم وأخطاء الشبكة والتنفيذ، وقد تخسر كامل المبلغ المخصص. لا تستثمر إلا ما يمكنك تحمل خسارته.",
    riskTitle:"إقرار المخاطر",
    riskBody:"التداول في الأصول الرقمية شديد التقلب وقد يؤدي إلى خسارة جزء من رأس المال أو كله. لا توجد أرباح مضمونة ولا حماية لرأس المال. الخسائر لا تُرد نقداً تلقائياً؛ وقد تزيد الأرباح الصافية المحققة مستقبلاً رصيدك وتخفف الخسائر السابقة، لكن قد لا تتحقق أرباح كافية أو لا تتحقق أرباح مطلقاً. لا تودع أموالاً لا يمكنك تحمل خسارتها.",
    guideTitle:"دليل Noxbot الشامل",
    guideIntro:"اقرأ الخطوات قبل ربط المحفظة أو إرسال أي أموال.",
    guide1Title:"1. التعرف على المنصة",
    guide1Body:"تعرض الصفحة الرئيسية حالة الاتصال وأسعار السوق ومؤشرات SOL/USD وأدوات التحليل وسجل نشاط المحرك. البيانات المباشرة قد تتأخر أو تنقطع؛ لا تعتمد عليها وحدها لاتخاذ قرار مالي.",
    guide2Title:"2. اختيار اللغة والمظهر",
    guide2Body:"استخدم زر اللغة لتغيير لغة الواجهة، وأزرار المظهر لتغيير ألوان العرض. يتم حفظ هذه التفضيلات في متصفحك.",
    guide3Title:"3. فتح منطقة الصندوق",
    guide3Body:"انتقل إلى منطقة الاشتراك والصندوق الجماعي لمراجعة حالة الخدمة والرصيد الإجمالي وعدد المشاركين وعنوان محفظة الصندوق. لا ترسل أموالاً إذا كانت الخدمة أو الإيداعات غير مفعلة.",
    guide4Title:"4. ربط المحفظة والاشتراك",
    guide4Body:"استخدم محفظة Solana متوافقة، وتحقق من نطاق الموقع، ثم اطلب الاتصال ووقّع رسالة تسجيل الدخول فقط. راجع شروط الاشتراك والرسوم المعروضة قبل الدفع. ربط المحفظة وحده لا يعني الإيداع أو السماح بالسحب.",
    guide5Title:"5. الإيداع",
    guide5Body:"تحقق من عنوان الصندوق والشبكة والعملة المدعومة على الصفحة نفسها قبل التحويل. مسار الإيداع الحالي يخص تحويل SOL المباشر على Solana Mainnet؛ لا ترسل USDC أو أصولاً أخرى إلى هذا المسار. انتظر التأكيد النهائي ثم تحقق من ظهور الإيداع في حسابك وسجل العمليات.",
    guide6Title:"6. متابعة الحساب والتداول",
    guide6Body:"راجع الرصيد المتاح والمبلغ المخصص ونسبة الملكية وإجمالي الإيداع والسحب وصافي الربح أو الخسارة وسجل كل صفقة. التخصيص يعني أن جزءاً من الرصيد قد يكون مستخدماً في صفقة وليس متاحاً للسحب حتى التسوية. قد تتغير القيمة مع السوق والرسوم.",
    guide7Title:"7. السحب",
    guide7Body:"استخدم زر السحب داخل حسابك، وأدخل المبلغ، وراجع صافي المبلغ بعد رسوم المنصة والشبكة قبل التأكيد. لا تعتبر الطلب مكتملاً حتى تظهر حالة التأكيد ورقم المعاملة. لا يمكن ضمان وقت معالجة ثابت.",
    guide8Title:"8. المخاطر والأمان والدعم",
    guide8Body:"يمكن أن تخسر جزءاً أو كامل رأس المال. الأرباح المستقبلية قد تعوض الخسائر تدريجياً لكنها غير مضمونة. لا تشارك عبارة الاسترداد أو المفتاح الخاص أو كلمة المرور. استخدم الدعم للاستفسارات، ولا تمنحه صلاحية التحكم بمحفظتك أو توقيع معاملة غير مفهومة.",
    guide9Title:"9. ملفات الارتباط والموافقة",
    guide9Body:"يمكنك اختيار قبول كل ملفات الارتباط أو الضروري فقط. تظل عناصر التخزين الضرورية مفعلة لحفظ الإعدادات والموافقة. يمكنك فتح إعدادات الموافقة من الزر الثابت أسفل الصفحة ومراجعتها لاحقاً.",
    checkTerms:"أوافق على الشروط والأحكام وسياسة الخصوصية.",
    checkRisk:"أقر بأنني قرأت وفهمت مخاطر التداول وإمكانية خسارة كامل رأس المال.",
    required:"يجب تحديد مربعي الموافقة على الشروط وإقرار المخاطر للمتابعة.",
    necessary:"رفض ملفات الارتباط الاختيارية",
    acceptAll:"قبول جميع ملفات الارتباط",
    review:"إعدادات الموافقة والدليل",
    close:"إغلاق",
    saved:"تم حفظ اختياراتك على هذا المتصفح.",
    version:"إصدار المستندات: 22 ديسمبر 2026",
    cookieChoice:"اختيار ملفات تعريف الارتباط",
    necessaryDesc:"ضرورية لحفظ إعدادات الموقع والموافقة، ولا يمكن تعطيلها من هذه الواجهة.",
    optionalDesc:"لا يتم تفعيل أدوات تحليل أو إعلانات اختيارية حالياً بواسطة هذه الواجهة.",
    footer:"معلومات عامة وليست استشارة قانونية أو مالية. يجب على مشغّل Noxbot مراجعة واعتماد الشروط وسياسة الخصوصية النهائية قبل الاعتماد القانوني عليها."
  };
  const en = {
    title:"Welcome to Noxbot",
    intro:"Before using the platform, review the information below and choose your cookie settings.",
    cookiesTitle:"Cookies and local storage",
    cookiesBody:"We use essential browser storage to remember your language, theme, session preferences, and consent choice. This interface does not add advertising cookies or optional tracking tools. You may choose essential only or accept all. If analytics or marketing tools are added later, they should be disclosed and consent requested before activation.",
    termsTitle:"Terms & Conditions",
    termsBody:"Noxbot provides market information, monitoring tools, and a collective-pool interface. Use of the site is not a promise of profit, a bank deposit relationship, or a guarantee of capital. You are responsible for checking wallet addresses, networks, assets, and fees before signing any transaction. Blockchain transactions may be irreversible. Never share your private key or recovery phrase.",
    privacyTitle:"Privacy Policy",
    privacyBody:"The service may process your public wallet address, sign-in proofs, transaction data needed to operate the service, and basic technical and error logs. Noxbot does not ask for your recovery phrase or private key. Do not submit secrets in chats or forms. Data-retention details and legal rights must be completed in a final privacy policy identifying the service operator, legal entity, and contact channels.",
    featuresTitle:"Noxbot features",
    featuresBody:"The platform provides market-price monitoring, SOL/USD indicators, analysis tools, engine activity history, and an interface for reviewing collective-pool status, account balances, allocations, and transactions when available, plus multilingual support. Deposit, withdrawal, and trading availability depends on the service’s actual status and what is shown in your account; a feature appearing in the interface does not mean it is enabled.",
    profitTitle:"Potential returns",
    profitBody:"The strategy may generate gains if market conditions are favorable and execution succeeds, but returns may be zero, lower than fees, or negative. No fixed, daily, or monthly return is promised, and future profit cannot be estimated from past performance or hypothetical examples. Net results depend on price volatility, liquidity, slippage, fees, network conditions, and execution; you may lose the entire allocated amount. Only commit funds you can afford to lose.",
    riskTitle:"Risk acknowledgement",
    riskBody:"Digital-asset trading is highly volatile and may result in the loss of some or all of your capital. Profits are not guaranteed and capital is not protected. Losses are not automatically reimbursed in cash; future realized net profits may increase your balance and reduce prior losses, but profits may be insufficient or may never occur. Do not deposit money you cannot afford to lose.",
    guideTitle:"Noxbot Complete Guide",
    guideIntro:"Read these steps before connecting a wallet or sending funds.",
    guide1Title:"1. Explore the platform",
    guide1Body:"The home page shows connection status, market prices, SOL/USD indicators, analysis tools, and engine activity. Live data may be delayed or interrupted; do not rely on it alone for financial decisions.",
    guide2Title:"2. Language and appearance",
    guide2Body:"Use the language control to change the interface language and the theme buttons to change its appearance. These preferences are stored in your browser.",
    guide3Title:"3. Open the collective pool",
    guide3Body:"Visit the subscription and collective-pool area to review service status, total balance, participant count, and the pool wallet address. Do not send funds if the service or deposits are disabled.",
    guide4Title:"4. Connect a wallet and subscribe",
    guide4Body:"Use a compatible Solana wallet, verify the website domain, request connection, and sign only the login message. Review subscription terms and displayed fees before payment. Connecting a wallet alone does not mean you deposited funds or enabled withdrawals.",
    guide5Title:"5. Deposit",
    guide5Body:"Verify the pool address, network, and supported asset on the page before transferring. The current deposit route supports direct SOL transfers on Solana Mainnet; do not send USDC or other assets through this route. Wait for final confirmation, then verify the credit in your account and activity history.",
    guide6Title:"6. Monitor your account and trades",
    guide6Body:"Review available balance, allocated amount, ownership share, total deposits and withdrawals, net profit or loss, and each trade in the history. Allocated funds may be committed to a trade and unavailable for withdrawal until settlement. Values can change with markets and fees.",
    guide7Title:"7. Withdraw",
    guide7Body:"Use the withdrawal control in your account, enter an amount, and review the net amount after platform and network fees before confirming. Treat a request as complete only when a confirmation status and transaction signature appear. A fixed processing time is not guaranteed.",
    guide8Title:"8. Risks, security, and support",
    guide8Body:"You may lose part or all of your capital. Future profits might gradually offset losses, but this is not guaranteed. Never share your recovery phrase, private key, or password. Contact support for questions, but never give it control of your wallet or sign an unclear transaction.",
    guide9Title:"9. Cookie preferences and consent",
    guide9Body:"Choose accept all or essential only. Essential storage remains active to remember settings and consent. Reopen the consent panel using the fixed button at the bottom of the page.",
    checkTerms:"I agree to the Terms & Conditions and Privacy Policy.",
    checkRisk:"I acknowledge that I have read and understand the trading risks, including the possibility of losing all my capital.",
    required:"You must check both the terms and risk acknowledgement boxes to continue.",
    necessary:"Reject optional cookies",
    acceptAll:"Accept all cookies",
    review:"Consent settings & guide",
    close:"Close",
    saved:"Your choices have been saved in this browser.",
    version:"Document version: 22 December 2026",
    cookieChoice:"Cookie preference",
    necessaryDesc:"Required to remember site settings and your consent; they cannot be disabled here.",
    optionalDesc:"No optional analytics or advertising tools are currently activated by this interface.",
    footer:"General information only; not legal or financial advice. The Noxbot operator should review and approve final Terms and Privacy Policy before relying on them as legally complete documents."
  };
  const translations = {ar,en};
  const copy = () => translations[lang()] || en;
  const style = document.createElement("style");
  style.textContent = `
  #nox-consent-root{position:fixed;inset:0;z-index:50000;display:none;align-items:center;justify-content:center;padding:14px;background:rgba(2,7,16,.84);backdrop-filter:blur(9px);font:14px/1.7 system-ui,-apple-system,"Segoe UI",sans-serif;color:#eff6ff}
  #nox-consent-root.open{display:flex}
  #nox-consent-card{width:min(760px,100%);max-height:min(92vh,900px);overflow:auto;border:1px solid rgba(125,211,252,.28);border-radius:20px;background:linear-gradient(150deg,#10223a,#081321);box-shadow:0 30px 100px rgba(0,0,0,.6);padding:clamp(16px,3vw,26px)}
  #nox-consent-card h2{font-size:clamp(20px,4vw,26px);margin:0 0 5px;color:#fff}
  #nox-consent-card h3{font-size:15px;margin:14px 0 5px;color:#9fe7ff}
  #nox-consent-card p{margin:5px 0;color:#bdcde0}
  #nox-consent-card .nc-intro{font-size:14px;color:#dceafa}
  #nox-consent-card .nc-section{padding:12px 14px;border:1px solid rgba(148,163,184,.16);border-radius:13px;background:rgba(255,255,255,.025);margin-top:10px}
  #nox-consent-card .nc-check{display:flex;gap:10px;align-items:flex-start;margin:12px 0;color:#f3f7ff}
  #nox-consent-card .nc-check input{width:18px;height:18px;min-width:18px;margin:4px 0 0;accent-color:#34d399}
  #nox-consent-card .nc-actions{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px;margin-top:15px}#nox-consent-card .nc-actions button{min-height:48px;flex:1;font-size:13px}#nox-consent-card .nc-actions button:first-child{border-color:rgba(148,163,184,.42);background:#172c46;color:#f1f5f9}#nox-consent-card .nc-actions button:nth-child(2){background:linear-gradient(135deg,#0d9c80,#087f9f);color:#fff;border-color:#34d399}#nox-consent-card .nc-actions button:last-child{grid-column:1/-1;min-height:40px}
  #nox-consent-card button,#nox-consent-reopen{border:1px solid rgba(125,211,252,.25);border-radius:11px;padding:11px 15px;font:700 13px system-ui;cursor:pointer}
  #nox-consent-card button:disabled{opacity:.42;cursor:not-allowed}
  #nox-consent-card .nc-primary{background:#0d9c80;color:#041b18;border-color:#34d399}
  #nox-consent-card .nc-secondary{background:#172c46;color:#e6f4ff}
  #nox-consent-card .nc-link{border:0;background:transparent;color:#7dd3fc;padding:4px 0;text-decoration:underline}
  #nox-consent-card .nc-error{color:#fda4af;min-height:1.5em}
  #nox-consent-card .nc-guide{display:none;border-top:1px solid rgba(148,163,184,.2);margin-top:14px;padding-top:10px}
  #nox-consent-card .nc-guide.open{display:block}
  #nox-consent-card .nc-doc{display:none;border-top:1px solid rgba(148,163,184,.2);margin-top:12px;padding-top:8px}
  #nox-consent-card .nc-doc.open{display:block}
  #nox-consent-reopen{position:fixed;z-index:49999;bottom:14px;left:14px;background:#10243b;color:#dff6ff;box-shadow:0 8px 25px rgba(0,0,0,.3)}
  html[dir="rtl"] #nox-consent-reopen{left:auto;right:14px}
  @media(max-width:560px){#nox-consent-root{padding:7px}#nox-consent-card{max-height:96vh;border-radius:15px;padding:14px}#nox-consent-card .nc-actions{grid-template-columns:1fr}#nox-consent-card .nc-actions button:last-child{grid-column:auto}#nox-consent-reopen{bottom:9px;left:9px;font-size:11px;padding:9px 11px}}
  `;
  document.head.append(style);
  const root=document.createElement("div");root.id="nox-consent-root";root.setAttribute("role","dialog");root.setAttribute("aria-modal","true");
  const card=document.createElement("div");card.id="nox-consent-card";
  const make=(tag,cls,key)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(key)n.dataset.copy=key;return n};
  const heading=make("h2","","title"),intro=make("p","nc-intro","intro");
  const cookie=make("section","nc-section");const cookieH=make("h3","","cookiesTitle"),cookieP=make("p","","cookiesBody"),choiceH=make("h3","","cookieChoice"),essentialP=make("p","","necessaryDesc"),optionalP=make("p","","optionalDesc");
  cookie.append(cookieH,cookieP,choiceH,essentialP,optionalP);
  const terms=make("section","nc-section"),termsH=make("h3","","termsTitle"),termsP=make("p","","termsBody"),privacyH=make("h3","","privacyTitle"),privacyP=make("p","","privacyBody"),riskH=make("h3","","riskTitle"),riskP=make("p","","riskBody");
  const featuresH=make("h3","","featuresTitle"),featuresP=make("p","","featuresBody"),profitH=make("h3","","profitTitle"),profitP=make("p","","profitBody");
  terms.append(termsH,termsP,featuresH,featuresP,profitH,profitP,privacyH,privacyP,riskH,riskP);
  const guideButton=make("button","nc-secondary","guideTitle");guideButton.type="button";
  const guide=make("section","nc-guide"),guideH=make("h3","","guideTitle"),guideIntro=make("p","","guideIntro");
  const guideKeys=[];for(let i=1;i<=9;i++){guideKeys.push("guide"+i+"Title","guide"+i+"Body");}
  for(const key of guideKeys){const n=make(key.endsWith("Title")?"h3":"p","",key);guide.append(n);}
  guide.prepend(guideIntro);
  const termsCheck=make("label","nc-check"),termsInput=document.createElement("input");termsInput.type="checkbox";termsInput.id="nox-consent-terms";const termsLabel=make("span","","checkTerms");termsCheck.append(termsInput,termsLabel);
  const riskCheck=make("label","nc-check"),riskInput=document.createElement("input");riskInput.type="checkbox";riskInput.id="nox-consent-risk";const riskLabel=make("span","","checkRisk");riskCheck.append(riskInput,riskLabel);
  const error=make("p","nc-error");error.setAttribute("aria-live","polite");
  const footer=make("p","","footer");const version=make("p","","version");
  const actions=make("div","nc-actions"),necessary=make("button","nc-secondary","necessary"),all=make("button","nc-primary","acceptAll"),close=make("button","nc-secondary","close");
  necessary.type=all.type=close.type="button";actions.append(necessary,all,close);
  card.append(heading,intro,cookie,terms,guideButton,guide,termsCheck,riskCheck,error,actions,version,footer);root.append(card);document.body.append(root);
  const reopen=make("button","","review");reopen.id="nox-consent-reopen";reopen.type="button";document.body.append(reopen);
  const applyCopy=()=>{const c=copy();card.querySelectorAll("[data-copy]").forEach(n=>{const key=n.dataset.copy;if(c[key])n.textContent=c[key]});reopen.textContent=c.review;root.dir=lang()==="ar"?"rtl":"ltr";};
  const show=(forceGuide=false)=>{applyCopy();root.classList.add("open");document.body.style.overflow="hidden";guide.classList.toggle("open",forceGuide);error.textContent="";let hasCurrentConsent=false;try{const prior=JSON.parse(localStorage.getItem(KEY)||"null");hasCurrentConsent=!!(prior&&prior.version===VERSION&&prior.termsAccepted&&prior.privacyAccepted&&prior.riskAcknowledged)}catch{}close.style.display=hasCurrentConsent?"inline-block":"none";termsInput.checked=false;riskInput.checked=false;updateButtons();};
  const hide=()=>{root.classList.remove("open");document.body.style.overflow="";};
  const updateButtons=()=>{const ok=termsInput.checked&&riskInput.checked;necessary.disabled=!ok;all.disabled=!ok;};
  termsInput.addEventListener("change",updateButtons);riskInput.addEventListener("change",updateButtons);
  guideButton.addEventListener("click",()=>guide.classList.toggle("open"));
  necessary.addEventListener("click",()=>save("essential"));
  all.addEventListener("click",()=>save("all"));
  close.addEventListener("click",()=>{let hasConsent=false;try{hasConsent=!!localStorage.getItem(KEY)}catch{}if(hasConsent)hide();else error.textContent=copy().required});
  reopen.addEventListener("click",()=>show(true));
  function save(cookieChoice){
    if(!termsInput.checked||!riskInput.checked){error.textContent=copy().required;return}
    const record={version:VERSION,termsAccepted:true,privacyAccepted:true,riskAcknowledged:true,cookieChoice,acceptedAt:new Date().toISOString(),language:lang()};
    try{localStorage.setItem(KEY,JSON.stringify(record));hide();const note=document.createElement("span");note.textContent=copy().saved;note.style.cssText="position:fixed;z-index:50001;bottom:60px;left:14px;background:#123c35;color:#b8ffe4;padding:8px 12px;border-radius:9px;font:12px system-ui";document.body.append(note);setTimeout(()=>note.remove(),3500);}
    catch{error.textContent="Storage unavailable. Please enable browser storage and try again."}
  }
  let saved=null;try{saved=JSON.parse(localStorage.getItem(KEY)||"null")}catch{}
  reopen.style.display="inline-flex";
  if(!saved||saved.version!==VERSION||!saved.termsAccepted||!saved.privacyAccepted||!saved.riskAcknowledged)show(false);
  window.NoxConsent={open:()=>show(true),get:()=>{try{return JSON.parse(localStorage.getItem(KEY)||"null")}catch{return null}}};
  window.__noxConsentInstalled = true;
  // Re-assert the first-visit prompt after the page UI finishes mounting.
  const ensurePrompt = () => {
    let current = null;
    try { current = JSON.parse(localStorage.getItem(KEY) || "null"); } catch {}
    if (!current || current.version !== VERSION || !current.termsAccepted || !current.privacyAccepted || !current.riskAcknowledged) show(false);
  };
  window.addEventListener("load", () => setTimeout(ensurePrompt, 80), { once: true });
  window.addEventListener("storage",e=>{if(e.key===KEY){let value=null;try{value=JSON.parse(e.newValue||"null")}catch{}if(value?.version===VERSION&&value.termsAccepted&&value.riskAcknowledged)hide();else show(false)}});
})();