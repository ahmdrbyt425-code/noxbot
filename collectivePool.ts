import http from 'http';
import {
  Connection,
  PublicKey,
  Keypair,
  SystemProgram,
  Transaction,
  sendAndConfirmTransaction,
  LAMPORTS_PER_SOL,
} from '@solana/web3.js';
import bs58 from 'bs58';

// ==========================================
// 1. الإعدادات والاتصال بشبكة Solana
// ==========================================
const RPC_URL = process.env.RPC_ENDPOINT || 'https://api.mainnet-beta.solana.com';
const connection = new Connection(RPC_URL, 'confirmed');

if (!process.env.PRIVATE_KEY) {
  throw new Error('متغير PRIVATE_KEY غير موجود في إعدادات البيئة!');
}

const botKeypair = Keypair.fromSecretKey(bs58.decode(process.env.PRIVATE_KEY));
export const BOT_PUBLIC_KEY = botKeypair.publicKey.toBase58();

const DEPOSIT_FEE_RATE = 0.005;    // 0.5%
const WITHDRAW_FEE_RATE = 0.005;   // 0.5%
const PERFORMANCE_FEE_RATE = 0.03; // 3%
const ADMIN_SECRET = (process.env.ADMIN_SECRET || '').trim();
if (!ADMIN_SECRET) {
  throw new Error('ADMIN_SECRET مطلوب لتشغيل خادم التداول الجماعي؛ تم رفض كلمة المرور الافتراضية غير الآمنة.');
}

// ==========================================
// 2. التخزين المباشر في الـ RAM
// ==========================================
export interface Participant {
  walletAddress: string;
  availableSol: number;
  allocatedSol: number;
  highWaterMark: number;
  totalDeposited: number;
  totalWithdrawn: number;
  netProfitSol: number;
  joinedAt: string;
}

export interface PoolState {
  participants: Record<string, Participant>;
  processedSignatures: Set<string>;
  platformFeesCollectedSol: number;
  tradingEnabled: boolean;
  tradesHistory: Array<{
    id: string;
    tokenMint: string;
    totalInvested: number;
    netPnl: number;
    gasUsed: number;
    timestamp: string;
  }>;
}

// كائن الذاكرة الدائم طوال فترة تشغيل البوت في RAM
const ramState: PoolState = {
  participants: {},
  processedSignatures: new Set<string>(),
  platformFeesCollectedSol: 0,
  tradingEnabled: true,
  tradesHistory: [],
};

// ==========================================
// 3. دوال التداول الجماعي (تُستدعى من البوت)
// ==========================================

export function allocatePoolForTrade(maxAllocationRatio = 0.8): {
  totalAllocatedSol: number;
  snapshot: Record<string, number>;
} {
  if (!ramState.tradingEnabled) return { totalAllocatedSol: 0, snapshot: {} };

  const snapshot: Record<string, number> = {};
  let totalAllocatedSol = 0;

  for (const [wallet, p] of Object.entries(ramState.participants)) {
    if (p.availableSol > 0.005) {
      const share = Number((p.availableSol * maxAllocationRatio).toFixed(6));
      p.availableSol = Number((p.availableSol - share).toFixed(6));
      p.allocatedSol = Number((p.allocatedSol + share).toFixed(6));
      snapshot[wallet] = share;
      totalAllocatedSol += share;
    }
  }

  return { totalAllocatedSol, snapshot };
}

export function distributeTradeResult(
  tokenMint: string,
  grossPnlSol: number,
  actualGasSol: number,
  sharesSnapshot: Record<string, number>
): void {
  const netPoolPnl = grossPnlSol - actualGasSol;
  const totalInvested = Object.values(sharesSnapshot).reduce((a, b) => a + b, 0);

  if (totalInvested <= 0) return;

  for (const [wallet, invested] of Object.entries(sharesSnapshot)) {
    const p = ramState.participants[wallet];
    if (!p) continue;

    const ratio = invested / totalInvested;
    const rawSharePnl = netPoolPnl * ratio;

    p.allocatedSol = Math.max(0, Number((p.allocatedSol - invested).toFixed(6)));
    let equityBeforeFee = p.availableSol + invested + rawSharePnl;
    let perfFee = 0;

    // عمولة 3% على صافي الأرباح المحققة فقط بعد تجاوز أعلى رصيد سابق (High-Water Mark)
    if (rawSharePnl > 0 && equityBeforeFee > p.highWaterMark) {
      const taxableProfit = Math.min(rawSharePnl, equityBeforeFee - p.highWaterMark);
      perfFee = taxableProfit * PERFORMANCE_FEE_RATE;
      equityBeforeFee -= perfFee;
      p.highWaterMark = equityBeforeFee;
      ramState.platformFeesCollectedSol += perfFee;
    }

    p.availableSol = Math.max(0, Number(equityBeforeFee.toFixed(6)));
    p.netProfitSol = Number((p.netProfitSol + (rawSharePnl - perfFee)).toFixed(6));
  }

  ramState.tradesHistory.unshift({
    id: Date.now().toString(),
    tokenMint,
    totalInvested: Number(totalInvested.toFixed(4)),
    netPnl: Number(netPoolPnl.toFixed(4)),
    gasUsed: Number(actualGasSol.toFixed(5)),
    timestamp: new Date().toISOString(),
  });

  if (ramState.tradesHistory.length > 50) ramState.tradesHistory.length = 50;
}

// ==========================================
// 4. التحقق من الإيداع والسحب على شبكة Solana
// ==========================================
async function verifyAndCreditDeposit(signatureInput: string, payoutWallet: string) {
  const signature = signatureInput.includes('/tx/')
    ? signatureInput.split('/tx/')[1].split('?')[0].trim()
    : signatureInput.trim();

  new PublicKey(payoutWallet);

  if (ramState.processedSignatures.has(signature)) {
    throw new Error('تم احتساب هذه المعاملة مسبقاً.');
  }

  const tx = await connection.getParsedTransaction(signature, {
    maxSupportedTransactionVersion: 0,
    commitment: 'finalized',
  });

  if (!tx || tx.meta?.err) {
    throw new Error('المعاملة غير موجودة أو لم تكتمل بعد على شبكة Solana.');
  }

  const accountKeys = tx.transaction.message.accountKeys;
  const botIndex = accountKeys.findIndex((k) => k.pubkey.toBase58() === BOT_PUBLIC_KEY);

  if (botIndex === -1 || !tx.meta) {
    throw new Error('هذا التحويل لم يُرسل إلى محفظة البوت.');
  }

  const receivedLamports = tx.meta.postBalances[botIndex] - tx.meta.preBalances[botIndex];
  if (receivedLamports <= 0) {
    throw new Error('قيمة الإيداع غير صالحة.');
  }

  const grossSol = receivedLamports / LAMPORTS_PER_SOL;
  const depositFee = grossSol * DEPOSIT_FEE_RATE;
  const netSol = grossSol - depositFee;

  if (!ramState.participants[payoutWallet]) {
    ramState.participants[payoutWallet] = {
      walletAddress: payoutWallet,
      availableSol: 0,
      allocatedSol: 0,
      highWaterMark: 0,
      totalDeposited: 0,
      totalWithdrawn: 0,
      netProfitSol: 0,
      joinedAt: new Date().toISOString(),
    };
  }

  const p = ramState.participants[payoutWallet];
  p.availableSol = Number((p.availableSol + netSol).toFixed(6));
  p.totalDeposited = Number((p.totalDeposited + grossSol).toFixed(6));
  p.highWaterMark = Number((p.highWaterMark + netSol).toFixed(6));

  ramState.platformFeesCollectedSol = Number((ramState.platformFeesCollectedSol + depositFee).toFixed(6));
  ramState.processedSignatures.add(signature);

  return { netSol, depositFee, currentBalance: p.availableSol };
}

async function processWithdrawal(walletAddress: string, amountSol: number) {
  const p = ramState.participants[walletAddress];

  if (!p || p.availableSol < amountSol || amountSol <= 0.002) {
    throw new Error('الرصيد المتاح غير كافٍ أو مرتبط بصفقة مفتوحة حالياً.');
  }

  const withdrawFee = amountSol * WITHDRAW_FEE_RATE;
  const estimatedGas = 0.000005;
  const netSendSol = amountSol - withdrawFee - estimatedGas;

  p.availableSol = Number((p.availableSol - amountSol).toFixed(6));
  p.totalWithdrawn = Number((p.totalWithdrawn + amountSol).toFixed(6));
  ramState.platformFeesCollectedSol = Number((ramState.platformFeesCollectedSol + withdrawFee).toFixed(6));

  try {
    const tx = new Transaction().add(
      SystemProgram.transfer({
        fromPubkey: botKeypair.publicKey,
        toPubkey: new PublicKey(walletAddress),
        lamports: Math.floor(netSendSol * LAMPORTS_PER_SOL),
      })
    );

    const sig = await sendAndConfirmTransaction(connection, tx, [botKeypair]);
    return { signature: sig, netSentSol: netSendSol, fee: withdrawFee };
  } catch {
    p.availableSol = Number((p.availableSol + amountSol).toFixed(6));
    p.totalWithdrawn = Number((p.totalWithdrawn - amountSol).toFixed(6));
    ramState.platformFeesCollectedSol = Number((ramState.platformFeesCollectedSol - withdrawFee).toFixed(6));
    throw new Error('فشل التحويل على شبكة Solana، تم إعادة رصيدك بالكامل.');
  }
}

// ==========================================
// 5. الواجهة المدمجة (HTML/CSS/JS)
// ==========================================
const DASHBOARD_HTML = `<!DOCTYPE html>
<html lang="ar" dir="rtl">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Noxbot | التداول الجماعي الذكي على Solana</title>
  <style>
    body { font-family: system-ui, -apple-system, sans-serif; background: #0b0f19; color: #e2e8f0; margin: 0; padding: 16px; }
    .container { max-width: 680px; margin: auto; }
    .card { background: #131b2e; border: 1px solid #1e293b; border-radius: 14px; padding: 20px; margin-bottom: 16px; }
    h1, h2 { margin-top: 0; color: #38bdf8; font-size: 1.25rem; }
    .wallet-box { background: #090d16; padding: 12px; border-radius: 8px; font-family: monospace; word-break: break-all; display: flex; justify-content: space-between; align-items: center; gap: 10px; border: 1px dashed #38bdf8; }
    input { width: 100%; padding: 12px; margin: 6px 0 14px; border-radius: 8px; border: 1px solid #334155; background: #090d16; color: #fff; box-sizing: border-box; font-size: 14px; }
    button { background: #0284c7; color: #fff; border: none; padding: 12px 18px; border-radius: 8px; cursor: pointer; font-weight: bold; width: 100%; font-size: 15px; }
    button:hover { background: #0369a1; }
    .btn-withdraw { background: #059669; }
    .btn-withdraw:hover { background: #047857; }
    .stats { display: grid; grid-template-columns: repeat(3, 1fr); gap: 10px; text-align: center; }
    .stat-item { background: #090d16; padding: 12px; border-radius: 8px; border: 1px solid #1e293b; }
    .small { font-size: 12px; color: #94a3b8; line-height: 1.6; }
    .msg { margin-top: 10px; font-size: 13px; color: #38bdf8; }
  </style>
</head>
<body>
  <div class="container">
    <div class="card">
      <h1>⚡ Noxbot — التداول الجماعي الذكي على Solana</h1>
      <p class="small">اشتراك مجاني • عمولة إيداع 0.5% • عمولة سحب 0.5% • عمولة أداء 3% من صافي الربح فقط</p>
      <div class="stats">
        <div class="stat-item"><div class="small">إجمالي الصندوق</div><strong id="totalPool">0 SOL</strong></div>
        <div class="stat-item"><div class="small">المشاركون</div><strong id="usersCount">0</strong></div>
        <div class="stat-item"><div class="small">الصفقات المنفذة</div><strong id="tradesCount">0</strong></div>
      </div>
    </div>

    <div class="card">
      <h2>1. شارك برأس مالك فوراً (بدون تسجيل)</h2>
      <p class="small">حوّل مبلغ SOL الذي ترغب بالمشاركة به إلى محفظة البوت التالية:</p>
      <div class="wallet-box">
        <span id="botWallet">جاري التحميل...</span>
        <button style="width:auto; padding:8px 14px;" onclick="copyWallet()">نسخ</button>
      </div>
      <br />
      <label class="small">عنوان محفظة Solana الخاصة بك (التي ستستلم عليها الأرباح ورأس المال):</label>
      <input type="text" id="userWallet" placeholder="أدخل عنوان محفظتك على Solana" />

      <label class="small">رمز معاملة التحويل (Signature) أو رابط Solscan:</label>
      <input type="text" id="txSig" placeholder="الصق رمز المعاملة هنا بعد التحويل" />

      <button onclick="submitDeposit()">تأكيد الإيداع وبدء التداول الآلي</button>
      <div id="depositMsg" class="msg"></div>
    </div>

    <div class="card">
      <h2>2. متابعة رصيدك أو سحب أموالك</h2>
      <input type="text" id="checkWallet" placeholder="أدخل عنوان محفظتك للاستعلام أو السحب" />
      <button onclick="checkBalance()">عرض رصيدي وأرباحي</button>

      <div id="userDetails" style="display:none; margin-top:15px;">
        <div class="stats">
          <div class="stat-item"><div class="small">الرصيد المتاح</div><strong id="uAvail">0 SOL</strong></div>
          <div class="stat-item"><div class="small">في صفقة مفتوحة</div><strong id="uAlloc">0 SOL</strong></div>
          <div class="stat-item"><div class="small">صافي الأرباح</div><strong id="uPnl">0 SOL</strong></div>
        </div>
        <br />
        <button class="btn-withdraw" onclick="withdrawAll()">سحب الرصيد المتاح إلى محفظتي (عمولة 0.5%)</button>
      </div>
      <div id="withdrawMsg" class="msg"></div>
    </div>
  </div>

  <script>
    async function loadInfo() {
      const res = await fetch('/api/pool-info');
      const data = await res.json();
      document.getElementById('botWallet').innerText = data.botWallet;
      document.getElementById('totalPool').innerText = data.totalSol.toFixed(3) + ' SOL';
      document.getElementById('usersCount').innerText = data.participantsCount;
      document.getElementById('tradesCount').innerText = data.tradesCount;
    }

    function copyWallet() {
      navigator.clipboard.writeText(document.getElementById('botWallet').innerText);
      alert('تم نسخ عنوان محفظة البوت!');
    }

    async function submitDeposit() {
      const wallet = document.getElementById('userWallet').value.trim();
      const signature = document.getElementById('txSig').value.trim();
      const msg = document.getElementById('depositMsg');
      msg.innerText = 'جاري التحقق من المعاملة على شبكة Solana...';
      const res = await fetch('/api/deposit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ wallet, signature })
      });
      const data = await res.json();
      msg.innerText = data.message || data.error;
      loadInfo();
    }

    async function checkBalance() {
      const wallet = document.getElementById('checkWallet').value.trim();
      const res = await fetch('/api/balance?wallet=' + encodeURIComponent(wallet));
      const data = await res.json();
      if (data.error) return alert(data.error);
      document.getElementById('userDetails').style.display = 'block';
      document.getElementById('uAvail').innerText = data.availableSol.toFixed(4) + ' SOL';
      document.getElementById('uAlloc').innerText = data.allocatedSol.toFixed(4) + ' SOL';
      document.getElementById('uPnl').innerText = data.netProfitSol.toFixed(4) + ' SOL';
    }

    async function withdrawAll() {
      const wallet = document.getElementById('checkWallet').value.trim();
      const avail = parseFloat(document.getElementById('uAvail').innerText);
      if (!confirm('تأكيد سحب ' + avail + ' SOL إلى محفظتك بعد خصم 0.5% عمولة؟')) return;
      const msg = document.getElementById('withdrawMsg');
      msg.innerText = 'جاري إرسال التحويل عبر شبكة Solana...';
      const res = await fetch('/api/withdraw', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ wallet, amountSol: avail })
      });
      const data = await res.json();
      msg.innerText = data.message || data.error;
      checkBalance();
      loadInfo();
    }

    loadInfo();
  </script>
</body>
</html>`;

// ==========================================
// 6. تشغيل خادم الويب المدمج (RAM Only)
// ==========================================
export function startCollectiveServer(port = Number(process.env.PORT) || 3000) {
  const server = http.createServer(async (req, res) => {
    const url = new URL(req.url || '/', `http://${req.headers.host}`);

    const sendJson = (code: number, obj: unknown) => {
      res.writeHead(code, { 'Content-Type': 'application/json; charset=utf-8' });
      res.end(JSON.stringify(obj));
    };

    const readBody = (): Promise<any> =>
      new Promise((resolve) => {
        let data = '';
        req.on('data', (chunk) => (data += chunk));
        req.on('end', () => {
          try {
            resolve(JSON.parse(data || '{}'));
          } catch {
            resolve({});
          }
        });
      });

    try {
      if (req.method === 'GET' && url.pathname === '/') {
        res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
        return res.end(DASHBOARD_HTML);
      }

      if (req.method === 'GET' && url.pathname === '/api/pool-info') {
        const participants = Object.values(ramState.participants);
        const totalSol = participants.reduce((sum, p) => sum + p.availableSol + p.allocatedSol, 0);
        return sendJson(200, {
          botWallet: BOT_PUBLIC_KEY,
          totalSol,
          participantsCount: participants.length,
          tradesCount: ramState.tradesHistory.length,
        });
      }

      if (req.method === 'GET' && url.pathname === '/api/balance') {
        const wallet = url.searchParams.get('wallet') || '';
        const p = ramState.participants[wallet];
        if (!p) return sendJson(404, { error: 'لم يتم العثور على إيداعات مسجلة لهذه المحفظة.' });
        return sendJson(200, p);
      }

      if (req.method === 'POST' && url.pathname === '/api/deposit') {
        const { wallet, signature } = await readBody();
        if (!wallet || !signature) return sendJson(400, { error: 'يرجى إدخال عنوان المحفظة ورمز المعاملة.' });
        const result = await verifyAndCreditDeposit(signature, wallet);
        return sendJson(200, {
          message: `تم تأكيد الإيداع بنجاح! أُضيف ${result.netSol.toFixed(4)} SOL (بعد خصم 0.5% عمولة).`,
        });
      }

      if (req.method === 'POST' && url.pathname === '/api/withdraw') {
        const { wallet, amountSol } = await readBody();
        const result = await processWithdrawal(wallet, Number(amountSol));
        return sendJson(200, {
          message: `تم إرسال ${result.netSentSol.toFixed(4)} SOL إلى محفظتك! رمز المعاملة: ${result.signature}`,
        });
      }

      // تصدير نسخة احتياطية من الرام للمالك قبل إعادة تشغيل Render
      if (req.method === 'GET' && url.pathname === '/api/admin/export') {
        if (url.searchParams.get('secret') !== ADMIN_SECRET) return sendJson(401, { error: 'غير مصرح' });
        return sendJson(200, {
          participants: ramState.participants,
          processedSignatures: Array.from(ramState.processedSignatures),
          platformFeesCollectedSol: ramState.platformFeesCollectedSol,
          tradesHistory: ramState.tradesHistory,
        });
      }

      // استعادة النسخة الاحتياطية إلى الرام بعد إعادة التشغيل
      if (req.method === 'POST' && url.pathname === '/api/admin/import') {
        if (url.searchParams.get('secret') !== ADMIN_SECRET) return sendJson(401, { error: 'غير مصرح' });
        const backup = await readBody();
        if (backup.participants) ramState.participants = backup.participants;
        if (Array.isArray(backup.processedSignatures)) {
          ramState.processedSignatures = new Set(backup.processedSignatures);
        }
        if (typeof backup.platformFeesCollectedSol === 'number') {
          ramState.platformFeesCollectedSol = backup.platformFeesCollectedSol;
        }
        if (Array.isArray(backup.tradesHistory)) ramState.tradesHistory = backup.tradesHistory;
        return sendJson(200, { message: 'تمت استعادة البيانات إلى الرام بنجاح!' });
      }

      sendJson(404, { error: 'Not Found' });
    } catch (err: any) {
      sendJson(400, { error: err.message || 'حدث خطأ غير متوقع' });
    }
  });

  server.listen(port, () => {
    console.log(`Noxbot Collective UI (RAM Mode) running on port ${port}`);
  });
}
