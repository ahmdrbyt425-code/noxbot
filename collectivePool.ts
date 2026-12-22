/**
 * Noxbot Collective Pool — persistent Solana pool service.
 *
 * Requires PostgreSQL (DATABASE_URL), SOLANA_RPC_URL, COLLECTIVE_PRIVATE_KEY,
 * Deposits are free. Withdrawals charge 3% plus the actual network fee.
 * Trading allocation is opt-in and requires both COLLECTIVE_TRADING_ENABLED
 * and LIVE_TRADING_ENABLED. This module is a separate service; the main
 * index.ts trading engine must explicitly call the exported trade hooks.
 */
import postgres from "npm:postgres@3.4.5";
import { COLLECTIVE_PAGE } from "./collectivePage.ts";
import nacl from "npm:tweetnacl@1.0.3";
import bs58 from "npm:bs58@5.0.0";
import {
  Connection,
  Keypair,
  PublicKey,
  SystemProgram,
  Transaction,
} from "npm:@solana/web3.js@1.95.8";
import {
  calculateWithdrawal,
  createTradeSnapshot,
  settleTrade,
  sumVerifiedIncomingTransfers,
  formatLamports,
  parseSolToLamports,
  type TradeSnapshot,
} from "./collectivePoolCore.ts";

const env = (name: string) => (Deno.env.get(name) || "").trim();
const PORT = Number(env("COLLECTIVE_POOL_PORT")) || 3001;
const RPC_URL = env("SOLANA_RPC_URL") || "https://api.mainnet-beta.solana.com";
const DATABASE_URL = env("DATABASE_URL");
const PRIVATE_KEY = env("COLLECTIVE_PRIVATE_KEY");
const POOL_ENABLED = env("COLLECTIVE_POOL_ENABLED") === "true";
const DEPOSITS_ENABLED = env("COLLECTIVE_DEPOSITS_ENABLED") === "true";
const WITHDRAWALS_ENABLED = env("COLLECTIVE_WITHDRAWALS_ENABLED") === "true";
const TRADING_ENABLED =
  env("COLLECTIVE_TRADING_ENABLED") === "true" &&
  env("LIVE_TRADING_ENABLED") === "true";

if (!DATABASE_URL) throw new Error("DATABASE_URL مطلوب لتخزين سجلات الصندوق بشكل دائم.");
if (!PRIVATE_KEY) throw new Error("COLLECTIVE_PRIVATE_KEY غير مضبوط؛ لن يبدأ خادم الصندوق.");

const secretKey = PRIVATE_KEY.startsWith("[")
  ? Uint8Array.from(JSON.parse(PRIVATE_KEY))
  : bs58.decode(PRIVATE_KEY);
const botKeypair = Keypair.fromSecretKey(secretKey);
const botWallet = botKeypair.publicKey.toBase58();
const EXPECTED_POOL_WALLET = "D9qydTe5mRQv2jHRYs313vcWLGnCtVb4qPT6pubBK6ww";
if (botWallet !== EXPECTED_POOL_WALLET) throw new Error("مفتاح الصندوق لا يطابق العنوان المعتمد؛ أوقفنا الخدمة لحماية الأموال.");

const sql = postgres(DATABASE_URL, { ssl: "require", max: 8, idle_timeout: 20 });
const connection = new Connection(RPC_URL, "confirmed");
const encoder = new TextEncoder();
const LAMPORTS_PER_SOL = 1_000_000_000n;
const SESSION_TTL_SECONDS = 60 * 60 * 12;
const MAX_BODY_BYTES = 16_384;
let depositScanInProgress = false;
let lastDepositScanAt: string | null = null;
let lastDepositScanFailed = false;
const DEPOSIT_SCAN_INTERVAL_MS = 15_000;

async function initializeDatabase() {
  await sql`
    CREATE TABLE IF NOT EXISTS pool_participants (
      wallet TEXT PRIMARY KEY,
      available_lamports BIGINT NOT NULL DEFAULT 0 CHECK (available_lamports >= 0),
      allocated_lamports BIGINT NOT NULL DEFAULT 0 CHECK (allocated_lamports >= 0),
      total_deposited_lamports BIGINT NOT NULL DEFAULT 0,
      total_withdrawn_lamports BIGINT NOT NULL DEFAULT 0,
      net_profit_lamports BIGINT NOT NULL DEFAULT 0,
      joined_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    )
  `;
  await sql`
    CREATE TABLE IF NOT EXISTS pool_deposits (
      signature TEXT PRIMARY KEY,
      wallet TEXT NOT NULL REFERENCES pool_participants(wallet),
      amount_lamports BIGINT NOT NULL CHECK (amount_lamports > 0),
      confirmed_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    )
  `;
  await sql`
    CREATE TABLE IF NOT EXISTS pool_trades (
      trade_id TEXT PRIMARY KEY,
      token_mint TEXT NOT NULL,
      opened_at TIMESTAMPTZ NOT NULL,
      closed_at TIMESTAMPTZ,
      total_invested_lamports BIGINT NOT NULL,
      snapshot JSONB NOT NULL,
      gross_pnl_lamports BIGINT,
      gas_lamports BIGINT,
      status TEXT NOT NULL CHECK (status IN ('open','closed','needs_review','cancelled'))
    )
  `;
  await sql`
    ALTER TABLE pool_trades ADD COLUMN IF NOT EXISTS other_costs_lamports BIGINT NOT NULL DEFAULT 0
  `;
  await sql`
    CREATE TABLE IF NOT EXISTS pool_ledger (
      id BIGSERIAL PRIMARY KEY,
      wallet TEXT NOT NULL,
      entry_type TEXT NOT NULL,
      amount_lamports BIGINT NOT NULL,
      reference TEXT NOT NULL UNIQUE,
      details JSONB NOT NULL DEFAULT '{}'::jsonb,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    )
  `;
  await sql`
    CREATE TABLE IF NOT EXISTS pool_withdrawals (
      withdrawal_id TEXT PRIMARY KEY,
      wallet TEXT NOT NULL REFERENCES pool_participants(wallet),
      idempotency_key TEXT NOT NULL UNIQUE,
      gross_lamports BIGINT NOT NULL,
      platform_fee_lamports BIGINT NOT NULL,
      estimated_network_fee_lamports BIGINT NOT NULL,
      actual_network_fee_lamports BIGINT,
      net_lamports BIGINT NOT NULL,
      signature TEXT,
      status TEXT NOT NULL CHECK (status IN ('reserved','submitted','confirmed','failed','needs_review')),
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    )
  `;
  await sql`
    CREATE TABLE IF NOT EXISTS pool_auth_challenges (
      wallet TEXT PRIMARY KEY,
      nonce TEXT NOT NULL,
      expires_at TIMESTAMPTZ NOT NULL
    )
  `;
  await sql`
    CREATE TABLE IF NOT EXISTS pool_sessions (
      token_hash TEXT PRIMARY KEY,
      wallet TEXT NOT NULL,
      expires_at TIMESTAMPTZ NOT NULL,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    )
  `;
  await sql`
    CREATE INDEX IF NOT EXISTS pool_ledger_wallet_created_idx
    ON pool_ledger(wallet, created_at DESC)
  `;
  await sql`
    CREATE TABLE IF NOT EXISTS pool_deposit_scan_state (
      scanner TEXT PRIMARY KEY,
      last_signature TEXT,
      updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    )
  `;
}

function json(response: unknown, status = 200) {
  return new Response(JSON.stringify(response), {
    status,
    headers: {
      "content-type": "application/json; charset=utf-8",
      "cache-control": "no-store",
      "x-content-type-options": "nosniff",
      "referrer-policy": "same-origin",
    },
  });
}

async function readJson(req: Request): Promise<Record<string, unknown>> {
  const length = Number(req.headers.get("content-length") || 0);
  if (length > MAX_BODY_BYTES) throw new Error("حجم الطلب أكبر من المسموح.");
  const raw = await req.text();
  if (new TextEncoder().encode(raw).length > MAX_BODY_BYTES) throw new Error("حجم الطلب أكبر من المسموح.");
  const parsed = JSON.parse(raw || "{}");
  if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) throw new Error("صيغة الطلب غير صحيحة.");
  return parsed as Record<string, unknown>;
}

function validWallet(value: unknown): string {
  if (typeof value !== "string") throw new Error("عنوان المحفظة مطلوب.");
  const wallet = new PublicKey(value).toBase58();
  if (wallet === botWallet) throw new Error("عنوان الصندوق الموحد لا يمكن تسجيله كحساب مشترك.");
  return wallet;
}

async function sha256(value: string): Promise<string> {
  const digest = await crypto.subtle.digest("SHA-256", encoder.encode(value));
  return Array.from(new Uint8Array(digest), b => b.toString(16).padStart(2, "0")).join("");
}

async function authenticate(req: Request): Promise<string> {
  const token = (req.headers.get("authorization") || "").replace(/^Bearer\s+/i, "").trim();
  if (!token || token.length < 32) throw new Error("يلزم ربط المحفظة وتوقيع طلب الدخول أولاً.");
  const tokenHash = await sha256(token);
  const rows = await sql`
    SELECT wallet FROM pool_sessions
    WHERE token_hash = ${tokenHash} AND expires_at > NOW()
    LIMIT 1
  `;
  if (!rows.length) throw new Error("جلسة الدخول منتهية أو غير صالحة؛ أعد ربط المحفظة.");
  return rows[0].wallet as string;
}

async function createChallenge(walletInput: unknown) {
  const wallet = validWallet(walletInput);
  const nonceBytes = crypto.getRandomValues(new Uint8Array(32));
  const nonce = bs58.encode(nonceBytes);
  await sql`
    INSERT INTO pool_auth_challenges(wallet, nonce, expires_at)
    VALUES (${wallet}, ${nonce}, NOW() + INTERVAL '5 minutes')
    ON CONFLICT(wallet) DO UPDATE SET nonce = EXCLUDED.nonce, expires_at = EXCLUDED.expires_at
  `;
  return { wallet, nonce, message: `Noxbot login: ${wallet}\nNonce: ${nonce}` };
}

async function verifyChallenge(walletInput: unknown, nonceInput: unknown, signatureInput: unknown) {
  const wallet = validWallet(walletInput);
  if (typeof nonceInput !== "string" || typeof signatureInput !== "string") {
    throw new Error("بيانات توقيع الدخول غير مكتملة.");
  }
  const signature = bs58.decode(signatureInput);
  const message = encoder.encode(`Noxbot login: ${wallet}\nNonce: ${nonceInput}`);
  const tokenBytes = crypto.getRandomValues(new Uint8Array(32));
  const token = bs58.encode(tokenBytes);
  const tokenHash = await sha256(token);
  await sql.begin(async tx => {
    const rows = await tx`
      SELECT nonce FROM pool_auth_challenges
      WHERE wallet = ${wallet} AND nonce = ${nonceInput} AND expires_at > NOW()
      FOR UPDATE
    `;
    if (!rows.length) throw new Error("رمز التحقق منتهي أو مستخدم سابقًا.");
    const verified = nacl.sign.detached.verify(message, signature, new PublicKey(wallet).toBytes());
    if (!verified) throw new Error("توقيع المحفظة غير صحيح.");
    const consumed = await tx`DELETE FROM pool_auth_challenges WHERE wallet = ${wallet} AND nonce = ${nonceInput} RETURNING wallet`;
    if (!consumed.length) throw new Error("تم استخدام رمز التحقق بالفعل؛ أعد المحاولة.");
    await tx`
      INSERT INTO pool_sessions(token_hash, wallet, expires_at)
      VALUES (${tokenHash}, ${wallet}, NOW() + INTERVAL '12 hours')
    `;
  });
  return { token, wallet, expiresInSeconds: SESSION_TTL_SECONDS };
}
async function creditVerifiedDeposit(signature: string, wallet: string, amount: bigint) {
  if (amount <= 0n) throw new Error("مبلغ الإيداع غير صالح.");
  if (wallet === botWallet) throw new Error("لا يمكن تسجيل محفظة الصندوق كمودع.");
  await sql.begin(async db => {
    await db`
      INSERT INTO pool_participants(wallet)
      VALUES (${wallet})
      ON CONFLICT(wallet) DO NOTHING
    `;
    const inserted = await db`
      INSERT INTO pool_deposits(signature, wallet, amount_lamports)
      VALUES (${signature}, ${wallet}, ${amount.toString()})
      ON CONFLICT(signature) DO NOTHING
      RETURNING signature
    `;
    if (!inserted.length) throw new Error("تم احتساب هذه المعاملة من قبل.");
    await db`
      UPDATE pool_participants
      SET available_lamports = available_lamports + ${amount.toString()},
          total_deposited_lamports = total_deposited_lamports + ${amount.toString()},
          updated_at = NOW()
      WHERE wallet = ${wallet}
    `;
    await db`
      INSERT INTO pool_ledger(wallet, entry_type, amount_lamports, reference, details)
      VALUES (${wallet}, 'deposit', ${amount.toString()}, ${"deposit:" + signature},
        ${db.json({ signature, depositFeeBps: 0, source: "solana_auto_monitor" })})
    `;
  });
  return {
    signature,
    grossLamports: amount.toString(),
    grossSol: formatLamports(amount),
    creditedLamports: amount.toString(),
    creditedSol: formatLamports(amount),
    depositFeeLamports: "0",
    depositFeeSol: "0",
  };
}

async function verifyAndCreditDeposit(signatureInput: unknown, wallet: string) {
  if (typeof signatureInput !== "string" || !signatureInput.trim()) throw new Error("رمز معاملة الإيداع مطلوب.");
  const signature = signatureInput.includes("/tx/")
    ? signatureInput.split("/tx/")[1].split("?")[0].trim()
    : signatureInput.trim();
  const tx = await connection.getParsedTransaction(signature, {
    maxSupportedTransactionVersion: 0,
    commitment: "finalized",
  });
  if (!tx || !tx.meta || tx.meta.err) throw new Error("المعاملة غير موجودة أو لم تصل إلى تأكيد نهائي.");
  const keys = tx.transaction.message.accountKeys;
  const sender = keys.find((key: any) => key.pubkey.toBase58() === wallet);
  if (!sender?.signer) throw new Error("محفظة المشترك لم توقّع معاملة الإيداع.");
  const instructions = tx.transaction.message.instructions as any[];
  const amount = sumVerifiedIncomingTransfers(instructions, wallet, botWallet);
  const botIndex = keys.findIndex((key: any) => key.pubkey.toBase58() === botWallet);
  if (botIndex < 0) throw new Error("محفظة الصندوق غير موجودة في سجل المعاملة.");
  const netReceived = BigInt(tx.meta.postBalances[botIndex] - tx.meta.preBalances[botIndex]);
  if (netReceived < amount) throw new Error("صافي المبلغ الذي وصل إلى الصندوق أقل من التحويل المسجل؛ لم يُحتسب الإيداع.");
  return await creditVerifiedDeposit(signature, wallet, amount);
}

async function initializeDepositScanner() {
  const existing = await sql`
    SELECT last_signature FROM pool_deposit_scan_state
    WHERE scanner = 'pool-wallet' LIMIT 1
  `;
  if (existing.length) return;
  const latest = await connection.getSignaturesForAddress(botKeypair.publicKey, { limit: 1 }, "finalized");
  const baseline = latest[0]?.signature ?? null;
  await sql`
    INSERT INTO pool_deposit_scan_state(scanner, last_signature)
    VALUES ('pool-wallet', ${baseline})
    ON CONFLICT(scanner) DO NOTHING
  `;
  console.log("Collective deposit monitor baseline initialized; only new deposits will be credited.");
}

async function scanIncomingDeposits() {
  if (!DEPOSITS_ENABLED || depositScanInProgress) return;
  depositScanInProgress = true;
  try {
    const state = await sql`
      SELECT last_signature FROM pool_deposit_scan_state
      WHERE scanner = 'pool-wallet' LIMIT 1
    `;
    if (!state.length) throw new Error("حالة مراقبة الإيداعات غير مهيأة.");
    const cursor = state[0].last_signature as string | null;
    let before: string | undefined;
    let cursorFound = !cursor;
    const pending: any[] = [];

    for (let pageNo = 0; pageNo < 20; pageNo++) {
      const options: any = { limit: 1000 };
      if (before) options.before = before;
      const page = await connection.getSignaturesForAddress(botKeypair.publicKey, options, "finalized");
      if (!page.length) {
        cursorFound = true;
        break;
      }
      const cursorIndex = cursor ? page.findIndex(item => item.signature === cursor) : -1;
      if (cursorIndex >= 0) {
        pending.push(...page.slice(0, cursorIndex));
        cursorFound = true;
        break;
      }
      pending.push(...page);
      before = page[page.length - 1].signature;
      if (page.length < 1000) {
        cursorFound = true;
        break;
      }
    }

    if (cursor && !cursorFound) {
      lastDepositScanFailed = true;
      console.error("Collective deposit monitor backlog exceeds the safe scan window; cursor was not advanced.");
      return;
    }

    for (const item of pending.reverse()) {
      if (!item.err) {
        const tx = await connection.getParsedTransaction(item.signature, {
          maxSupportedTransactionVersion: 0,
          commitment: "finalized",
        });
        if (!tx || !tx.meta) {
          lastDepositScanFailed = true;
          return;
        }
        if (!tx.meta.err) {
          const keys = tx.transaction.message.accountKeys as any[];
          const instructions = tx.transaction.message.instructions as any[];
          const botIndex = keys.findIndex((key: any) => key.pubkey.toBase58() === botWallet);
          const candidates: Array<{ wallet: string; amount: bigint }> = [];
          if (botIndex >= 0) {
            const netReceived = BigInt(tx.meta.postBalances[botIndex] - tx.meta.preBalances[botIndex]);
            if (netReceived > 0n) {
              const signers = keys
                .filter((key: any) => key.signer && key.pubkey.toBase58() !== botWallet)
                .map((key: any) => key.pubkey.toBase58());
              for (const wallet of [...new Set(signers)]) {
                try {
                  const amount = sumVerifiedIncomingTransfers(instructions, wallet, botWallet);
                  if (netReceived >= amount) candidates.push({ wallet, amount });
                } catch {
                  // This signer did not make a direct SOL transfer into the pool.
                }
              }
            }
          }
          if (candidates.length === 1) {
            try {
              await creditVerifiedDeposit(item.signature, candidates[0].wallet, candidates[0].amount);
              console.log(`Auto-credited deposit ${item.signature} for ${candidates[0].wallet}: ${formatLamports(candidates[0].amount)} SOL`);
            } catch (error) {
              if (!(error instanceof Error) || !error.message.includes("تم احتساب هذه المعاملة من قبل")) throw error;
            }
          } else if (candidates.length > 1) {
            console.warn(`Deposit ${item.signature} has multiple possible senders and was held for manual review.`);
          }
        }
      }
      await sql`
        UPDATE pool_deposit_scan_state
        SET last_signature = ${item.signature}, updated_at = NOW()
        WHERE scanner = 'pool-wallet'
      `;
    }
    lastDepositScanAt = new Date().toISOString();
    lastDepositScanFailed = false;
  } catch (error) {
    lastDepositScanFailed = true;
    console.error("Collective deposit monitor error:", error);
  } finally {
    depositScanInProgress = false;
  }
}

export async function allocatePoolForTrade(tokenMint: string, allocationBps = 8_000): Promise<TradeSnapshot> {
  if (!TRADING_ENABLED) throw new Error("تخصيص أموال المشتركين متوقف؛ فعّل COLLECTIVE_TRADING_ENABLED وLIVE_TRADING_ENABLED بعد الاختبارات.");
  new PublicKey(tokenMint);
  const tradeId = crypto.randomUUID();
  return await sql.begin(async db => {
    const rows = await db`
      SELECT wallet, available_lamports, allocated_lamports,
             EXTRACT(EPOCH FROM joined_at) * 1000 AS joined_ms
      FROM pool_participants
      WHERE available_lamports > 0
      ORDER BY wallet
      FOR UPDATE
    `;
    const participants = rows.map(row => ({
      wallet: row.wallet as string,
      availableLamports: BigInt(row.available_lamports),
      allocatedLamports: BigInt(row.allocated_lamports),
      joinedAt: Number(row.joined_ms),
    }));
    const openedAt = Date.now();
    const { snapshot, allocations } = createTradeSnapshot(
      tradeId, tokenMint, openedAt, participants, allocationBps,
    );
    if (snapshot.totalInvestedLamports <= 0n) throw new Error("لا يوجد رصيد متاح لتخصيصه للصفقة.");
    for (const [wallet, amount] of allocations) {
      const updated = await db`
        UPDATE pool_participants
        SET available_lamports = available_lamports - ${amount.toString()},
            allocated_lamports = allocated_lamports + ${amount.toString()},
            updated_at = NOW()
        WHERE wallet = ${wallet} AND available_lamports >= ${amount.toString()}
        RETURNING wallet
      `;
      if (!updated.length) throw new Error("تغير الرصيد أثناء التخصيص؛ أُلغيت العملية بالكامل.");
      await db`
        INSERT INTO pool_ledger(wallet, entry_type, amount_lamports, reference, details)
        VALUES (${wallet}, 'trade_allocate', ${(-amount).toString()},
          ${"trade-open:" + tradeId + ":" + wallet}, ${db.json({ tradeId, tokenMint })})
      `;
    }
    const savedSnapshot = {
      ...snapshot,
      totalInvestedLamports: snapshot.totalInvestedLamports.toString(),
      shares: snapshot.shares.map(share => ({
        wallet: share.wallet,
        investedLamports: share.investedLamports.toString(),
      })),
    };
    await db`
      INSERT INTO pool_trades(trade_id, token_mint, opened_at, total_invested_lamports, snapshot, status)
      VALUES (${tradeId}, ${tokenMint}, TO_TIMESTAMP(${openedAt / 1000}),
        ${snapshot.totalInvestedLamports.toString()}, ${db.json(savedSnapshot)}, 'open')
    `;
    return snapshot;
  });
}

export async function distributeTradeResult(
  tradeId: string,
  grossPnlLamports: bigint,
  actualGasLamports: bigint,
  otherCostsLamports = 0n,
) {
  if (!TRADING_ENABLED) throw new Error("تسوية الصفقات الجماعية متوقفة حتى تفعيل بوابات التداول.");
  return await sql.begin(async db => {
    const rows = await db`SELECT snapshot, status FROM pool_trades WHERE trade_id = ${tradeId} FOR UPDATE`;
    if (!rows.length) throw new Error("الصفقة غير موجودة في سجل الصندوق.");
    if (rows[0].status !== "open") throw new Error("تمت تسوية هذه الصفقة أو إيقافها مسبقاً.");
    const saved = rows[0].snapshot as any;
    const snapshot: TradeSnapshot = {
      ...saved,
      totalInvestedLamports: BigInt(saved.totalInvestedLamports),
      shares: saved.shares.map((share: any) => ({
        wallet: String(share.wallet),
        investedLamports: BigInt(share.investedLamports),
      })),
    };
    const actualCostsLamports = actualGasLamports + otherCostsLamports;
    const settlement = settleTrade(snapshot, grossPnlLamports, actualCostsLamports);
    for (const share of settlement.shares) {
      const updated = await db`
        UPDATE pool_participants
        SET allocated_lamports = allocated_lamports - ${share.investedLamports.toString()},
            available_lamports = available_lamports + ${share.returnedLamports.toString()},
            net_profit_lamports = net_profit_lamports + ${share.pnlLamports.toString()},
            updated_at = NOW()
        WHERE wallet = ${share.wallet} AND allocated_lamports >= ${share.investedLamports.toString()}
        RETURNING wallet
      `;
      if (!updated.length) throw new Error("رصيد التخصيص لا يطابق سجل الصفقة؛ أُلغيت التسوية للمراجعة.");
      await db`
        INSERT INTO pool_ledger(wallet, entry_type, amount_lamports, reference, details)
        VALUES (${share.wallet}, 'trade_settlement', ${share.returnedLamports.toString()},
          ${"trade-close:" + tradeId + ":" + share.wallet},
          ${db.json({ tradeId, investedLamports: share.investedLamports.toString(),
            returnedLamports: share.returnedLamports.toString(), grossPnlLamports: grossPnlLamports.toString(),
            actualGasLamports: actualGasLamports.toString(), otherCostsLamports: otherCostsLamports.toString(),
            pnlLamports: share.pnlLamports.toString() })})
      `;
    }
    await db`
      UPDATE pool_trades
      SET status = 'closed', closed_at = NOW(),
          gross_pnl_lamports = ${grossPnlLamports.toString()},
          gas_lamports = ${actualGasLamports.toString()},
          other_costs_lamports = ${otherCostsLamports.toString()}
      WHERE trade_id = ${tradeId}
    `;
    if (settlement.unallocatedLossLamports > 0n) {
      await db`
        UPDATE pool_trades SET status = 'needs_review' WHERE trade_id = ${tradeId}
      `;
    }
    return settlement;
  });
}

async function processWithdrawal(wallet: string, grossLamports: bigint, idempotencyKey: string) {
  if (!/^[A-Za-z0-9_-]{16,100}$/.test(idempotencyKey)) throw new Error("مفتاح منع تكرار السحب غير صالح.");
  if (grossLamports <= 0n) throw new Error("مبلغ السحب غير صالح.");
  const existing = await sql`SELECT * FROM pool_withdrawals WHERE idempotency_key = ${idempotencyKey} LIMIT 1`;
  if (existing.length) {
    const row = existing[0];
    if (row.wallet !== wallet) throw new Error("مفتاح السحب مستخدم لحساب آخر.");
    if (BigInt(row.gross_lamports) !== grossLamports) throw new Error("مفتاح منع التكرار مرتبط بمبلغ سحب مختلف.");
    if (row.status !== "confirmed") throw new Error("طلب السحب السابق قيد المعالجة؛ لا تعِد إرساله.");
    return { signature: row.signature, status: row.status, netLamports: String(row.net_lamports) };
  }

  // Build a same-size transaction to quote the exact network fee before reserving the user's funds.
  const latest = await connection.getLatestBlockhash("finalized");
  const quoteTx = new Transaction({
    feePayer: botKeypair.publicKey,
    recentBlockhash: latest.blockhash,
  }).add(
    SystemProgram.transfer({ fromPubkey: botKeypair.publicKey, toPubkey: new PublicKey(wallet), lamports: 1 }),
  );
  const feeQuote = await connection.getFeeForMessage(quoteTx.compileMessage(), "finalized");
  if (feeQuote.value === null) throw new Error("تعذر تقدير رسوم شبكة Solana؛ لم يتم خصم أي رصيد.");
  if (grossLamports > BigInt(Number.MAX_SAFE_INTEGER)) throw new Error('مبلغ السحب أكبر من الحد الآمن لمعالجة معاملات Solana.');
  const feePlan = calculateWithdrawal(grossLamports, BigInt(feeQuote.value));
  const withdrawalId = crypto.randomUUID();

  await sql.begin(async db => {
    const rows = await db`
      SELECT available_lamports FROM pool_participants WHERE wallet = ${wallet} FOR UPDATE
    `;
    if (!rows.length || BigInt(rows[0].available_lamports) < grossLamports) {
      throw new Error("الرصيد المتاح غير كافٍ؛ الأموال المخصصة لصفقات مفتوحة لا يمكن سحبها.");
    }
    await db`
      UPDATE pool_participants
      SET available_lamports = available_lamports - ${grossLamports.toString()}, updated_at = NOW()
      WHERE wallet = ${wallet}
    `;
    await db`
      INSERT INTO pool_withdrawals(
        withdrawal_id, wallet, idempotency_key, gross_lamports, platform_fee_lamports,
        estimated_network_fee_lamports, net_lamports, status
      ) VALUES (
        ${withdrawalId}, ${wallet}, ${idempotencyKey}, ${grossLamports.toString()},
        ${feePlan.platformFeeLamports.toString()}, ${feePlan.networkFeeLamports.toString()},
        ${feePlan.netLamports.toString()}, 'reserved'
      )
    `;
  });

  const tx = new Transaction({
    feePayer: botKeypair.publicKey,
    recentBlockhash: latest.blockhash,
  }).add(
    SystemProgram.transfer({
      fromPubkey: botKeypair.publicKey,
      toPubkey: new PublicKey(wallet),
      lamports: Number(feePlan.netLamports),
    }),
  );
  // In single-wallet mode the platform fee is retained by the pool wallet,
  // so no external fee transfer is created.
  tx.sign(botKeypair);
  const expectedSignature = bs58.encode(tx.signature!);
  await sql`
    UPDATE pool_withdrawals SET signature = ${expectedSignature}, status = 'submitted', updated_at = NOW()
    WHERE withdrawal_id = ${withdrawalId}
  `;
  let signature: string;
  try {
    signature = await connection.sendRawTransaction(tx.serialize(), { maxRetries: 3, preflightCommitment: "finalized" });
    if (signature !== expectedSignature) throw new Error("توقيع المعاملة المستلمة لا يطابق التوقيع المحفوظ.");
  } catch (error) {
    await sql`UPDATE pool_withdrawals SET status = 'needs_review', updated_at = NOW() WHERE withdrawal_id = ${withdrawalId}`;
    throw new Error("تعذر حسم نتيجة إرسال السحب. حُجز الرصيد لمنع تكرار التحويل؛ راجع حالة المعاملة قبل إعادة المحاولة.");
  }

  try {
    await connection.confirmTransaction({ signature, ...latest }, "finalized");
  } catch {
    await sql`UPDATE pool_withdrawals SET status = 'needs_review', updated_at = NOW() WHERE withdrawal_id = ${withdrawalId}`;
    throw new Error(`أُرسل التحويل لكن تأكيده غير محسوم. لا تعِد طلب السحب. راجع المعاملة: ${signature}`);
  }

  const confirmedTx = await connection.getParsedTransaction(signature, {
    maxSupportedTransactionVersion: 0,
    commitment: "finalized",
  });
  if (!confirmedTx?.meta || confirmedTx.meta.err) {
    await sql`UPDATE pool_withdrawals SET status = 'needs_review', updated_at = NOW() WHERE withdrawal_id = ${withdrawalId}`;
    throw new Error("وصل تأكيد الشبكة لكن تعذر التحقق من تفاصيل المعاملة النهائية. الرصيد محجوز للمراجعة ولا يجوز إعادة الطلب.");
  }
  const confirmedKeys = confirmedTx.transaction.message.accountKeys as any[];
  const confirmedTransfer = (confirmedTx.transaction.message.instructions as any[]).some((ix: any) =>
    ix.program === "system" && ix.parsed?.type === "transfer" &&
    ix.parsed.info?.source === botWallet &&
    ix.parsed.info?.destination === wallet &&
    BigInt(String(ix.parsed.info?.lamports ?? "0")) === feePlan.netLamports
  );
  if (!confirmedTransfer) {
    await sql`UPDATE pool_withdrawals SET status = 'needs_review', updated_at = NOW() WHERE withdrawal_id = ${withdrawalId}`;
    throw new Error("المعاملة المؤكدة لا تطابق مستلم ومبلغ السحب المسجلين. تم إيقاف التسوية للمراجعة.");
  }
  const actualFee = BigInt(confirmedTx.meta.fee);
  await sql.begin(async db => {
    // Network-fee variance is absorbed by the pool's retained platform fee.
    // Never debit a participant a second time after reserving the gross amount.
    await db`
      UPDATE pool_participants
      SET total_withdrawn_lamports = total_withdrawn_lamports + ${grossLamports.toString()},
          updated_at = NOW()
      WHERE wallet = ${wallet}
    `;
    await db`
      UPDATE pool_withdrawals
      SET actual_network_fee_lamports = ${actualFee.toString()}, status = 'confirmed', updated_at = NOW()
      WHERE withdrawal_id = ${withdrawalId} AND status = 'submitted'
    `;
    await db`
      INSERT INTO pool_ledger(wallet, entry_type, amount_lamports, reference, details)
      VALUES (${wallet}, 'withdrawal', ${(-grossLamports).toString()},
        ${"withdrawal:" + withdrawalId},
        ${db.json({ signature, platformFeeLamports: feePlan.platformFeeLamports.toString(),
          actualNetworkFeeLamports: actualFee.toString(), netLamports: feePlan.netLamports.toString(),
          networkFeeVarianceAbsorbedByPool: true })})
    `;
    await db`
      INSERT INTO pool_ledger(wallet, entry_type, amount_lamports, reference, details)
      VALUES (${botWallet}, 'withdrawal_fee', ${feePlan.platformFeeLamports.toString()},
        ${"withdrawal-fee:" + withdrawalId}, ${db.json({ signature, fromWallet: wallet, retainedInUnifiedPool: true })})
    `;
    await db`
      INSERT INTO pool_ledger(wallet, entry_type, amount_lamports, reference, details)
      VALUES (${botWallet}, 'network_fee', ${(-actualFee).toString()},
        ${"withdrawal-network-fee:" + withdrawalId},
        ${db.json({ signature, withdrawalId, paidBy: "pool" })})
    `;
  });
  return {
    signature,
    status: "confirmed",
    netLamports: feePlan.netLamports.toString(),
    netSol: formatLamports(feePlan.netLamports),
    feeLamports: feePlan.platformFeeLamports.toString(),
    feeSol: formatLamports(feePlan.platformFeeLamports),
    networkFeeLamports: actualFee.toString(),
    networkFeeSol: formatLamports(actualFee),
  };
}

export async function cancelTradeAllocation(tradeId: string, reason = "buy_not_executed") {
  if (!TRADING_ENABLED) throw new Error("إلغاء تخصيصات التداول متوقف حتى تفعيل بوابات التداول.");
  return await sql.begin(async db => {
    const rows = await db`SELECT snapshot, status FROM pool_trades WHERE trade_id = ${tradeId} FOR UPDATE`;
    if (!rows.length) throw new Error("الصفقة غير موجودة.");
    if (rows[0].status !== "open") throw new Error("لا يمكن إلغاء تخصيص صفقة تمت تسويتها.");
    const saved = rows[0].snapshot as any;
    const snapshot: TradeSnapshot = {
      ...saved,
      totalInvestedLamports: BigInt(saved.totalInvestedLamports),
      shares: saved.shares.map((share: any) => ({
        wallet: String(share.wallet),
        investedLamports: BigInt(share.investedLamports),
      })),
    };
    for (const share of snapshot.shares) {
      const updated = await db`
        UPDATE pool_participants
        SET allocated_lamports = allocated_lamports - ${share.investedLamports.toString()},
            available_lamports = available_lamports + ${share.investedLamports.toString()},
            updated_at = NOW()
        WHERE wallet = ${share.wallet} AND allocated_lamports >= ${share.investedLamports.toString()}
        RETURNING wallet
      `;
      if (!updated.length) throw new Error("رصيد التخصيص لا يطابق سجل الصفقة؛ أُلغيت عملية الإلغاء.");
      await db`
        INSERT INTO pool_ledger(wallet, entry_type, amount_lamports, reference, details)
        VALUES (${share.wallet}, 'trade_cancel', ${share.investedLamports.toString()},
          ${"trade-cancel:" + tradeId + ":" + share.wallet}, ${db.json({ tradeId, reason })})
      `;
    }
    await db`UPDATE pool_trades SET status = 'cancelled', closed_at = NOW() WHERE trade_id = ${tradeId}`;
    return { tradeId, cancelled: true };
  });
}

async function getBalance(wallet: string) {
  // A valid signed wallet session is sufficient to create an empty member account.
  // New users must be able to see a zero balance before making their first deposit.
  await sql`
    INSERT INTO pool_participants(wallet)
    VALUES (${wallet})
    ON CONFLICT(wallet) DO NOTHING
  `;
  const rows = await sql`SELECT * FROM pool_participants WHERE wallet = ${wallet} LIMIT 1`;
  if (!rows.length) throw new Error("تعذر إنشاء حساب الصندوق لهذا العنوان.");
  const row = rows[0];
  const available = BigInt(row.available_lamports);
  const allocated = BigInt(row.allocated_lamports);
  const totals = await sql`
    SELECT COALESCE(SUM(available_lamports + allocated_lamports), 0)::text AS total_lamports
    FROM pool_participants
  `;
  const totalPool = BigInt(totals[0].total_lamports);
  const shareBps = totalPool > 0n ? (available + allocated) * 10_000n / totalPool : 0n;
  return {
    wallet,
    ownershipPercent: `${shareBps / 100n}.${(shareBps % 100n).toString().padStart(2, "0")}%`,
    availableSol: formatLamports(available),
    allocatedSol: formatLamports(allocated),
    totalDepositedSol: formatLamports(BigInt(row.total_deposited_lamports)),
    totalWithdrawnSol: formatLamports(BigInt(row.total_withdrawn_lamports)),
    netProfitSol: formatLamports(BigInt(row.net_profit_lamports)),
    totalEquitySol: formatLamports(available + allocated),
    joinedAt: row.joined_at,
  };
}

async function getHistory(wallet: string) {
  const rows = await sql`
    SELECT l.entry_type, l.amount_lamports::text AS amount_lamports,
      l.reference, l.details, l.created_at,
      t.status AS trade_status, t.token_mint AS trade_token_mint,
      t.opened_at AS trade_opened_at, t.closed_at AS trade_closed_at
    FROM pool_ledger l
    LEFT JOIN pool_trades t ON t.trade_id = l.details->>'tradeId'
    WHERE l.wallet = ${wallet}
    ORDER BY l.created_at DESC LIMIT 100
  `;
  return rows.map(row => {
    const details = row.details || {};
    const signature = typeof details.signature === "string" ? details.signature : null;
    const tradeId = typeof details.tradeId === "string" ? details.tradeId : null;
    const amount = (key: string) => details[key] !== undefined && details[key] !== null
      ? formatLamports(BigInt(details[key])) : null;
    return {
      type: row.entry_type,
      amountSol: formatLamports(BigInt(row.amount_lamports)),
      profitSol: amount("pnlLamports"),
      investedSol: amount("investedLamports"),
      returnedSol: amount("returnedLamports"),
      grossPnlSol: amount("grossPnlLamports"),
      networkFeeSol: amount("actualNetworkFeeLamports"),
      platformFeeSol: amount("platformFeeLamports"),
      netSol: amount("netLamports"),
      reason: typeof details.reason === "string" ? details.reason : null,
      trade: tradeId ? {
        id: tradeId,
        status: row.trade_status || (row.entry_type === "trade_cancel" ? "cancelled" : "unknown"),
        tokenMint: row.trade_token_mint || details.tokenMint || null,
        openedAt: row.trade_opened_at || null,
        closedAt: row.trade_closed_at || null,
      } : null,
      reference: row.reference,
      signature,
      explorerUrl: signature ? "https://solscan.io/tx/" + signature : null,
      details,
      createdAt: row.created_at,
    };
  });
}

async function poolInfo() {
  const rows = await sql`
    SELECT COUNT(*)::int AS participants,
      COALESCE(SUM(available_lamports + allocated_lamports),0)::text AS total_lamports
    FROM pool_participants
  `;
  const trades = await sql`SELECT COUNT(*)::int AS count FROM pool_trades`;
  return {
    botWallet,
    feeWallet: botWallet,
    totalSol: formatLamports(BigInt(rows[0].total_lamports)),
    participantsCount: rows[0].participants,
    tradesCount: trades[0].count,
    depositFeePercent: 0,
    withdrawalFeePercent: 3,
    depositsEnabled: DEPOSITS_ENABLED,
    withdrawalsEnabled: WITHDRAWALS_ENABLED,
    tradingEnabled: TRADING_ENABLED,
    autoDepositScanEnabled: DEPOSITS_ENABLED,
    depositScanIntervalSeconds: DEPOSIT_SCAN_INTERVAL_MS / 1000,
    depositScanStatus: !DEPOSITS_ENABLED ? "disabled" : lastDepositScanFailed ? "error" : "active",
    lastDepositScanAt,
  };
}


export async function startCollectiveServer(port = PORT) {
  if (!POOL_ENABLED) throw new Error("الخدمة مغلقة. اضبط COLLECTIVE_POOL_ENABLED=true بعد تجهيز قاعدة البيانات ومراجعة الإعدادات.");
  await initializeDatabase();
  await initializeDepositScanner();
  if (DEPOSITS_ENABLED) {
    void scanIncomingDeposits();
    setInterval(() => { void scanIncomingDeposits(); }, DEPOSIT_SCAN_INTERVAL_MS);
  }
  console.log(`Noxbot Collective service listening on ${port}; pool wallet ${botWallet}`);
  Deno.serve({ port }, async req => {
    const url = new URL(req.url);
    try {
      if (req.method === "GET" && url.pathname === "/") {
        return new Response(COLLECTIVE_PAGE, { headers: { "content-type": "text/html; charset=utf-8", "cache-control": "no-store" } });
      }
      if (req.method === "GET" && url.pathname === "/api/pool-info") return json(await poolInfo());
      if (req.method === "POST" && url.pathname === "/api/auth/challenge") {
        const body = await readJson(req);
        return json(await createChallenge(body.wallet));
      }
      if (req.method === "POST" && url.pathname === "/api/auth/verify") {
        const body = await readJson(req);
        return json(await verifyChallenge(body.wallet, body.nonce, body.signature));
      }
      if (req.method === "GET" && url.pathname === "/api/balance") {
        const wallet = await authenticate(req);
        return json(await getBalance(wallet));
      }
      if (req.method === "GET" && url.pathname === "/api/history") {
        const wallet = await authenticate(req);
        return json({ entries: await getHistory(wallet) });
      }
      if (req.method === "POST" && url.pathname === "/api/deposit") {
        if (!DEPOSITS_ENABLED) return json({ error: "الإيداعات متوقفة حاليًا حتى اكتمال اختبارات الصندوق." }, 403);
        const wallet = await authenticate(req);
        const body = await readJson(req);
        return json(await verifyAndCreditDeposit(body.signature, wallet));
      }
      if (req.method === "POST" && url.pathname === "/api/withdraw") {
        if (!WITHDRAWALS_ENABLED) return json({ error: "السحوبات متوقفة حاليًا حتى اكتمال اختبارات الصندوق." }, 403);
        const wallet = await authenticate(req);
        const body = await readJson(req);
        if (typeof body.amountSol !== "string" && typeof body.amountSol !== "number") {
          return json({ error: "أدخل مبلغ السحب بـ SOL." }, 400);
        }
        const amount = parseSolToLamports(body.amountSol as string | number);
        return json(await processWithdrawal(wallet, amount, String(body.idempotencyKey || "")));
      }
      return json({ error: "المسار غير موجود." }, 404);
    } catch (error) {
      const message = error instanceof Error ? error.message : "خطأ غير متوقع.";
      return json({ error: message }, 400);
    }
  });
}

if (import.meta.main) {
  await startCollectiveServer();
}
