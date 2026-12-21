(()=>{"use strict";
const langs=["ar","en","fr","es","de","pt","tr","ru","zh","ja","ko","hi","id"],names=["العربية","English","Français","Español","Deutsch","Português","Türkçe","Русский","简体中文","日本語","한국어","हिन्दी","Bahasa Indonesia"],flags=["🇪🇬","🇺🇸","🇫🇷","🇪🇸","🇩🇪","🇧🇷","🇹🇷","🇷🇺","🇨🇳","🇯🇵","🇰🇷","🇮🇳","🇮🇩"],dict={"دليل الإيداع والسحب":["دليل الإيداع والسحب","Deposit & Withdrawal Guide","Guide des dépôts et retraits","Guía de depósitos y retiros","Einzahlungs- und Auszahlungsleitfaden","Guia de depósitos e saques","Yatırma ve çekme rehberi","Руководство по пополнению и выводу","存款与提现指南","入金・出金ガイド","입금 및 출금 안내","जमा और निकासी गाइड","Panduan Deposit & Penarikan"],"مرحبًا بك في صندوق Noxbot الجماعي":["مرحبًا بك في صندوق Noxbot الجماعي","Welcome to the Noxbot Collective Pool","Bienvenue dans le pool collectif Noxbot","Te damos la bienvenida al fondo colectivo de Noxbot","Willkommen im Noxbot-Gemeinschaftspool","Bem-vindo ao pool coletivo Noxbot","Noxbot ortak havuzuna hoş geldiniz","Добро пожаловать в коллективный пул Noxbot","欢迎使用 Noxbot 集体资金池","Noxbot共同プールへようこそ","Noxbot 공동 풀에 오신 것을 환영합니다","Noxbot सामूहिक पूल में आपका स्वागत है","Selamat datang di Pool Kolektif Noxbot"],"اقرأ الخطوات التالية قبل استخدام الإيداع أو السحب. ربط المحفظة وتوقيع رسالة الدخول لا يعني تحويل أي أموال.":["اقرأ الخطوات التالية قبل استخدام الإيداع أو السحب. ربط المحفظة وتوقيع رسالة الدخول لا يعني تحويل أي أموال.","Review these steps before depositing or withdrawing. Connecting your wallet and signing the login message does not transfer funds.","Consultez ces étapes avant tout dépôt ou retrait. Connecter votre portefeuille et signer le message de connexion ne transfère aucun fonds.","Lee estos pasos antes de depositar o retirar. Conectar tu billetera y firmar el mensaje de acceso no transfiere fondos.","Lesen Sie diese Schritte vor Ein- oder Auszahlungen. Das Verbinden Ihrer Wallet und das Signieren der Anmeldenachricht überträgt kein Geld.","Leia estas etapas antes de depositar ou sacar. Conectar sua carteira e assinar a mensagem de acesso não transfere fundos.","Yatırma veya çekme işleminden önce bu adımları inceleyin. Cüzdanı bağlamak ve giriş mesajını imzalamak para transfer etmez.","Изучите инструкции перед пополнением или выводом. Подключение кошелька и подпись сообщения для входа не переводят средства.","存款或提现前请阅读以下步骤。连接钱包并签署登录消息不会转移任何资金。","入金・出金の前に以下の手順を確認してください。ウォレット接続とログインメッセージへの署名だけでは資金は送金されません。","입금 또는 출금 전에 다음 단계를 확인하세요. 지갑 연결 및 로그인 메시지 서명만으로는 자금이 이동하지 않습니다.","जमा या निकासी से पहले ये चरण पढ़ें। वॉलेट जोड़ने और लॉगिन संदेश पर हस्ताक्षर करने से धन ट्रांसफर नहीं होता।","Baca langkah berikut sebelum deposit atau penarikan. Menghubungkan dompet dan menandatangani pesan masuk tidak memindahkan dana."],"تنبيه مهم: الإيداعات والسحوبات متوقفة حاليًا أثناء الاختبارات. لا ترسل أموالًا إلى الصندوق حتى إعلان تفعيل الخدمة رسميًا داخل الموقع.":["تنبيه مهم: الإيداعات والسحوبات متوقفة حاليًا أثناء الاختبارات. لا ترسل أموالًا إلى الصندوق حتى إعلان تفعيل الخدمة رسميًا داخل الموقع.","Important: Deposits and withdrawals are currently disabled during testing. Do not send funds to the pool until the website officially announces that the service is enabled.","Important : les dépôts et retraits sont désactivés pendant les tests. N’envoyez aucun fonds au pool avant l’annonce officielle de l’activation sur le site.","Importante: los depósitos y retiros están desactivados durante las pruebas. No envíes fondos al fondo hasta que el sitio anuncie oficialmente su activación.","Wichtig: Ein- und Auszahlungen sind während der Tests deaktiviert. Senden Sie erst dann Geld an den Pool, wenn die Website die Aktivierung offiziell bekannt gibt.","Importante: depósitos e saques estão desativados durante os testes. Não envie fundos ao pool até que o site anuncie oficialmente a ativação.","Önemli: Testler sırasında yatırma ve çekme işlemleri devre dışıdır. Site hizmetin etkinleştirildiğini resmen duyurana kadar havuza para göndermeyin.","Важно: пополнение и вывод отключены на время тестирования. Не отправляйте средства в пул, пока сайт официально не объявит о включении услуги.","重要提示：测试期间存款和提现功能已关闭。在网站正式宣布服务启用之前，请勿向资金池转账。","重要：テスト中は入金・出金が無効です。サイトで正式に有効化が発表されるまで、プールに送金しないでください。","중요: 테스트 중에는 입금 및 출금이 비활성화되어 있습니다. 웹사이트에서 공식적으로 활성화를 공지하기 전까지 풀로 자금을 보내지 마세요.","महत्वपूर्ण: परीक्षण के दौरान जमा और निकासी बंद हैं। वेबसाइट द्वारा सेवा सक्रिय होने की आधिकारिक घोषणा तक पूल में धन न भेजें।","Penting: Deposit dan penarikan saat ini dinonaktifkan selama pengujian. Jangan kirim dana ke pool sampai situs mengumumkan aktivasi secara resmi."],"طريقة الإيداع بعد تفعيل الخدمة":["طريقة الإيداع بعد تفعيل الخدمة","How to deposit after activation","Comment déposer après activation","Cómo depositar después de la activación","Einzahlung nach der Aktivierung","Como depositar após a ativação","Hizmet etkinleştirildikten sonra nasıl yatırılır","Как пополнить счёт после активации","服务启用后如何存款","サービス有効化後の入金方法","서비스 활성화 후 입금 방법","सेवा सक्रिय होने के बाद जमा कैसे करें","Cara deposit setelah layanan diaktifkan"],"طريقة السحب بعد تفعيل الخدمة":["طريقة السحب بعد تفعيل الخدمة","How to withdraw after activation","Comment retirer après activation","Cómo retirar después de la activación","Auszahlung nach der Aktivierung","Como sacar após a ativação","Hizmet etkinleştirildikten sonra nasıl çekilir","Как вывести средства после активации","服务启用后如何提现","サービス有効化後の出金方法","서비스 활성화 후 출금 방법","सेवा सक्रिय होने के बाद निकासी कैसे करें","Cara menarik dana setelah layanan diaktifkan"],"فهمت، متابعة إلى الموقع":["فهمت، متابعة إلى الموقع","Got it, continue to the site","Compris, continuer vers le site","Entendido, continuar al sitio","Verstanden, weiter zur Website","Entendi, continuar para o site","Anladım, siteye devam et","Понятно, перейти на сайт","我知道了，继续访问网站","了解しました。サイトへ進む","확인했습니다. 사이트로 이동","समझ गया, साइट पर जाएँ","Mengerti, lanjut ke situs"],"إغلاق الدليل":["إغلاق الدليل","Close guide","Fermer le guide","Cerrar la guía","Leitfaden schließen","Fechar o guia","Rehberi kapat","Закрыть руководство","关闭指南","ガイドを閉じる","안내 닫기","गाइड बंद करें","Tutup panduan"],"الصندوق الجماعي على Solana":["الصندوق الجماعي على Solana","Solana Collective Pool","Pool collectif Solana","Fondo colectivo de Solana","Solana-Gemeinschaftspool","Pool coletivo Solana","Solana Ortak Havuzu","Коллективный пул Solana","Solana 集体资金池","Solana共同プール","Solana 공동 풀","Solana सामूहिक पूल","Pool Kolektif Solana"],"ربط محفظة Solana":["ربط محفظة Solana","Connect a Solana wallet","Connecter un portefeuille Solana","Conectar una billetera Solana","Solana-Wallet verbinden","Conectar uma carteira Solana","Solana cüzdanını bağla","Подключить кошелёк Solana","连接 Solana 钱包","Solanaウォレットを接続","Solana 지갑 연결","Solana वॉलेट कनेक्ट करें","Hubungkan dompet Solana"],"الإيداع التلقائي":["الإيداع التلقائي","Automatic deposits","Dépôts automatiques","Depósitos automáticos","Automatische Einzahlungen","Depósitos automáticos","Otomatik yatırma","Автоматическое пополнение","自动存款","自動入金","자동 입금","स्वचालित जमा","Deposit otomatis"],"سجل حسابي":["سجل حسابي","My account history","Historique de mon compte","Historial de mi cuenta","Mein Kontoverlauf","Histórico da minha conta","Hesap geçmişim","История моего счёта","我的账户记录","口座履歴","내 계정 내역","मेरे खाते का इतिहास","Riwayat akun saya"],"نسخ عنوان المحفظة":["نسخ عنوان المحفظة","Copy wallet address","Copier l’adresse du portefeuille","Copiar dirección de la billetera","Wallet-Adresse kopieren","Copiar endereço da carteira","Cüzdan adresini kopyala","Скопировать адрес кошелька","复制钱包地址","ウォレットアドレスをコピー","지갑 주소 복사","वॉलेट पता कॉपी करें","Salin alamat dompet"],"ربط المحفظة وتوقيع الدخول":["ربط المحفظة وتوقيع الدخول","Connect wallet & sign in","Connecter le portefeuille et se connecter","Conectar billetera e iniciar sesión","Wallet verbinden und anmelden","Conectar carteira e entrar","Cüzdanı bağla ve giriş yap","Подключить кошелёк и войти","连接钱包并登录","ウォレット接続・ログイン","지갑 연결 및 로그인","वॉलेट कनेक्ट करें और साइन इन करें","Hubungkan dompet & masuk"],"الرصيد المتاح":["الرصيد المتاح","Available balance","Solde disponible","Saldo disponible","Verfügbares Guthaben","Saldo disponível","Kullanılabilir bakiye","Доступный баланс","可用余额","利用可能残高","사용 가능 잔액","उपलब्ध शेष","Saldo tersedia"],"المبلغ المخصص":["المبلغ المخصص","Allocated amount","Montant alloué","Importe asignado","Zugewiesener Betrag","Valor alocado","Ayrılan tutar","Выделенная сумма","已分配金额","割当額","할당 금액","आवंटित राशि","Jumlah dialokasikan"],"إجمالي الإيداع":["إجمالي الإيداع","Total deposits","Total des dépôts","Depósitos totales","Einzahlungen gesamt","Total de depósitos","Toplam yatırma","Всего пополнено","存款总额","入金合計","총 입금액","कुल जमा","Total deposit"],"إجمالي السحب":["إجمالي السحب","Total withdrawals","Total des retraits","Retiros totales","Auszahlungen gesamt","Total de saques","Toplam çekim","Всего выведено","提现总额","出金合計","총 출금액","कुल निकासी","Total penarikan"],"صافي الربح/الخسارة":["صافي الربح/الخسارة","Net profit/loss","Profit/perte net","Ganancia/pérdida neta","Nettogewinn/-verlust","Lucro/prejuízo líquido","Net kâr/zarar","Чистая прибыль/убыток","净盈亏","純損益","순손익","शुद्ध लाभ/हानि","Laba/rugi bersih"],"تحديث بيانات حسابي":["تحديث بيانات حسابي","Refresh my account","Actualiser mon compte","Actualizar mi cuenta","Mein Konto aktualisieren","Atualizar minha conta","Hesabımı yenile","Обновить мой счёт","刷新我的账户","口座を更新","내 계정 새로고침","मेरा खाता रीफ़्रेश करें","Perbarui akun saya"],"مبلغ السحب بـ SOL":["مبلغ السحب بـ SOL","Withdrawal amount in SOL","Montant du retrait en SOL","Importe de retiro en SOL","Auszahlungsbetrag in SOL","Valor do saque em SOL","SOL çekim tutarı","Сумма вывода в SOL","SOL 提现金额","SOLでの出金額","SOL 출금 금액","SOL में निकासी राशि","Jumlah penarikan dalam SOL"],"طلب سحب":["طلب سحب","Request withdrawal","Demander un retrait","Solicitar retiro","Auszahlung anfordern","Solicitar saque","Çekim talep et","Запросить вывод","申请提现","出金を申請","출금 요청","निकासी का अनुरोध","Ajukan penarikan"],"إجمالي الصندوق":["إجمالي الصندوق","Total pool","Total du pool","Total del fondo","Pool gesamt","Total do pool","Toplam havuz","Общий объём пула","资金池总额","プール合計","풀 총액","कुल पूल","Total pool"],"عدد المشاركين":["عدد المشاركين","Participants","Participants","Participantes","Teilnehmer","Participantes","Katılımcılar","Участники","参与者","参加者","참여자","प्रतिभागी","Peserta"],"عدد الصفقات المسجلة":["عدد الصفقات المسجلة","Recorded trades","Transactions enregistrées","Operaciones registradas","Erfasste Trades","Operações registradas","Kaydedilen işlemler","Записанные сделки","已记录交易","記録された取引","기록된 거래","रिकॉर्ड किए गए ट्रेड","Transaksi tercatat"],"عنوان محفظة الصندوق":["عنوان محفظة الصندوق","Pool wallet address","Adresse du portefeuille du pool","Dirección de la billetera del fondo","Pool-Wallet-Adresse","Endereço da carteira do pool","Havuz cüzdan adresi","Адрес кошелька пула","资金池钱包地址","プールウォレットアドレス","풀 지갑 주소","पूल वॉलेट पता","Alamat dompet pool"],"عرض على Solscan ↗":["عرض على Solscan ↗","View on Solscan ↗","Voir sur Solscan ↗","Ver en Solscan ↗","Auf Solscan ansehen ↗","Ver no Solscan ↗","Solscan'de görüntüle ↗","Открыть в Solscan ↗","在 Solscan 查看 ↗","Solscanで表示 ↗","Solscan에서 보기 ↗","Solscan पर देखें ↗","Lihat di Solscan ↗"],"تحديث البيانات":["تحديث البيانات","Refresh data","Actualiser les données","Actualizar datos","Daten aktualisieren","Atualizar dados","Verileri yenile","Обновить данные","刷新数据","データを更新","데이터 새로고침","डेटा रीफ़्रेश करें","Perbarui data"]};
Object.assign(dict,{
"قبل الإرسال، تأكد من شبكة Solana Mainnet، وانسخ العنوان من الصفحة نفسها وافحص بدايته ونهايته. احتفظ ببعض SOL في محفظتك لرسوم الشبكة. إذا لم يظهر الإيداع فورًا فلا تكرر التحويل؛ انتظر التأكيد النهائي وافحص رقم المعاملة على Solscan.":[
"قبل الإرسال، تأكد من شبكة Solana Mainnet، وانسخ العنوان من الصفحة نفسها وافحص بدايته ونهايته. احتفظ ببعض SOL في محفظتك لرسوم الشبكة. إذا لم يظهر الإيداع فورًا فلا تكرر التحويل؛ انتظر التأكيد النهائي وافحص رقم المعاملة على Solscan.",
"Before sending, verify Solana Mainnet, copy the address from this page, and check its first and last characters. Keep some SOL for network fees. If the deposit does not appear immediately, do not send again; wait for final confirmation and check the transaction on Solscan.",
"Avant l’envoi, vérifiez Solana Mainnet, copiez l’adresse depuis cette page et contrôlez ses premiers et derniers caractères. Gardez du SOL pour les frais réseau. Si le dépôt n’apparaît pas immédiatement, ne renvoyez pas les fonds ; attendez la confirmation finale et vérifiez la transaction sur Solscan.",
"Antes de enviar, verifica Solana Mainnet, copia la dirección de esta página y comprueba sus primeros y últimos caracteres. Guarda algo de SOL para las comisiones. Si el depósito no aparece enseguida, no lo repitas; espera la confirmación final y consulta la transacción en Solscan.",
"Prüfen Sie vor dem Senden Solana Mainnet, kopieren Sie die Adresse von dieser Seite und kontrollieren Sie Anfang und Ende. Halten Sie SOL für Netzwerkgebühren bereit. Wenn die Einzahlung nicht sofort erscheint, senden Sie nicht erneut; warten Sie auf die endgültige Bestätigung und prüfen Sie die Transaktion auf Solscan.",
"Antes de enviar, confirme a Solana Mainnet, copie o endereço desta página e confira os primeiros e últimos caracteres. Mantenha SOL para as taxas de rede. Se o depósito não aparecer imediatamente, não envie novamente; aguarde a confirmação final e verifique a transação no Solscan.",
"Göndermeden önce Solana Mainnet'i doğrulayın, adresi bu sayfadan kopyalayın ve ilk/son karakterlerini kontrol edin. Ağ ücretleri için SOL bulundurun. Yatırma hemen görünmezse tekrar göndermeyin; nihai onayı bekleyip işlemi Solscan'de kontrol edin.",
"Перед отправкой проверьте Solana Mainnet, скопируйте адрес с этой страницы и сверьте его начало и конец. Оставьте SOL для сетевых комиссий. Если пополнение не отображается сразу, не отправляйте повторно; дождитесь окончательного подтверждения и проверьте транзакцию в Solscan.",
"发送前请确认 Solana Mainnet，从本页面复制地址并核对首尾字符。请预留一些 SOL 支付网络费用。如果存款未立即显示，请勿重复发送；等待最终确认并在 Solscan 查看交易。",
"送金前にSolana Mainnetを確認し、このページからアドレスをコピーして先頭と末尾を照合してください。ネットワーク手数料用にSOLを残してください。入金がすぐに表示されなくても再送せず、最終確認を待ってSolscanで取引を確認してください。",
"전송 전에 Solana Mainnet을 확인하고 이 페이지에서 주소를 복사한 뒤 앞뒤 문자를 확인하세요. 네트워크 수수료를 위해 SOL을 남겨 두세요. 입금이 바로 표시되지 않아도 다시 보내지 말고 최종 확인을 기다린 후 Solscan에서 거래를 확인하세요.",
"भेजने से पहले Solana Mainnet की पुष्टि करें, इसी पेज से पता कॉपी करें और उसके शुरुआती व अंतिम अक्षर जाँचें। नेटवर्क शुल्क के लिए कुछ SOL रखें। जमा तुरंत न दिखे तो दोबारा न भेजें; अंतिम पुष्टि की प्रतीक्षा करें और Solscan पर लेनदेन देखें।",
"Sebelum mengirim, pastikan Solana Mainnet, salin alamat dari halaman ini, lalu periksa karakter awal dan akhirnya. Simpan sedikit SOL untuk biaya jaringan. Jika deposit belum langsung muncul, jangan kirim ulang; tunggu konfirmasi final dan periksa transaksi di Solscan."
],
"يُرسل السحب تلقائيًا إلى المحفظة التي سجلت الدخول بها؛ لا يوجد حقل لإدخال محفظة خارجية في هذا النموذج. راجع الرصيد المتاح قبل الطلب. عمولة المنصة 3% إضافة إلى رسوم شبكة Solana، ويُحسب صافي المبلغ بعد الرسوم. تابع سجل حسابك، ولا تعتبر السحب مكتملًا حتى تظهر حالة «مؤكد» ورقم المعاملة.":[
"يُرسل السحب تلقائيًا إلى المحفظة التي سجلت الدخول بها؛ لا يوجد حقل لإدخال محفظة خارجية في هذا النموذج. راجع الرصيد المتاح قبل الطلب. عمولة المنصة 3% إضافة إلى رسوم شبكة Solana، ويُحسب صافي المبلغ بعد الرسوم. تابع سجل حسابك، ولا تعتبر السحب مكتملًا حتى تظهر حالة «مؤكد» ورقم المعاملة.",
"Withdrawals are sent automatically to the wallet you signed in with; this form has no field for an external wallet. Check your available balance first. The 3% platform fee plus Solana network fees are deducted, and the net amount is calculated afterward. Track your account history and consider the withdrawal complete only when a Confirmed status and transaction signature appear.",
"Les retraits sont envoyés automatiquement au portefeuille utilisé pour la connexion ; ce formulaire ne permet pas de saisir un portefeuille externe. Vérifiez d’abord votre solde disponible. Les frais de plateforme de 3 % et les frais du réseau Solana sont déduits. Suivez l’historique et considérez le retrait terminé uniquement lorsque le statut Confirmé et la signature apparaissent.",
"Los retiros se envían automáticamente a la billetera usada para iniciar sesión; este formulario no permite introducir una billetera externa. Comprueba primero tu saldo disponible. Se descuentan la comisión del 3 % y las tarifas de Solana. Consulta el historial y considera el retiro completo solo cuando aparezca el estado Confirmado y la firma de la transacción.",
"Auszahlungen werden automatisch an die Wallet gesendet, mit der Sie sich angemeldet haben; dieses Formular erlaubt keine externe Wallet. Prüfen Sie zuerst Ihr verfügbares Guthaben. Die Plattformgebühr von 3 % zuzüglich Solana-Netzwerkgebühren wird abgezogen. Verfolgen Sie den Verlauf und betrachten Sie die Auszahlung erst bei Status Bestätigt und angezeigter Transaktionssignatur als abgeschlossen.",
"Os saques são enviados automaticamente para a carteira usada no login; este formulário não permite informar uma carteira externa. Confira seu saldo disponível primeiro. A taxa de 3% da plataforma e as taxas da rede Solana são descontadas. Acompanhe o histórico e considere o saque concluído somente quando aparecer Confirmado e a assinatura da transação.",
"Çekimler otomatik olarak giriş yaptığınız cüzdana gönderilir; bu form harici bir cüzdan kabul etmez. Önce kullanılabilir bakiyenizi kontrol edin. %3 platform ücreti ve Solana ağ ücretleri düşülür. Geçmişi izleyin; yalnızca Onaylandı durumu ve işlem imzası göründüğünde çekimi tamamlanmış sayın.",
"Вывод автоматически отправляется на кошелёк, с которым вы вошли; эта форма не позволяет указать внешний кошелёк. Сначала проверьте доступный баланс. Удерживается комиссия платформы 3% и комиссия сети Solana. Следите за историей и считайте вывод завершённым только после статуса «Подтверждено» и появления подписи транзакции.",
"提现将自动发送到您登录时使用的钱包；此表单无法填写外部钱包。请先检查可用余额。将扣除 3% 平台费用及 Solana 网络费用。请在账户记录中跟踪，只有显示“已确认”状态和交易签名后才视为完成。",
"出金はログインに使用したウォレットへ自動送金されます。このフォームでは外部ウォレットを指定できません。最初に利用可能残高を確認してください。プラットフォーム手数料3%とSolanaネットワーク手数料が差し引かれます。履歴を確認し、「確認済み」と取引署名が表示された場合のみ完了とみなしてください。",
"출금은 로그인에 사용한 지갑으로 자동 전송되며 이 양식에서는 외부 지갑을 지정할 수 없습니다. 먼저 사용 가능 잔액을 확인하세요. 플랫폼 수수료 3%와 Solana 네트워크 수수료가 차감됩니다. 내역을 확인하고 확인됨 상태와 거래 서명이 표시된 경우에만 완료로 간주하세요.",
"निकासी उसी वॉलेट में अपने आप भेजी जाती है जिससे आपने लॉगिन किया था; इस फ़ॉर्म में बाहरी वॉलेट नहीं दिया जा सकता। पहले उपलब्ध शेष जाँचें। 3% प्लेटफ़ॉर्म शुल्क और Solana नेटवर्क शुल्क काटे जाते हैं। इतिहास देखें और केवल पुष्टि स्थिति व लेनदेन हस्ताक्षर दिखने पर ही इसे पूरा मानें।",
"Penarikan otomatis dikirim ke dompet yang Anda gunakan untuk masuk; formulir ini tidak menyediakan kolom dompet eksternal. Periksa saldo tersedia terlebih dahulu. Biaya platform 3% ditambah biaya jaringan Solana akan dipotong. Pantau riwayat akun dan anggap penarikan selesai hanya saat status Terkonfirmasi dan tanda tangan transaksi muncul."
]
});

Object.assign(dict,{
"اربط محفظة Solana الخاصة بك من زر «ربط المحفظة وتوقيع الدخول» ووافق على توقيع رسالة تسجيل الدخول فقط.":[
"اربط محفظة Solana الخاصة بك من زر «ربط المحفظة وتوقيع الدخول» ووافق على توقيع رسالة تسجيل الدخول فقط.",
"Connect your Solana wallet using “Connect wallet & sign in” and approve only the login-message signature.",
"Connectez votre portefeuille Solana avec « Connecter le portefeuille et se connecter » et n’approuvez que la signature du message de connexion.",
"Conecta tu billetera Solana con «Conectar billetera e iniciar sesión» y aprueba únicamente la firma del mensaje de acceso.",
"Verbinden Sie Ihre Solana-Wallet über „Wallet verbinden und anmelden“ und bestätigen Sie nur die Signatur der Anmeldenachricht.",
"Conecte sua carteira Solana em “Conectar carteira e entrar” e aprove somente a assinatura da mensagem de login.",
"Solana cüzdanınızı “Cüzdanı bağla ve giriş yap” düğmesiyle bağlayın ve yalnızca giriş mesajını imzalayın.",
"Подключите кошелёк Solana кнопкой «Подключить кошелёк и войти» и подтвердите только подпись сообщения для входа.",
"使用“连接钱包并登录”连接 Solana 钱包，并且只签署登录消息。",
"「ウォレット接続・ログイン」からSolanaウォレットを接続し、ログインメッセージへの署名のみを承認してください。",
"“지갑 연결 및 로그인” 버튼으로 Solana 지갑을 연결하고 로그인 메시지 서명만 승인하세요.",
"“वॉलेट कनेक्ट करें और साइन इन करें” से Solana वॉलेट जोड़ें और केवल लॉगिन संदेश पर हस्ताक्षर करें।",
"Hubungkan dompet Solana melalui “Hubungkan dompet & masuk” dan setujui hanya tanda tangan pesan masuk."
],
"تحقق من أن الشبكة هي Solana Mainnet، ثم انسخ عنوان الصندوق الظاهر في الصفحة وتأكد من مطابقته قبل أي تحويل.":[
"تحقق من أن الشبكة هي Solana Mainnet، ثم انسخ عنوان الصندوق الظاهر في الصفحة وتأكد من مطابقته قبل أي تحويل.",
"Make sure the network is Solana Mainnet, then copy the pool address shown on this page and verify it before transferring.",
"Vérifiez que le réseau est Solana Mainnet, puis copiez l’adresse du pool affichée sur cette page et contrôlez-la avant tout transfert.",
"Comprueba que la red sea Solana Mainnet, copia la dirección del fondo que aparece aquí y verifícala antes de transferir.",
"Prüfen Sie, ob das Netzwerk Solana Mainnet ist. Kopieren Sie dann die hier angezeigte Pool-Adresse und überprüfen Sie sie vor der Übertragung.",
"Verifique se a rede é Solana Mainnet, copie o endereço do pool exibido nesta página e confira-o antes de transferir.",
"Ağın Solana Mainnet olduğunu doğrulayın, ardından bu sayfada görünen havuz adresini kopyalayıp transferden önce kontrol edin.",
"Убедитесь, что выбрана сеть Solana Mainnet, затем скопируйте адрес пула с этой страницы и проверьте его перед переводом.",
"确认网络为 Solana Mainnet，然后复制本页显示的资金池地址，并在转账前核对。",
"ネットワークがSolana Mainnetであることを確認し、このページに表示されたプールアドレスをコピーして送金前に照合してください。",
"네트워크가 Solana Mainnet인지 확인한 다음 이 페이지에 표시된 풀 주소를 복사하고 전송 전에 확인하세요.",
"सुनिश्चित करें कि नेटवर्क Solana Mainnet है, फिर इस पेज पर दिखाया गया पूल पता कॉपी करें और ट्रांसफर से पहले जाँचें।",
"Pastikan jaringannya Solana Mainnet, lalu salin alamat pool yang ditampilkan di halaman ini dan periksa sebelum transfer."
],
"مسار إيداع الصندوق الجماعي الحالي مخصص لعملة SOL فقط. أرسل SOL من محفظتك بعد تفعيل الإيداعات، ووافق على التحويل داخل تطبيق محفظتك.":[
"مسار إيداع الصندوق الجماعي الحالي مخصص لعملة SOL فقط. أرسل SOL من محفظتك بعد تفعيل الإيداعات، ووافق على التحويل داخل تطبيق محفظتك.",
"The current collective-pool deposit route supports SOL only. After deposits are enabled, send SOL from your wallet and approve the transfer in your wallet app.",
"Le dépôt actuel du pool collectif accepte uniquement SOL. Après activation des dépôts, envoyez du SOL depuis votre portefeuille et approuvez le transfert dans l’application du portefeuille.",
"La ruta actual de depósito del fondo colectivo solo admite SOL. Cuando se habiliten los depósitos, envía SOL desde tu billetera y aprueba la transferencia en la aplicación.",
"Der aktuelle Einzahlungsweg des Gemeinschaftspools unterstützt nur SOL. Senden Sie nach Aktivierung SOL aus Ihrer Wallet und bestätigen Sie die Übertragung in Ihrer Wallet-App.",
"A rota atual de depósito do pool coletivo aceita apenas SOL. Após a ativação, envie SOL da sua carteira e aprove a transferência no aplicativo da carteira.",
"Mevcut ortak havuz yatırma yolu yalnızca SOL destekler. Yatırmalar açıldıktan sonra cüzdanınızdan SOL gönderin ve cüzdan uygulamanızda transferi onaylayın.",
"Текущий способ пополнения коллективного пула поддерживает только SOL. После включения пополнений отправьте SOL из кошелька и подтвердите перевод в приложении кошелька.",
"当前集体资金池存款通道仅支持 SOL。存款功能启用后，请从钱包发送 SOL，并在钱包应用中批准转账。",
"現在の共同プール入金ルートはSOLのみ対応しています。入金が有効になった後、ウォレットからSOLを送り、ウォレットアプリで送金を承認してください。",
"현재 공동 풀 입금 경로는 SOL만 지원합니다. 입금이 활성화된 후 지갑에서 SOL을 보내고 지갑 앱에서 전송을 승인하세요.",
"वर्तमान सामूहिक पूल जमा मार्ग केवल SOL का समर्थन करता है। जमा चालू होने के बाद अपने वॉलेट से SOL भेजें और वॉलेट ऐप में ट्रांसफर स्वीकार करें।",
"Jalur deposit pool kolektif saat ini hanya mendukung SOL. Setelah deposit diaktifkan, kirim SOL dari dompet Anda dan setujui transfer di aplikasi dompet."
],
"انتظر تأكيد المعاملة على الشبكة؛ يراقب Noxbot التحويل ويضيفه إلى حسابك تلقائيًا. لا ترسل USDC إلى الصندوق عبر هذا المسار حاليًا.":[
"انتظر تأكيد المعاملة على الشبكة؛ يراقب Noxbot التحويل ويضيفه إلى حسابك تلقائيًا. لا ترسل USDC إلى الصندوق عبر هذا المسار حاليًا.",
"Wait for network confirmation. Noxbot monitors the transfer and credits your account automatically. Do not send USDC to the pool through this route.",
"Attendez la confirmation du réseau. Noxbot surveille le transfert et crédite automatiquement votre compte. N’envoyez pas d’USDC au pool par cette voie.",
"Espera la confirmación de la red. Noxbot supervisa la transferencia y acredita tu cuenta automáticamente. No envíes USDC al fondo por esta ruta.",
"Warten Sie auf die Netzwerkbestätigung. Noxbot überwacht die Übertragung und schreibt Ihrem Konto den Betrag automatisch gut. Senden Sie über diesen Weg kein USDC.",
"Aguarde a confirmação da rede. O Noxbot monitora a transferência e credita sua conta automaticamente. Não envie USDC ao pool por esta rota.",
"Ağ onayını bekleyin. Noxbot transferi izler ve tutarı hesabınıza otomatik ekler. Bu yol üzerinden havuza USDC göndermeyin.",
"Дождитесь подтверждения сети. Noxbot отслеживает перевод и автоматически зачисляет средства на ваш счёт. Не отправляйте USDC в пул этим способом.",
"等待网络确认。Noxbot 会监控转账并自动将金额记入您的账户。请勿通过此通道向资金池发送 USDC。",
"ネットワークの確認をお待ちください。Noxbotが送金を監視し、アカウントに自動反映します。この方法でプールにUSDCを送らないでください。",
"네트워크 확인을 기다리세요. Noxbot이 전송을 감지해 계정에 자동 반영합니다. 이 경로로 풀에 USDC를 보내지 마세요.",
"नेटवर्क पुष्टि की प्रतीक्षा करें। Noxbot ट्रांसफर पर नज़र रखता है और राशि आपके खाते में अपने आप जोड़ता है। इस मार्ग से पूल में USDC न भेजें।",
"Tunggu konfirmasi jaringan. Noxbot memantau transfer dan otomatis mengkredit akun Anda. Jangan kirim USDC ke pool melalui jalur ini."
],
"اربط المحفظة نفسها التي تملك رصيدًا في الصندوق، ثم حدّث بيانات حسابك.":[
"اربط المحفظة نفسها التي تملك رصيدًا في الصندوق، ثم حدّث بيانات حسابك.",
"Connect the same wallet that holds your pool balance, then refresh your account details.",
"Connectez le même portefeuille que celui qui détient votre solde dans le pool, puis actualisez votre compte.",
"Conecta la misma billetera que contiene tu saldo en el fondo y actualiza los datos de tu cuenta.",
"Verbinden Sie dieselbe Wallet, auf der sich Ihr Pool-Guthaben befindet, und aktualisieren Sie anschließend Ihr Konto.",
"Conecte a mesma carteira que contém seu saldo no pool e atualize os dados da conta.",
"Havuz bakiyenizin bulunduğu aynı cüzdanı bağlayın ve hesap bilgilerinizi yenileyin.",
"Подключите тот же кошелёк, на котором находится ваш баланс в пуле, затем обновите данные счёта.",
"连接持有资金池余额的同一个钱包，然后刷新账户信息。",
"プール残高がある同じウォレットを接続し、アカウント情報を更新してください。",
"풀 잔액이 있는 동일한 지갑을 연결한 다음 계정 정보를 새로고침하세요.",
"उसी वॉलेट को कनेक्ट करें जिसमें पूल बैलेंस है, फिर खाते का विवरण रीफ़्रेश करें।",
"Hubungkan dompet yang sama dengan saldo pool Anda, lalu perbarui detail akun."
],
"راجع الرصيد المتاح، وأدخل مبلغ السحب بعملة SOL.":[
"راجع الرصيد المتاح، وأدخل مبلغ السحب بعملة SOL.",
"Check your available balance and enter the withdrawal amount in SOL.",
"Vérifiez votre solde disponible et saisissez le montant du retrait en SOL.",
"Comprueba tu saldo disponible e introduce el importe del retiro en SOL.",
"Prüfen Sie Ihr verfügbares Guthaben und geben Sie den Auszahlungsbetrag in SOL ein.",
"Confira seu saldo disponível e informe o valor do saque em SOL.",
"Kullanılabilir bakiyenizi kontrol edin ve çekim tutarını SOL olarak girin.",
"Проверьте доступный баланс и введите сумму вывода в SOL.",
"检查可用余额，并输入以 SOL 计价的提现金额。",
"利用可能残高を確認し、SOLで出金額を入力してください。",
"사용 가능 잔액을 확인하고 SOL 단위로 출금 금액을 입력하세요.",
"उपलब्ध शेष जाँचें और निकासी राशि SOL में दर्ज करें।",
"Periksa saldo tersedia dan masukkan jumlah penarikan dalam SOL."
],
"راجع الرسوم قبل إرسال الطلب: عمولة المنصة 3%، إضافة إلى رسوم شبكة Solana الفعلية أو المقدرة.":[
"راجع الرسوم قبل إرسال الطلب: عمولة المنصة 3%، إضافة إلى رسوم شبكة Solana الفعلية أو المقدرة.",
"Review the fees before submitting: a 3% platform fee plus actual or estimated Solana network fees.",
"Vérifiez les frais avant l’envoi : 3 % de frais de plateforme, auxquels s’ajoutent les frais réels ou estimés du réseau Solana.",
"Revisa las comisiones antes de enviar: 3 % de comisión de plataforma más las tarifas reales o estimadas de la red Solana.",
"Prüfen Sie vor dem Absenden die Gebühren: 3 % Plattformgebühr zuzüglich tatsächlicher oder geschätzter Solana-Netzwerkgebühren.",
"Confira as taxas antes de enviar: taxa de plataforma de 3% mais as taxas reais ou estimadas da rede Solana.",
"Göndermeden önce ücretleri inceleyin: %3 platform ücreti ve gerçek veya tahmini Solana ağ ücretleri.",
"Перед отправкой проверьте комиссии: 3% комиссии платформы плюс фактическая или расчётная комиссия сети Solana.",
"提交前请查看费用：3% 平台费用，另加 Solana 网络的实际或预估费用。",
"送信前に手数料を確認してください。プラットフォーム手数料3%に加え、Solanaネットワークの実際または推定手数料がかかります。",
"제출 전에 수수료를 확인하세요. 플랫폼 수수료 3%와 실제 또는 예상 Solana 네트워크 수수료가 추가됩니다.",
"सबमिट करने से पहले शुल्क देखें: 3% प्लेटफ़ॉर्म शुल्क और वास्तविक या अनुमानित Solana नेटवर्क शुल्क।",
"Tinjau biaya sebelum mengirim: biaya platform 3% ditambah biaya jaringan Solana aktual atau perkiraan."
],
"اضغط «طلب سحب» وتابع حالة الطلب وسجل المعاملات. يُرسل المبلغ الصافي إلى محفظتك المرتبطة بعد معالجة الطلب وتأكيد المعاملة.":[
"اضغط «طلب سحب» وتابع حالة الطلب وسجل المعاملات. يُرسل المبلغ الصافي إلى محفظتك المرتبطة بعد معالجة الطلب وتأكيد المعاملة.",
"Select “Request withdrawal” and track the request in your transaction history. The net amount is sent to your connected wallet after processing and confirmation.",
"Cliquez sur « Demander un retrait » et suivez la demande dans l’historique. Le montant net est envoyé à votre portefeuille connecté après traitement et confirmation.",
"Pulsa «Solicitar retiro» y sigue la solicitud en el historial. El importe neto se envía a tu billetera conectada tras el procesamiento y la confirmación.",
"Klicken Sie auf „Auszahlung anfordern“ und verfolgen Sie den Vorgang im Transaktionsverlauf. Der Nettobetrag wird nach Verarbeitung und Bestätigung an Ihre verbundene Wallet gesendet.",
"Selecione “Solicitar saque” e acompanhe a solicitação no histórico. O valor líquido será enviado à carteira conectada após o processamento e a confirmação.",
"“Çekim talep et” düğmesine basın ve isteği işlem geçmişinden izleyin. Net tutar, işlem ve onay sonrasında bağlı cüzdanınıza gönderilir.",
"Нажмите «Запросить вывод» и отслеживайте запрос в истории операций. Чистая сумма будет отправлена на подключённый кошелёк после обработки и подтверждения.",
"点击“申请提现”并在交易记录中跟踪请求。处理并确认后，净额将发送到您连接的钱包。",
"「出金を申請」を押し、取引履歴でリクエストを確認してください。処理と確認後、純額が接続済みウォレットに送金されます。",
"“출금 요청”을 누르고 거래 내역에서 요청을 추적하세요. 처리 및 확인 후 순액이 연결된 지갑으로 전송됩니다.",
"“निकासी का अनुरोध” दबाएँ और लेनदेन इतिहास में अनुरोध देखें। प्रक्रिया और पुष्टि के बाद शुद्ध राशि आपके जुड़े वॉलेट में भेजी जाएगी।",
"Tekan “Ajukan penarikan” dan pantau permintaan di riwayat transaksi. Jumlah bersih dikirim ke dompet terhubung setelah diproses dan dikonfirmasi."
]
});
Object.assign(dict,{
"تحليلات السوق":["تحليلات السوق","Market Analytics","Analyses du marché","Análisis del mercado","Marktanalysen","Análises de mercado","Piyasa Analizi","Аналитика рынка","市场分析","市場分析","시장 분석","बाज़ार विश्लेषण","Analisis Pasar"],
"مؤشرات مباشرة":["مؤشرات مباشرة","Live Indicators","Indicateurs en direct","Indicadores en vivo","Live-Indikatoren","Indicadores ao vivo","Canlı Göstergeler","Индикаторы в реальном времени","实时指标","リアルタイム指標","실시간 지표","लाइव संकेतक","Indikator Langsung"],
"إدارة الصندوق":["إدارة الصندوق","Pool Management","Gestion du pool","Gestión del fondo","Pool-Verwaltung","Gestão do pool","Havuz Yönetimi","Управление пулом","资金池管理","プール管理","풀 관리","पूल प्रबंधन","Manajemen Pool"],
"لوحة موحدة":["لوحة موحدة","Unified Dashboard","Tableau de bord unifié","Panel unificado","Einheitliches Dashboard","Painel unificado","Birleşik Kontrol Paneli","Единая панель","统一仪表板","統合ダッシュボード","통합 대시보드","एकीकृत डैशबोर्ड","Dasbor Terpadu"],
"إيداع وسجل":["إيداع وسجل","Deposits & History","Dépôts et historique","Depósitos e historial","Einzahlungen & Verlauf","Depósitos e histórico","Yatırma ve Geçmiş","Пополнения и история","存款与记录","入金と履歴","입금 및 내역","जमा और इतिहास","Deposit & Riwayat"],
"اتصال المحافظ":["اتصال المحافظ","Wallet Connections","Connexions de portefeuilles","Conexiones de billeteras","Wallet-Verbindungen","Conexões de carteiras","Cüzdan Bağlantıları","Подключение кошельков","钱包连接","ウォレット接続","지갑 연결","वॉलेट कनेक्शन","Koneksi Dompet"],
"محافظ متعددة":["محافظ متعددة","Multiple Wallets","Plusieurs portefeuilles","Varias billeteras","Mehrere Wallets","Várias carteiras","Çoklu Cüzdanlar","Несколько кошельков","多钱包","複数ウォレット","다중 지갑","कई वॉलेट","Beberapa Dompet"],
"المؤشرات اللحظية والمحفظة":["المؤشرات اللحظية والمحفظة","Live Metrics & Wallet","Indicateurs en direct et portefeuille","Métricas en vivo y billetera","Live-Kennzahlen & Wallet","Métricas ao vivo e carteira","Canlı Veriler ve Cüzdan","Текущие показатели и кошелёк","实时指标与钱包","リアルタイム指標とウォレット","실시간 지표 및 지갑","लाइव मेट्रिक्स और वॉलेट","Metrik Langsung & Dompet"],
"سعر SOL اللحظي":["سعر SOL اللحظي","Live SOL Price","Prix SOL en direct","Precio de SOL en vivo","SOL-Livepreis","Preço SOL ao vivo","Canlı SOL Fiyatı","Текущая цена SOL","SOL 实时价格","SOLリアルタイム価格","실시간 SOL 가격","SOL का लाइव मूल्य","Harga SOL Langsung"],
"وضع البوت":["وضع البوت","Bot Status","État du bot","Estado del bot","Bot-Status","Status do bot","Bot Durumu","Статус бота","机器人状态","ボットの状態","봇 상태","बॉट स्थिति","Status Bot"],
"لوحة التنفيذ السريع":["لوحة التنفيذ السريع","Quick Execution Panel","Panneau d’exécution rapide","Panel de ejecución rápida","Schnellausführung","Painel de execução rápida","Hızlı İşlem Paneli","Панель быстрого исполнения","快速执行面板","クイック実行パネル","빠른 실행 패널","त्वरित निष्पादन पैनल","Panel Eksekusi Cepat"],
"شراء فوري (BUY)":["شراء فوري (BUY)","Instant Buy","Achat immédiat","Compra inmediata","Sofortkauf","Compra imediata","Anında Al","Мгновенная покупка","立即买入","即時購入","즉시 매수","तुरंत खरीदें","Beli Instan"],
"بيع طارئ (SELL)":["بيع طارئ (SELL)","Emergency Sell","Vente d’urgence","Venta de emergencia","Notverkauf","Venda emergencial","Acil Satış","Экстренная продажа","紧急卖出","緊急売却","긴급 매도","आपातकालीन बिक्री","Jual Darurat"],
"الإعدادات المتقدمة":["الإعدادات المتقدمة","Advanced Settings","Paramètres avancés","Configuración avanzada","Erweiterte Einstellungen","Configurações avançadas","Gelişmiş Ayarlar","Расширенные настройки","高级设置","詳細設定","고급 설정","उन्नत सेटिंग्स","Pengaturan Lanjutan"],
"سجل العمليات والمؤشرات الحية":["سجل العمليات والمؤشرات الحية","Activity Log & Live Signals","Journal d’activité et signaux en direct","Registro de actividad y señales en vivo","Aktivitätsprotokoll & Live-Signale","Registro de atividades e sinais ao vivo","İşlem Günlüğü ve Canlı Sinyaller","Журнал операций и сигналы","活动记录与实时信号","アクティビティログとライブシグナル","활동 로그 및 실시간 신호","गतिविधि लॉग और लाइव संकेत","Log Aktivitas & Sinyal Langsung"]
});
const supported=new Set(langs),saved=(()=>{try{return localStorage.getItem("noxbot-language")}catch{return null}})();
const browser=(navigator.languages||[navigator.language||"ar"]).map(x=>String(x).toLowerCase().split("-")[0]).find(x=>supported.has(x));
let current=supported.has(saved)?saved:(browser||"ar");
const originals=new WeakMap(),attrOriginals=new WeakMap();
const pick=(key,lang)=>{const row=dict[key];return row?row[langs.indexOf(lang)]||row[1]||key:key};
function translateNode(node){if(node.nodeType===Node.TEXT_NODE){let record=originals.get(node);let original;if(!record){original=node.nodeValue;record={original,lastApplied:original};originals.set(node,record);}else if(node.nodeValue===record.lastApplied){original=record.original;}else{original=node.nodeValue;record.original=original;}if(!original||!original.trim())return;const translated=pick(original.trim(),current);const next=translated!==original.trim()?original.replace(original.trim(),translated):original;if(node.nodeValue!==next)node.nodeValue=next;record.lastApplied=next;return;}
if(node.nodeType!==Node.ELEMENT_NODE)return;
for(const attr of ["placeholder","title","aria-label"]){if(node.hasAttribute(attr)){let map=attrOriginals.get(node);if(!map){map={};attrOriginals.set(node,map)}if(!(attr in map))map[attr]=node.getAttribute(attr);node.setAttribute(attr,pick(map[attr],current));}}
for(const child of node.childNodes)translateNode(child);
}
function apply(lang){if(!supported.has(lang))return;current=lang;try{localStorage.setItem("noxbot-language",lang)}catch{}
document.documentElement.lang=lang;document.documentElement.dir=lang==="ar"?"rtl":"ltr";document.body.dataset.language=lang;
translateNode(document.body);const selector=document.getElementById("noxbotLanguage");if(selector&&selector.value!==lang)selector.value=lang;
}
function install(){const host=document.querySelector(".pro-navbar,.top")||document.body;const wrap=document.createElement("label");wrap.className="noxbot-language-wrap";wrap.setAttribute("aria-label","Language");
const select=document.createElement("select");select.id="noxbotLanguage";select.className="noxbot-language-select";select.setAttribute("aria-label","Language");
langs.forEach((code,i)=>{const option=document.createElement("option");option.value=code;option.textContent=flags[i]+" "+names[i];select.append(option)});select.value=current;select.addEventListener("change",()=>apply(select.value));wrap.append(select);host.append(wrap);
const style=document.createElement("style");style.textContent='.noxbot-language-wrap{display:inline-flex;align-items:center;gap:6px;margin-inline-start:auto;z-index:20}.noxbot-language-select{min-width:125px;max-width:165px;padding:8px 10px;border-radius:10px;border:1px solid rgba(90,160,205,.38);background:#102239;color:#eaf5ff;font:inherit;font-size:13px;cursor:pointer}.noxbot-language-select:focus{outline:2px solid #38bdf8;outline-offset:2px}html[dir="ltr"] body{text-align:left}html[dir="rtl"] body{text-align:right}@media(max-width:600px){.noxbot-language-select{min-width:108px;max-width:130px}}';document.head.append(style);
apply(current);
const observer=new MutationObserver(records=>{for(const record of records){if(record.type==="characterData")translateNode(record.target);else for(const node of record.addedNodes)translateNode(node);}});
observer.observe(document.body,{subtree:true,childList:true,characterData:true});
}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",install,{once:true});else install();
window.NoxI18n={setLanguage:apply,getLanguage:()=>current,languages:langs};
})();