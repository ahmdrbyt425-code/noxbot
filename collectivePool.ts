/**
 * Noxbot Collective Pool — persistent Solana pool service.
 *
 * Requires PostgreSQL (DATABASE_URL), SOLANA_RPC_URL, COLLECTIVE_PRIVATE_KEY,
 * PLATFORM_FEE_WALLET, and COLLECTIVE_POOL_ENABLED=true.
 * Deposits are free. Withdrawals charge 3% plus the actual network fee.
 * Trading allocation is opt-in and requires both COLLECTIVE_TRADING_ENABLED
 * and LIVE_TRADING_ENABLED. This module is a separate service; the main
 * index.ts trading engine must explicitly call the exported trade hooks.
 */
import postgres from "npm:postgres@3.4.5";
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
const PLATFORM_FEE_WALLET = env("PLATFORM_FEE_WALLET");
const POOL_ENABLED = env("COLLECTIVE_POOL_ENABLED") === "true";
const DEPOSITS_ENABLED = env("COLLECTIVE_DEPOSITS_ENABLED") === "true";
const WITHDRAWALS_ENABLED = env("COLLECTIVE_WITHDRAWALS_ENABLED") === "true";
const TRADING_ENABLED =
  env("COLLECTIVE_TRADING_ENABLED") === "true" &&
  env("LIVE_TRADING_ENABLED") === "true";

if (!DATABASE_URL) throw new Error("DATABASE_URL مطلوب لتخزين سجلات الصندوق بشكل دائم.");
if (!PRIVATE_KEY) throw new Error("COLLECTIVE_PRIVATE_KEY غير مضبوط؛ لن يبدأ خادم الصندوق.");
if (!PLATFORM_FEE_WALLET) throw new Error("PLATFORM_FEE_WALLET مطلوب لتحويل عمولة السحب بصورة منفصلة.");

const secretKey = PRIVATE_KEY.startsWith("[")
  ? Uint8Array.from(JSON.parse(PRIVATE_KEY))
  : bs58.decode(PRIVATE_KEY);
const botKeypair = Keypair.fromSecretKey(secretKey);
const botWallet = botKeypair.publicKey.toBase58();
const feeWallet = new PublicKey(PLATFORM_FEE_WALLET);
// Single-wallet mode is supported: platform fees remain in the pool wallet.

const sql = postgres(DATABASE_URL, { ssl: "require", max: 8, idle_timeout: 20 });
const connection = new Connection(RPC_URL, "confirmed");
const encoder = new TextEncoder();
const LAMPORTS_PER_SOL = 1_000_000_000n;
const SESSION_TTL_SECONDS = 60 * 60 * 12;
const MAX_BODY_BYTES = 16_384;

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
  if (wallet === botWallet || wallet === PLATFORM_FEE_WALLET) {
    throw new Error("لا يمكن استخدام محفظة الصندوق أو محفظة العمولة كحساب مشترك.");
  }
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
  const rows = await sql`
    SELECT nonce FROM pool_auth_challenges
    WHERE wallet = ${wallet} AND nonce = ${nonceInput} AND expires_at > NOW()
    LIMIT 1
  `;
  if (!rows.length) throw new Error("رمز التحقق منتهي أو غير صالح.");
  const signature = bs58.decode(signatureInput);
  const message = encoder.encode(`Noxbot login: ${wallet}\nNonce: ${nonceInput}`);
  const verified = nacl.sign.detached.verify(message, signature, new PublicKey(wallet).toBytes());
  if (!verified) throw new Error("توقيع المحفظة غير صحيح.");
  const tokenBytes = crypto.getRandomValues(new Uint8Array(32));
  const token = bs58.encode(tokenBytes);
  const tokenHash = await sha256(token);
  await sql.begin(async tx => {
    await tx`DELETE FROM pool_auth_challenges WHERE wallet = ${wallet} AND nonce = ${nonceInput}`;
    await tx`
      INSERT INTO pool_sessions(token_hash, wallet, expires_at)
      VALUES (${tokenHash}, ${wallet}, NOW() + INTERVAL '12 hours')
    `;
  });
  return { token, wallet, expiresInSeconds: SESSION_TTL_SECONDS };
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
  const signatureSeen = await sql`SELECT signature FROM pool_deposits WHERE signature = ${signature} LIMIT 1`;
  if (signatureSeen.length) throw new Error("تم احتساب هذه المعاملة من قبل.");
  await sql.begin(async db => {
    await db`
      INSERT INTO pool_participants(wallet, available_lamports, total_deposited_lamports)
      VALUES (${wallet}, ${amount.toString()}, ${amount.toString()})
      ON CONFLICT(wallet) DO UPDATE SET
        available_lamports = pool_participants.available_lamports + EXCLUDED.available_lamports,
        total_deposited_lamports = pool_participants.total_deposited_lamports + EXCLUDED.total_deposited_lamports,
        updated_at = NOW()
    `;
    await db`
      INSERT INTO pool_deposits(signature, wallet, amount_lamports)
      VALUES (${signature}, ${wallet}, ${amount.toString()})
    `;
    await db`
      INSERT INTO pool_ledger(wallet, entry_type, amount_lamports, reference, details)
      VALUES (${wallet}, 'deposit', ${amount.toString()}, ${"deposit:" + signature},
        ${db.json({ signature, depositFeeBps: 0 })})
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
      await db`
        UPDATE pool_participants
        SET available_lamports = available_lamports - ${amount.toString()},
            allocated_lamports = allocated_lamports + ${amount.toString()},
            updated_at = NOW()
        WHERE wallet = ${wallet} AND available_lamports >= ${amount.toString()}
      `;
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
      await db`
        UPDATE pool_participants
        SET allocated_lamports = GREATEST(0, allocated_lamports - ${share.investedLamports.toString()}),
            available_lamports = available_lamports + ${share.returnedLamports.toString()},
            net_profit_lamports = net_profit_lamports + ${share.pnlLamports.toString()},
            updated_at = NOW()
        WHERE wallet = ${share.wallet}
      `;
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
    if (row.status !== "confirmed") throw new Error("طلب السحب السابق قيد المعالجة؛ لا تعِد إرساله.");
    return { signature: row.signature, status: row.status, netLamports: String(row.net_lamports) };
  }

  // Build a same-size transaction to quote the exact network fee before reserving the user's funds.
  const latest = await connection.getLatestBlockhash("confirmed");
  const quoteTx = new Transaction({
    feePayer: botKeypair.publicKey,
    recentBlockhash: latest.blockhash,
  }).add(
    SystemProgram.transfer({ fromPubkey: botKeypair.publicKey, toPubkey: new PublicKey(wallet), lamports: 1 }),
  );
  if (!feeWallet.equals(botKeypair.publicKey)) {
    quoteTx.add(SystemProgram.transfer({ fromPubkey: botKeypair.publicKey, toPubkey: feeWallet, lamports: 1 }));
  }
  const feeQuote = await connection.getFeeForMessage(quoteTx.compileMessage(), "confirmed");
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
  if (!feeWallet.equals(botKeypair.publicKey)) {
    tx.add(SystemProgram.transfer({
      fromPubkey: botKeypair.publicKey,
      toPubkey: feeWallet,
      lamports: Number(feePlan.platformFeeLamports),
    }));
  }
  tx.sign(botKeypair);
  const expectedSignature = bs58.encode(tx.signature!);
  await sql`
    UPDATE pool_withdrawals SET signature = ${expectedSignature}, status = 'submitted', updated_at = NOW()
    WHERE withdrawal_id = ${withdrawalId}
  `;
  let signature: string;
  try {
    signature = await connection.sendRawTransaction(tx.serialize(), { maxRetries: 3 });
    if (signature !== expectedSignature) throw new Error("توقيع المعاملة المستلمة لا يطابق التوقيع المحفوظ.");
  } catch (error) {
    await sql`UPDATE pool_withdrawals SET status = 'needs_review', updated_at = NOW() WHERE withdrawal_id = ${withdrawalId}`;
    throw new Error("تعذر حسم نتيجة إرسال السحب. حُجز الرصيد لمنع تكرار التحويل؛ راجع حالة المعاملة قبل إعادة المحاولة.");
  }

  try {
    await connection.confirmTransaction({ signature, ...latest }, "confirmed");
  } catch {
    await sql`UPDATE pool_withdrawals SET status = 'needs_review', updated_at = NOW() WHERE withdrawal_id = ${withdrawalId}`;
    throw new Error(`أُرسل التحويل لكن تأكيده غير محسوم. لا تعِد طلب السحب. راجع المعاملة: ${signature}`);
  }

  const confirmedTx = await connection.getParsedTransaction(signature, {
    maxSupportedTransactionVersion: 0,
    commitment: "confirmed",
  });
  const actualFee = BigInt(confirmedTx?.meta?.fee ?? feeQuote.value);
  const difference = BigInt(feeQuote.value) - actualFee;
  await sql.begin(async db => {
    if (difference > 0n) {
      await db`UPDATE pool_participants SET available_lamports = available_lamports + ${difference.toString()} WHERE wallet = ${wallet}`;
    } else if (difference < 0n) {
      const extra = -difference;
      await db`
        UPDATE pool_participants
        SET available_lamports = GREATEST(0, available_lamports - ${extra.toString()})
        WHERE wallet = ${wallet}
      `;
    }
    await db`
      UPDATE pool_participants
      SET total_withdrawn_lamports = total_withdrawn_lamports + ${grossLamports.toString()},
          updated_at = NOW()
      WHERE wallet = ${wallet}
    `;
    await db`
      UPDATE pool_withdrawals
      SET actual_network_fee_lamports = ${actualFee.toString()}, status = 'confirmed', updated_at = NOW()
      WHERE withdrawal_id = ${withdrawalId}
    `;
    await db`
      INSERT INTO pool_ledger(wallet, entry_type, amount_lamports, reference, details)
      VALUES (${wallet}, 'withdrawal', ${(-grossLamports).toString()},
        ${"withdrawal:" + withdrawalId},
        ${db.json({ signature, platformFeeLamports: feePlan.platformFeeLamports.toString(),
          actualNetworkFeeLamports: actualFee.toString(), netLamports: feePlan.netLamports.toString() })})
    `;
    await db`
      INSERT INTO pool_ledger(wallet, entry_type, amount_lamports, reference, details)
      VALUES (${PLATFORM_FEE_WALLET}, 'withdrawal_fee', ${feePlan.platformFeeLamports.toString()},
        ${"withdrawal-fee:" + withdrawalId}, ${db.json({ signature, fromWallet: wallet })})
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
      await db`
        UPDATE pool_participants
        SET allocated_lamports = GREATEST(0, allocated_lamports - ${share.investedLamports.toString()}),
            available_lamports = available_lamports + ${share.investedLamports.toString()},
            updated_at = NOW()
        WHERE wallet = ${share.wallet}
      `;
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
  const rows = await sql`SELECT * FROM pool_participants WHERE wallet = ${wallet} LIMIT 1`;
  if (!rows.length) throw new Error("لا يوجد حساب مشترك لهذا العنوان.");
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
    SELECT entry_type, amount_lamports::text AS amount_lamports, reference, details, created_at
    FROM pool_ledger WHERE wallet = ${wallet}
    ORDER BY created_at DESC LIMIT 100
  `;
  return rows.map(row => ({
    type: row.entry_type,
    amountSol: formatLamports(BigInt(row.amount_lamports)),
    profitSol: row.details?.pnlLamports ? formatLamports(BigInt(row.details.pnlLamports)) : null,
    reference: row.reference,
    details: row.details,
    createdAt: row.created_at,
  }));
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
    totalSol: formatLamports(BigInt(rows[0].total_lamports)),
    participantsCount: rows[0].participants,
    tradesCount: trades[0].count,
    depositFeePercent: 0,
    withdrawalFeePercent: 3,
    depositsEnabled: DEPOSITS_ENABLED,
    withdrawalsEnabled: WITHDRAWALS_ENABLED,
    tradingEnabled: TRADING_ENABLED,
  };
}

const PAGE = `<!doctype html><html lang="ar" dir="rtl"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Noxbot Collective</title>
<style>
body{margin:0;background:#0b1220;color:#e5edf8;font:16px system-ui;padding:18px}.wrap{max-width:720px;margin:auto}.card{background:#131f33;border:1px solid #263852;border-radius:14px;padding:18px;margin:14px 0}h1,h2{color:#38bdf8}input,button{box-sizing:border-box;width:100%;padding:12px;border-radius:8px;margin:7px 0;background:#08111f;color:#fff;border:1px solid #334b68}button{background:#087eb5;border:0;font-weight:700}small,.muted{color:#9fb2ca}.stats{display:grid;grid-template-columns:repeat(auto-fit,minmax(125px,1fr));gap:8px}.stats div{background:#091321;padding:12px;border-radius:8px;text-align:center;overflow-wrap:anywhere}.hidden{display:none}.msg{white-space:pre-wrap;color:#7dd3fc}
</style><div class="wrap"><div class="card"><h1>⚡ Noxbot — صندوق Solana الجماعي</h1><p class="muted">يدعم Jupiter Wallet للمتصفح، ويدعم ربط محافظ Android المتوافقة عبر Mobile Wallet Adapter. استخدم Chrome على الهاتف (وليس متصفحًا داخليًا داخل تطبيق آخر)، ثم وافق على طلب الاتصال والتوقيع في Jupiter Mobile. الإيداع بلا عمولة • السحب بعمولة 3% ورسوم الشبكة الفعلية • الأرباح والخسائر حسب حصة كل صفقة.</p><div id="pool" class="muted" aria-live="polite">جارٍ الاتصال بخدمة الصندوق...</div><button id="reloadPoolButton" type="button">إعادة تحميل بيانات الصندوق</button><p class="muted">عنوان محفظة الإيداع (SOL): <code id="poolWallet">...</code></p><button id="copyPoolWalletButton" type="button">نسخ عنوان محفظة الصندوق</button></div>
<div class="card"><h2>ربط محفظتك</h2><button id="connect" type="button">ربط Jupiter Wallet</button><p id="wallet" class="muted">لم يتم ربط محفظة.</p><div id="account" class="hidden"><h2>حسابك</h2><div id="balance" class="stats"></div><button id="refreshBalanceButton" type="button">تحديث الرصيد</button><h3>سجل حسابك</h3><div id="history" class="muted"></div><input id="signature" placeholder="رمز معاملة إيداع SOL أو رابط Solscan"><button id="depositButton" disabled type="button">تأكيد الإيداع</button><input id="withdrawAmount" placeholder="مبلغ السحب بـ SOL (من الرصيد المتاح)"><button id="withdrawButton" disabled type="button">سحب مع خصم 3% ورسوم الشبكة</button></div><p id="msg" class="msg"></p></div></div>
<script type="importmap">{"imports":{"@wallet-standard/app":"https://esm.sh/@wallet-standard/app@1.1.0"}}</script>
<script>
let walletAddress="",sessionToken="";
async function api(path,body){const controller=new AbortController();const timer=setTimeout(()=>controller.abort(),12000);try{const r=await fetch(path,{method:body?"POST":"GET",headers:{"content-type":"application/json",...(sessionToken?{authorization:"Bearer "+sessionToken}:{})},body:body?JSON.stringify(body):undefined,signal:controller.signal,cache:"no-store"});const raw=await r.text();let d;try{d=raw?JSON.parse(raw):{}}catch{throw Error("استجابة الخادم ليست JSON (HTTP "+r.status+").")}if(!r.ok)throw Error(d.error||("فشل الطلب (HTTP "+r.status+")."));return d}catch(e){if(e.name==="AbortError")throw Error("انتهت مهلة الاتصال بخدمة الصندوق بعد 12 ثانية. أعد تحميل الصفحة أو حاول لاحقًا.");throw e}finally{clearTimeout(timer)}}
async function loadPool(){const target=document.getElementById("pool");target.innerText="جارٍ الاتصال بخدمة الصندوق...";try{const d=await api("/api/pool-info");if(!d.botWallet)throw Error("استجابة الصندوق لا تحتوي عنوان المحفظة.");target.innerText="إجمالي الصندوق: "+d.totalSol+" SOL | المشتركون: "+d.participantsCount+" | الصفقات: "+d.tradesCount+" | الإيداع: "+(d.depositsEnabled?"مفتوح":"متوقف")+" | السحب: "+(d.withdrawalsEnabled?"مفتوح":"متوقف")+" | التداول الجماعي: "+(d.tradingEnabled?"مفعّل":"متوقف");document.getElementById("poolWallet").innerText=d.botWallet;document.getElementById("depositButton").disabled=!d.depositsEnabled;document.getElementById("withdrawButton").disabled=!d.withdrawalsEnabled}catch(e){target.innerText="تعذر تحميل بيانات الصندوق: "+(e?.message||"خطأ غير معروف");document.getElementById("poolWallet").innerText="غير متاح";document.getElementById("msg").innerText="بيانات الصندوق لم تصل. لا ترسل أموالًا قبل ظهور عنوان المحفظة الصحيح."}}
function copyPoolWallet(){const value=document.getElementById("poolWallet").innerText;if(value&&value!=="...")navigator.clipboard.writeText(value).then(()=>document.getElementById("msg").innerText="تم نسخ عنوان محفظة الصندوق.");}
function encodeBase58(bytes){const alphabet="123456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz";let zeros=0;while(zeros<bytes.length&&bytes[zeros]===0)zeros++;let digits=[];for(let j=zeros;j<bytes.length;j++){let carry=bytes[j];for(let i=0;i<digits.length;i++){carry+=digits[i]*256;digits[i]=carry%58;carry=Math.floor(carry/58)}while(carry){digits.push(carry%58);carry=Math.floor(carry/58)}}let out="1".repeat(zeros);for(let i=digits.length-1;i>=0;i--)out+=alphabet[digits[i]];return out||"1"}
async function completeWalletLogin(address,signatureBytes){if(!address||!signatureBytes)throw Error("لم تُرجع المحفظة العنوان أو التوقيع المطلوب.");walletAddress=address;const c=await api("/api/auth/challenge",{wallet:walletAddress});const signature=encodeBase58(signatureBytes);const v=await api("/api/auth/verify",{wallet:walletAddress,nonce:c.nonce,signature});sessionToken=v.token;document.getElementById("wallet").innerText=walletAddress;document.getElementById("account").classList.remove("hidden");await refreshBalance()}
async function connectMobileWallet(){if(!/Android/i.test(navigator.userAgent))throw Error("الربط عبر Mobile Wallet Adapter متاح على Android. استخدم إضافة Jupiter Wallet على الكمبيوتر.");if(!window.isSecureContext)throw Error("يلزم فتح Noxbot عبر HTTPS لربط محفظة الهاتف.");document.getElementById("msg").innerText="جارٍ تجهيز اتصال Jupiter Mobile...";const [{registerMwa,createDefaultAuthorizationCache,createDefaultChainSelector,createDefaultWalletNotFoundHandler},{getWallets}]=await Promise.all([import("https://esm.sh/@solana-mobile/wallet-standard-mobile@0.7.2?external=@wallet-standard/app"),import("https://esm.sh/@wallet-standard/app@1.1.0")]);registerMwa({appIdentity:{name:"Noxbot Collective",uri:location.origin,icon:new URL("/favicon.ico",location.origin).href},authorizationCache:createDefaultAuthorizationCache(),chains:["solana:mainnet"],chainSelector:createDefaultChainSelector(),onWalletNotFound:()=>{throw Error("لم يتم العثور على محفظة متوافقة. حدّث Jupiter Mobile وافتح Noxbot في Chrome العادي.")}});await new Promise(resolve=>setTimeout(resolve,300));const wallets=getWallets().get();const mobile=wallets.find(w=>/mobile wallet adapter/i.test(w.name))||wallets.find(w=>w.features?.["solana:signMessage"]&&w.features?.["standard:connect"]);if(!mobile)throw Error("لم تُسجّل محفظة هاتف متوافقة. تأكد من استخدام Chrome على Android وتحديث Jupiter Mobile.");const connect=mobile.features["standard:connect"];const connected=await connect.connect();const account=connected?.accounts?.[0]||mobile.accounts?.[0];if(!account?.address)throw Error("تم فتح المحفظة لكن لم يتم إرجاع حساب.");const challenge=await api("/api/auth/challenge",{wallet:account.address});const sign=mobile.features["solana:signMessage"];if(!sign)throw Error("المحفظة لا تدعم توقيع رسالة الدخول.");const result=await sign.signMessage({account,message:new TextEncoder().encode(challenge.message)});const signatureBytes=Array.isArray(result)?result[0]?.signature:result?.signature;const encoded=encodeBase58(signatureBytes);const verified=await api("/api/auth/verify",{wallet:account.address,nonce:challenge.nonce,signature:encoded});walletAddress=account.address;sessionToken=verified.token;document.getElementById("wallet").innerText=walletAddress;document.getElementById("account").classList.remove("hidden");await refreshBalance()}
async function connectWallet(){try{document.getElementById("msg").innerText="جارٍ الاتصال بالمحفظة...";const provider=window.solana;if(provider&&typeof provider.connect==="function"&&typeof provider.signMessage==="function"){const response=await provider.connect();const publicKey=response?.publicKey||provider.publicKey;if(!publicKey)throw Error("لم تُرجع المحفظة عنوانًا عامًا بعد الاتصال.");const address=publicKey.toString();const c=await api("/api/auth/challenge",{wallet:address});const signed=await provider.signMessage(new TextEncoder().encode(c.message),"utf8");const signatureBytes=signed?.signature||signed;const v=await api("/api/auth/verify",{wallet:address,nonce:c.nonce,signature:encodeBase58(signatureBytes)});walletAddress=address;sessionToken=v.token;document.getElementById("wallet").innerText=walletAddress;document.getElementById("account").classList.remove("hidden");await refreshBalance();return}await connectMobileWallet()}catch(e){document.getElementById("msg").innerText=e?.message||"تعذر ربط المحفظة."}}
async function refreshBalance(){try{const d=await api("/api/balance");document.getElementById("balance").innerHTML="<div>متاح<br><b>"+d.availableSol+" SOL</b></div><div>في صفقات<br><b>"+d.allocatedSol+" SOL</b></div><div>نسبة الصندوق الحالية<br><b>"+d.ownershipPercent+"</b></div><div>إجمالي الإيداع<br><b>"+d.totalDepositedSol+" SOL</b></div><div>إجمالي السحب<br><b>"+d.totalWithdrawnSol+" SOL</b></div><div>صافي الربح/الخسارة<br><b>"+d.netProfitSol+" SOL</b></div>";const h=await api("/api/history");const target=document.getElementById("history");target.replaceChildren();for(const item of h.entries){const line=document.createElement("div");line.textContent=item.type+" | "+item.amountSol+" SOL"+(item.profitSol!==null?" | صافي الصفقة: "+item.profitSol+" SOL":"")+" | "+new Date(item.createdAt).toLocaleString();target.appendChild(line)}}catch(e){document.getElementById("msg").innerText=e.message}}
async function deposit(){try{const d=await api("/api/deposit",{signature:document.getElementById("signature").value});document.getElementById("msg").innerText="تم تسجيل الإيداع بلا عمولة: "+d.creditedSol+" SOL";await refreshBalance();}catch(e){document.getElementById("msg").innerText=e.message}}
async function withdraw(){try{const amount=document.getElementById("withdrawAmount").value;const key=crypto.randomUUID().replaceAll("-","");const d=await api("/api/withdraw",{amountSol:amount,idempotencyKey:key});document.getElementById("msg").innerText="تم السحب. رقم المعاملة: "+d.signature+"\nالصافي: "+d.netLamports+" lamports";await refreshBalance();}catch(e){document.getElementById("msg").innerText=e.message}}
function bindButton(id,handler){const el=document.getElementById(id);if(!el)return;el.addEventListener("click",async()=>{try{el.disabled=true;await handler()}catch(error){const msg=document.getElementById("msg");if(msg)msg.innerText=error?.message||"تعذر تنفيذ الأمر."}finally{if(id==="connect")el.disabled=false;else if(id==="reloadPoolButton"||id==="copyPoolWalletButton"||id==="refreshBalanceButton")el.disabled=false;else if(id==="depositButton"||id==="withdrawButton"){} }});}
window.addEventListener("DOMContentLoaded",()=>{bindButton("reloadPoolButton",loadPool);bindButton("copyPoolWalletButton",copyPoolWallet);bindButton("connect",connectWallet);bindButton("refreshBalanceButton",refreshBalance);bindButton("depositButton",deposit);bindButton("withdrawButton",withdraw);loadPool()},{once:true});
</script></html>`;

export async function startCollectiveServer(port = PORT) {
  if (!POOL_ENABLED) throw new Error("الخدمة مغلقة. اضبط COLLECTIVE_POOL_ENABLED=true بعد تجهيز قاعدة البيانات ومراجعة الإعدادات.");
  await initializeDatabase();
  console.log(`Noxbot Collective service listening on ${port}; pool wallet ${botWallet}`);
  Deno.serve({ port }, async req => {
    const url = new URL(req.url);
    try {
      if (req.method === "GET" && url.pathname === "/") {
        return new Response(PAGE, { headers: { "content-type": "text/html; charset=utf-8", "cache-control": "no-store" } });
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
