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
import { fetchManualPools, getMultiBotSnapshot, getTokenPriceMap, updateMultiBotSettings } from "./multiBotEngine.ts";
import { COLLECTIVE_PAGE } from "./collectivePage.ts";
import { CUSTOMER_PAGE } from "./customerPage.ts";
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
  allocateProRata,
  calculateGlobalAllocation,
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
const ADMIN_PASS = env("ADMIN_PASS");
const POOL_ENABLED = env("COLLECTIVE_POOL_ENABLED") === "true";
// Deposit and withdrawal controls are managed exclusively through Render environment variables.
// Keep both variables set to "false" by default; enable each independently in Render when ready.
const DEPOSITS_ENABLED = env("COLLECTIVE_DEPOSITS_ENABLED") === "true";

// Collective live trading stays source-code locked; this does not affect deposit/withdrawal switches.
const FINANCIAL_OPERATIONS_RELEASE_APPROVED = false;
const TRADING_ENABLED =
  FINANCIAL_OPERATIONS_RELEASE_APPROVED &&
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
// The platform fee may be retained in the pool wallet itself. Ledger ownership is
// tracked separately from customer principal; no self-transfer is sent on Solana.
const PLATFORM_FEE_WALLET = env("PLATFORM_FEE_WALLET") || botWallet;
let feeWalletPublicKey: PublicKey | null = null;
try {
  feeWalletPublicKey = new PublicKey(PLATFORM_FEE_WALLET);
} catch {
  feeWalletPublicKey = null;
}
const WITHDRAWALS_ENABLED = env("COLLECTIVE_WITHDRAWALS_ENABLED") === "true" && Boolean(feeWalletPublicKey);
if (env("COLLECTIVE_WITHDRAWALS_ENABLED") === "true" && !feeWalletPublicKey) {
  console.warn("Collective withdrawals remain disabled: PLATFORM_FEE_WALLET must be a valid Solana address.");
}

const sql = postgres(DATABASE_URL, { ssl: "require", max: 8, idle_timeout: 20 });
const connection = new Connection(RPC_URL, "confirmed");
const encoder = new TextEncoder();
const LAMPORTS_PER_SOL = 1_000_000_000n;
const GLOBAL_POOL_ALLOCATION_BPS = 8_000;
const SESSION_TTL_SECONDS = 60 * 60 * 12;
const NEON_AUTH_BASE_URL = Deno.env.get("NEON_AUTH_BASE_URL") || "https://ep-curly-shape-bghamplj.neonauth.c-9.eu-central-1.aws.neon.tech/noxbot/auth";
const NEON_AUTH_JWKS_URL = Deno.env.get("NEON_AUTH_JWKS_URL") || NEON_AUTH_BASE_URL + "/.well-known/jwks.json";
let neonJwksCache: { keys: JsonWebKey[]; fetchedAt: number } | null = null;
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
      fee_wallet TEXT,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    )
  `;
  await sql`ALTER TABLE pool_withdrawals ADD COLUMN IF NOT EXISTS fee_wallet TEXT`;
  await sql`
    CREATE TABLE IF NOT EXISTS pool_bonus_contributions (
      contribution_id TEXT PRIMARY KEY,
      withdrawal_id TEXT NOT NULL UNIQUE REFERENCES pool_withdrawals(withdrawal_id),
      customer_wallet TEXT NOT NULL REFERENCES pool_participants(wallet),
      principal_lamports BIGINT NOT NULL CHECK (principal_lamports > 0),
      allocated_lamports BIGINT NOT NULL DEFAULT 0 CHECK (allocated_lamports >= 0),
      available_lamports BIGINT NOT NULL CHECK (available_lamports >= 0),
      realized_profit_lamports BIGINT NOT NULL DEFAULT 0,
      status TEXT NOT NULL DEFAULT 'available' CHECK (status IN ('available','allocated','needs_review')),
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    )
  `;
  await sql`
    CREATE INDEX IF NOT EXISTS pool_bonus_customer_created_idx
    ON pool_bonus_contributions(customer_wallet, created_at DESC)
  `;
  await sql`
    CREATE TABLE IF NOT EXISTS pool_bonus_accounts (
      customer_wallet TEXT PRIMARY KEY REFERENCES pool_participants(wallet),
      total_contributed_lamports BIGINT NOT NULL DEFAULT 0,
      available_lamports BIGINT NOT NULL DEFAULT 0 CHECK (available_lamports >= 0),
      allocated_lamports BIGINT NOT NULL DEFAULT 0 CHECK (allocated_lamports >= 0),
      realized_profit_lamports BIGINT NOT NULL DEFAULT 0,
      realized_loss_lamports BIGINT NOT NULL DEFAULT 0,
      withdrawal_count BIGINT NOT NULL DEFAULT 0,
      updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    )
  `;
  await sql`
    ALTER TABLE pool_bonus_contributions
    ADD COLUMN IF NOT EXISTS realized_loss_lamports BIGINT NOT NULL DEFAULT 0
  `;
  await sql`
    INSERT INTO pool_bonus_accounts(
      customer_wallet, total_contributed_lamports, available_lamports,
      allocated_lamports, realized_profit_lamports, realized_loss_lamports, withdrawal_count
    )
    SELECT customer_wallet, COALESCE(SUM(principal_lamports),0),
      COALESCE(SUM(available_lamports),0), COALESCE(SUM(allocated_lamports),0),
      COALESCE(SUM(realized_profit_lamports),0), COALESCE(SUM(realized_loss_lamports),0), COUNT(*)
    FROM pool_bonus_contributions
    GROUP BY customer_wallet
    ON CONFLICT(customer_wallet) DO NOTHING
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
  // One verified email identity may link to one wallet, and each wallet to one email.
  // Linking never transfers deposits or merges paper-trading balances.
  await sql`
    CREATE TABLE IF NOT EXISTS account_wallet_links (
      user_id UUID PRIMARY KEY REFERENCES neon_auth."user"(id) ON DELETE CASCADE,
      wallet TEXT NOT NULL UNIQUE,
      linked_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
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

  // Global paper-engine controls are persisted in Neon and remain separate from live trading.
  await sql`
    CREATE TABLE IF NOT EXISTS bot_engine_settings (
      singleton BOOLEAN PRIMARY KEY DEFAULT TRUE CHECK (singleton = TRUE),
      enabled_bots TEXT[] NOT NULL DEFAULT ARRAY['volatility','momentum','scalper','breakout','meme']::TEXT[],
      risk_config JSONB NOT NULL DEFAULT '{}'::JSONB,
      automation_enabled BOOLEAN NOT NULL DEFAULT TRUE,
      updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    )
  `;
  await sql`ALTER TABLE bot_engine_settings ADD COLUMN IF NOT EXISTS automation_enabled BOOLEAN NOT NULL DEFAULT TRUE`;

  // Customer paper-trading schema is also tracked in migrations/002 and
  // bootstrapped here so fresh databases are ready on first service start.
  await sql`
    CREATE TABLE IF NOT EXISTS bot_user_preferences (
      wallet TEXT PRIMARY KEY,
      enabled_bots TEXT[] NOT NULL DEFAULT ARRAY['volatility','momentum','scalper','breakout','meme']::TEXT[],
      manual_token_addresses TEXT[] NOT NULL DEFAULT ARRAY[]::TEXT[],
      updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    )
  `;
  await sql`
    CREATE TABLE IF NOT EXISTS bot_paper_accounts (
      wallet TEXT NOT NULL,
      bot_id TEXT NOT NULL CHECK (bot_id IN ('volatility','momentum','scalper','breakout','meme')),
      starting_balance_usdc NUMERIC(20,8) NOT NULL DEFAULT 10000 CHECK (starting_balance_usdc >= 0),
      cash_balance_usdc NUMERIC(20,8) NOT NULL DEFAULT 10000 CHECK (cash_balance_usdc >= 0),
      realized_pnl_usdc NUMERIC(20,8) NOT NULL DEFAULT 0,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      PRIMARY KEY (wallet, bot_id)
    )
  `;
  await sql`
    CREATE TABLE IF NOT EXISTS bot_paper_positions (
      position_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
      wallet TEXT NOT NULL,
      bot_id TEXT NOT NULL CHECK (bot_id IN ('volatility','momentum','scalper','breakout','meme')),
      token_address TEXT NOT NULL,
      token_name TEXT NOT NULL,
      side TEXT NOT NULL DEFAULT 'LONG' CHECK (side = 'LONG'),
      entry_price NUMERIC(30,12) NOT NULL CHECK (entry_price > 0),
      quantity NUMERIC(30,12) NOT NULL CHECK (quantity > 0),
      invested_usdc NUMERIC(20,8) NOT NULL CHECK (invested_usdc > 0),
      entry_fee_usdc NUMERIC(20,8) NOT NULL DEFAULT 0,
      opened_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      status TEXT NOT NULL DEFAULT 'open' CHECK (status IN ('open','closed')),
      exit_price NUMERIC(30,12),
      exit_fee_usdc NUMERIC(20,8),
      realized_pnl_usdc NUMERIC(20,8),
      close_reason TEXT,
      closed_at TIMESTAMPTZ
    )
  `;
  await sql`
    CREATE TABLE IF NOT EXISTS bot_risk_events (
      event_id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
      wallet TEXT,
      bot_id TEXT,
      event_type TEXT NOT NULL,
      details JSONB NOT NULL DEFAULT '{}'::JSONB,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    )
  `;
  await sql`
    CREATE TABLE IF NOT EXISTS admin_audit_log (
      id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
      actor TEXT NOT NULL DEFAULT 'admin_password',
      action TEXT NOT NULL,
      target_type TEXT,
      target_id TEXT,
      details JSONB NOT NULL DEFAULT '{}'::JSONB,
      request_ip TEXT,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    )
  `;
  await sql`
    CREATE INDEX IF NOT EXISTS admin_audit_created_idx
    ON admin_audit_log(created_at DESC)
  `;
  await sql`
    CREATE OR REPLACE FUNCTION noxbot_reject_append_only_mutation()
    RETURNS trigger
    LANGUAGE plpgsql
    AS $$
    BEGIN
      RAISE EXCEPTION 'Append-only table % cannot be changed with %', TG_TABLE_NAME, TG_OP;
      RETURN NULL;
    END;
    $$
  `;
  await sql`
    DO $$
    BEGIN
      IF NOT EXISTS (SELECT 1 FROM pg_trigger WHERE tgname = 'pool_ledger_no_update_delete') THEN
        CREATE TRIGGER pool_ledger_no_update_delete
        BEFORE UPDATE OR DELETE ON pool_ledger
        FOR EACH ROW EXECUTE FUNCTION noxbot_reject_append_only_mutation();
      END IF;
      IF NOT EXISTS (SELECT 1 FROM pg_trigger WHERE tgname = 'pool_ledger_no_truncate') THEN
        CREATE TRIGGER pool_ledger_no_truncate
        BEFORE TRUNCATE ON pool_ledger
        FOR EACH STATEMENT EXECUTE FUNCTION noxbot_reject_append_only_mutation();
      END IF;
      IF NOT EXISTS (SELECT 1 FROM pg_trigger WHERE tgname = 'admin_audit_no_update_delete') THEN
        CREATE TRIGGER admin_audit_no_update_delete
        BEFORE UPDATE OR DELETE ON admin_audit_log
        FOR EACH ROW EXECUTE FUNCTION noxbot_reject_append_only_mutation();
      END IF;
      IF NOT EXISTS (SELECT 1 FROM pg_trigger WHERE tgname = 'admin_audit_no_truncate') THEN
        CREATE TRIGGER admin_audit_no_truncate
        BEFORE TRUNCATE ON admin_audit_log
        FOR EACH STATEMENT EXECUTE FUNCTION noxbot_reject_append_only_mutation();
      END IF;
    END
    $$
  `;
  await sql`
    CREATE UNIQUE INDEX IF NOT EXISTS bot_paper_one_open_position_idx
    ON bot_paper_positions(wallet, bot_id, token_address) WHERE status = 'open'
  `;
  await sql`
    CREATE INDEX IF NOT EXISTS bot_paper_positions_open_idx
    ON bot_paper_positions(status, bot_id) WHERE status = 'open'
  `;
  await sql`
    CREATE INDEX IF NOT EXISTS bot_paper_positions_wallet_opened_idx
    ON bot_paper_positions(wallet, opened_at DESC)
  `;
  await sql`
    CREATE INDEX IF NOT EXISTS bot_risk_events_created_idx
    ON bot_risk_events(created_at DESC)
  `;

  // Persistent social graph. Every row is owned by a verified Neon Auth UUID.
  await sql`CREATE TABLE IF NOT EXISTS social_profiles (
    user_id UUID PRIMARY KEY REFERENCES neon_auth."user"(id) ON DELETE CASCADE,
    username TEXT NOT NULL UNIQUE CHECK (char_length(username) BETWEEN 3 AND 24 AND username ~ '^[a-z0-9_]+$'),
    display_name TEXT NOT NULL CHECK (char_length(display_name) BETWEEN 1 AND 60),
    bio TEXT NOT NULL DEFAULT '' CHECK (char_length(bio) <= 280),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(), updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
  )`;
  await sql`CREATE TABLE IF NOT EXISTS social_friend_requests (
    request_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    requester_id UUID NOT NULL REFERENCES neon_auth."user"(id) ON DELETE CASCADE,
    recipient_id UUID NOT NULL REFERENCES neon_auth."user"(id) ON DELETE CASCADE,
    status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending','accepted','rejected')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(), updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CHECK (requester_id <> recipient_id), UNIQUE(requester_id,recipient_id)
  )`;
  await sql`CREATE TABLE IF NOT EXISTS social_friendships (
    user_low UUID NOT NULL REFERENCES neon_auth."user"(id) ON DELETE CASCADE,
    user_high UUID NOT NULL REFERENCES neon_auth."user"(id) ON DELETE CASCADE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(), PRIMARY KEY(user_low,user_high), CHECK(user_low < user_high)
  )`;
  await sql`CREATE TABLE IF NOT EXISTS social_blocks (
    blocker_id UUID NOT NULL REFERENCES neon_auth."user"(id) ON DELETE CASCADE,
    blocked_id UUID NOT NULL REFERENCES neon_auth."user"(id) ON DELETE CASCADE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(), PRIMARY KEY(blocker_id,blocked_id), CHECK(blocker_id <> blocked_id)
  )`;
  await sql`CREATE TABLE IF NOT EXISTS social_messages (
    message_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    sender_id UUID NOT NULL REFERENCES neon_auth."user"(id) ON DELETE CASCADE,
    recipient_id UUID NOT NULL REFERENCES neon_auth."user"(id) ON DELETE CASCADE,
    content TEXT NOT NULL CHECK(char_length(content) BETWEEN 1 AND 2000),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(), read_at TIMESTAMPTZ, CHECK(sender_id <> recipient_id)
  )`;
  await sql`ALTER TABLE social_profiles ADD COLUMN IF NOT EXISTS referral_code TEXT`;
  await sql`CREATE UNIQUE INDEX IF NOT EXISTS social_profiles_referral_code_idx ON social_profiles(referral_code) WHERE referral_code IS NOT NULL`;
  await sql`CREATE TABLE IF NOT EXISTS social_referrals (
    referral_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    referrer_id UUID NOT NULL REFERENCES neon_auth."user"(id) ON DELETE CASCADE,
    referred_id UUID NOT NULL UNIQUE REFERENCES neon_auth."user"(id) ON DELETE CASCADE,
    referral_code TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'registered' CHECK(status IN ('registered','qualified','rejected')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CHECK(referrer_id <> referred_id)
  )`;
  await sql`CREATE INDEX IF NOT EXISTS social_referrals_referrer_created_idx ON social_referrals(referrer_id,created_at DESC)`;
  await sql`CREATE TABLE IF NOT EXISTS social_calls (
    call_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    caller_id UUID NOT NULL REFERENCES neon_auth."user"(id) ON DELETE CASCADE,
    recipient_id UUID NOT NULL REFERENCES neon_auth."user"(id) ON DELETE CASCADE,
    room_id TEXT NOT NULL UNIQUE,
    room_password TEXT NOT NULL,
    call_type TEXT NOT NULL CHECK(call_type IN ('audio','video')),
    status TEXT NOT NULL DEFAULT 'pending' CHECK(status IN ('pending','accepted','ended','expired')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    expires_at TIMESTAMPTZ NOT NULL DEFAULT NOW() + INTERVAL '15 minutes',
    CHECK(caller_id <> recipient_id)
  )`;
  await sql`CREATE INDEX IF NOT EXISTS social_calls_recipient_idx ON social_calls(recipient_id,status,created_at DESC)`;
  await sql`CREATE TABLE IF NOT EXISTS social_call_signals (
    signal_id BIGSERIAL PRIMARY KEY,
    call_id UUID NOT NULL REFERENCES social_calls(call_id) ON DELETE CASCADE,
    sender_id UUID NOT NULL REFERENCES neon_auth."user"(id) ON DELETE CASCADE,
    signal_type TEXT NOT NULL CHECK(signal_type IN ('offer','answer','candidate')),
    payload JSONB NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
  )`;
  await sql`CREATE INDEX IF NOT EXISTS social_call_signals_call_idx ON social_call_signals(call_id,signal_id)`;
  await sql`CREATE TABLE IF NOT EXISTS social_notifications (
    notification_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES neon_auth."user"(id) ON DELETE CASCADE,
    kind TEXT NOT NULL, payload JSONB NOT NULL DEFAULT '{}'::jsonb,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(), read_at TIMESTAMPTZ
  )`;
  await sql`CREATE TABLE IF NOT EXISTS social_reports (
    report_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    reporter_id UUID NOT NULL REFERENCES neon_auth."user"(id) ON DELETE CASCADE,
    reported_id UUID NOT NULL REFERENCES neon_auth."user"(id) ON DELETE CASCADE,
    reason TEXT NOT NULL CHECK(char_length(reason) BETWEEN 5 AND 1000),
    status TEXT NOT NULL DEFAULT 'open' CHECK(status IN ('open','reviewing','resolved','dismissed')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(), CHECK(reporter_id <> reported_id)
  )`;
  await sql`CREATE INDEX IF NOT EXISTS social_requests_inbox_idx ON social_friend_requests(recipient_id,status,created_at DESC)`;
  await sql`CREATE INDEX IF NOT EXISTS social_messages_thread_idx ON social_messages(sender_id,recipient_id,created_at DESC)`;
  await sql`CREATE INDEX IF NOT EXISTS social_notifications_inbox_idx ON social_notifications(user_id,created_at DESC) WHERE read_at IS NULL`;
}


const BOT_IDS = ["volatility", "momentum", "scalper", "breakout", "meme"] as const;
type BotId = typeof BOT_IDS[number];
const DEFAULT_BOT_RISK = {
  paperModeOnly: true,
  maxOpenPositionsPerWallet: 3,
  maxPositionPct: 0.10,
  riskPerTradePct: 0.01,
  maxDailyLossPct: 0.03,
  stopLossPct: 0.03,
  takeProfitPct: 0.06,
  cooldownMinutes: 10,
  simulatedFeePct: 0.001,
  simulatedSlippagePct: 0.001
};
let paperCycleRunning = false;
let lastPaperCycleAt: string | null = null;
let lastPaperCycleError: string | null = null;

const ADMIN_AUTH_WINDOW_MS = 15 * 60_000;
const ADMIN_AUTH_BLOCK_MS = 15 * 60_000;
const ADMIN_AUTH_MAX_FAILURES = 8;
const adminAuthFailures = new Map<string, { windowStartedAt: number; count: number; blockedUntil: number }>();

function isAdminRequest(req: Request): boolean {
  if (!ADMIN_PASS) return false;
  const ip = (req.headers.get("x-real-ip") || req.headers.get("x-forwarded-for") || "unknown")
    .split(",")[0].trim().slice(0, 80) || "unknown";
  const now = Date.now();
  let state = adminAuthFailures.get(ip);
  if (state?.blockedUntil && state.blockedUntil > now) return false;
  if (!state || now - state.windowStartedAt >= ADMIN_AUTH_WINDOW_MS) {
    if (!state && adminAuthFailures.size >= 5000) return false;
    state = { windowStartedAt: now, count: 0, blockedUntil: 0 };
    adminAuthFailures.set(ip, state);
  }
  const supplied = (req.headers.get("x-admin-pass") || "").trim();
  if (supplied === ADMIN_PASS) {
    adminAuthFailures.delete(ip);
    return true;
  }
  state.count++;
  if (state.count >= ADMIN_AUTH_MAX_FAILURES) {
    state.blockedUntil = now + ADMIN_AUTH_BLOCK_MS;
    state.count = 0;
  }
  return false;
}

async function recordAdminAudit(req: Request, action: string, targetType: string | null = null, targetId: string | null = null, details: Record<string, unknown> = {}) {
  const ip = (req.headers.get("x-real-ip") || "").trim().slice(0, 64) || null;
  await sql`
    INSERT INTO admin_audit_log(actor, action, target_type, target_id, details, request_ip)
    VALUES ('admin_password', ${action}, ${targetType}, ${targetId}, ${sql.json(JSON.parse(JSON.stringify(details)))}, ${ip})
  `;
}

function validateBotIds(value: unknown): BotId[] {
  if (!Array.isArray(value) || value.some(id => typeof id !== "string" || !BOT_IDS.includes(id as BotId))) {
    throw new Error("قائمة البوتات غير صحيحة.");
  }
  return [...new Set(value as BotId[])];
}

function validateManualTokens(value: unknown): string[] {
  if (!Array.isArray(value) || value.length > 10 || value.some(item => typeof item !== "string" || !/^[1-9A-HJ-NP-Za-km-z]{32,44}$/.test(item))) {
    throw new Error("أدخل حتى 10 عناوين Solana صحيحة.");
  }
  return [...new Set(value as string[])];
}

async function readGlobalBotSettings() {
  const rows = await sql`SELECT enabled_bots, risk_config, automation_enabled, updated_at FROM bot_engine_settings WHERE singleton = TRUE LIMIT 1`;
  const row = rows[0] ?? {};
  const enabledBots = Array.isArray(row.enabled_bots) ? row.enabled_bots.filter((id: string) => BOT_IDS.includes(id as BotId)) : [...BOT_IDS];
  const storedRisk = row.risk_config && typeof row.risk_config === "object" ? row.risk_config : {};
  const riskConfig = { ...DEFAULT_BOT_RISK, ...storedRisk, paperModeOnly: true };
  return { enabledBots, riskConfig, automationEnabled: row.automation_enabled !== false, updatedAt: row.updated_at ?? null, operationMode: "hybrid", coinMode: "both", customerChoice: true };
}

async function ensurePaperWallet(wallet: string) {
  await sql`INSERT INTO bot_user_preferences(wallet) VALUES (${wallet}) ON CONFLICT(wallet) DO NOTHING`;
  await sql`
    INSERT INTO bot_paper_accounts(wallet, bot_id)
    SELECT ${wallet}, bot_id FROM unnest(ARRAY['volatility','momentum','scalper','breakout','meme']::TEXT[]) AS bot_id
    ON CONFLICT(wallet, bot_id) DO NOTHING
  `;
}

async function getBotUserOverview(wallet: string) {
  await ensurePaperWallet(wallet);
  const [prefRows, accountRows, positionRows, historyRows, eventRows] = await Promise.all([
    sql`SELECT enabled_bots, manual_token_addresses, updated_at FROM bot_user_preferences WHERE wallet = ${wallet} LIMIT 1`,
    sql`SELECT bot_id, starting_balance_usdc, cash_balance_usdc, realized_pnl_usdc FROM bot_paper_accounts WHERE wallet = ${wallet} ORDER BY bot_id`,
    sql`SELECT position_id, bot_id, token_address, token_name, entry_price, quantity, invested_usdc, opened_at FROM bot_paper_positions WHERE wallet = ${wallet} AND status = 'open' ORDER BY opened_at DESC LIMIT 30`,
    sql`SELECT position_id, bot_id, token_name, entry_price, exit_price, invested_usdc, realized_pnl_usdc, close_reason, opened_at, closed_at FROM bot_paper_positions WHERE wallet = ${wallet} AND status = 'closed' ORDER BY closed_at DESC LIMIT 20`,
    sql`SELECT event_type, bot_id, details, created_at FROM bot_risk_events WHERE wallet = ${wallet} ORDER BY created_at DESC LIMIT 10`
  ]);
  const pref = prefRows[0] ?? {};
  return {
    wallet,
    preferences: {
      enabledBots: Array.isArray(pref.enabled_bots) ? pref.enabled_bots : [...BOT_IDS],
      manualTokenAddresses: Array.isArray(pref.manual_token_addresses) ? pref.manual_token_addresses : [],
      updatedAt: pref.updated_at ?? null
    },
    accounts: accountRows.map((row: any) => ({
      botId: row.bot_id,
      startingBalanceUsdc: Number(row.starting_balance_usdc),
      cashBalanceUsdc: Number(row.cash_balance_usdc),
      realizedPnlUsdc: Number(row.realized_pnl_usdc)
    })),
    openPositions: positionRows.map((row: any) => ({
      ...row,
      entry_price: Number(row.entry_price),
      quantity: Number(row.quantity),
      invested_usdc: Number(row.invested_usdc)
    })),
    recentTrades: historyRows.map((row: any) => ({
      ...row,
      entry_price: Number(row.entry_price),
      exit_price: Number(row.exit_price),
      invested_usdc: Number(row.invested_usdc),
      realized_pnl_usdc: Number(row.realized_pnl_usdc)
    })),
    riskEvents: eventRows
  };
}

async function saveBotUserPreferences(wallet: string, body: Record<string, unknown>) {
  const enabledBots = validateBotIds(body.enabledBots);
  const manualTokens = validateManualTokens(body.manualTokenAddresses);
  await ensurePaperWallet(wallet);
  await sql`
    UPDATE bot_user_preferences
    SET enabled_bots = ${enabledBots}, manual_token_addresses = ${manualTokens}, updated_at = NOW()
    WHERE wallet = ${wallet}
  `;
  return await getBotUserOverview(wallet);
}

async function saveGlobalBotSettings(req: Request, body: Record<string, unknown>) {
  if (!isAdminRequest(req)) throw new Error("صلاحية المسؤول مطلوبة.");
  const enabledBots = validateBotIds(body.enabledBots);
  if (body.automationEnabled !== undefined && typeof body.automationEnabled !== "boolean") {
    throw new Error("قيمة الأتمتة يجب أن تكون true أو false.");
  }
  const current = await readGlobalBotSettings();
  const automationEnabled = body.automationEnabled === undefined ? current.automationEnabled : body.automationEnabled;
  await sql`
    INSERT INTO bot_engine_settings(singleton, enabled_bots, risk_config, automation_enabled, updated_at)
    VALUES (TRUE, ${enabledBots}, ${sql.json(DEFAULT_BOT_RISK)}, ${automationEnabled}, NOW())
    ON CONFLICT(singleton) DO UPDATE
    SET enabled_bots = EXCLUDED.enabled_bots,
        automation_enabled = EXCLUDED.automation_enabled,
        updated_at = NOW()
  `;
  updateMultiBotSettings({ operationMode: "hybrid", coinMode: "both", customerChoice: true, enabledBots });
  await recordAdminAudit(req, "bot_settings_updated", "bot_engine", "global", { enabledBots, automationEnabled });
  return await readGlobalBotSettings();
}

async function closePaperPosition(position: any, marketPrice: number, reason: string, risk: typeof DEFAULT_BOT_RISK) {
  if (!Number.isFinite(marketPrice) || marketPrice <= 0) return false;
  return await sql.begin(async tx => {
    const locked = await tx`
      SELECT * FROM bot_paper_positions
      WHERE position_id = ${position.position_id} AND status = 'open'
      FOR UPDATE
    `;
    if (!locked.length) return false;
    const row = locked[0];
    const qty = Number(row.quantity);
    const invested = Number(row.invested_usdc);
    const entryFee = Number(row.entry_fee_usdc);
    const exitPrice = marketPrice * (1 - risk.simulatedSlippagePct);
    const proceedsBeforeFee = qty * exitPrice;
    const exitFee = proceedsBeforeFee * risk.simulatedFeePct;
    const proceeds = Math.max(0, proceedsBeforeFee - exitFee);
    const pnl = proceeds - invested - entryFee;
    await tx`
      UPDATE bot_paper_positions
      SET status = 'closed', exit_price = ${exitPrice}, exit_fee_usdc = ${exitFee},
          realized_pnl_usdc = ${pnl}, close_reason = ${reason}, closed_at = NOW()
      WHERE position_id = ${row.position_id}
    `;
    await tx`
      UPDATE bot_paper_accounts
      SET cash_balance_usdc = cash_balance_usdc + ${proceeds},
          realized_pnl_usdc = realized_pnl_usdc + ${pnl}, updated_at = NOW()
      WHERE wallet = ${row.wallet} AND bot_id = ${row.bot_id}
    `;
    await tx`
      INSERT INTO bot_risk_events(wallet, bot_id, event_type, details)
      VALUES (${row.wallet}, ${row.bot_id}, 'paper_position_closed',
        ${tx.json({ token: row.token_name, reason, pnlUsdc: Number(pnl.toFixed(6)), exitPrice })})
    `;
    return true;
  });
}

async function openPaperPosition(wallet: string, botId: BotId, candidate: any, risk: typeof DEFAULT_BOT_RISK, requestedAmount = Number.POSITIVE_INFINITY) {
  const entryPrice = Number(candidate.price) * (1 + risk.simulatedSlippagePct);
  if (!Number.isFinite(entryPrice) || entryPrice <= 0) return false;
  return await sql.begin(async tx => {
    await tx`SELECT pg_advisory_xact_lock(hashtext(${wallet}), hashtext(${String(candidate.address).toLowerCase()}))`;
    const alreadyOpen = await tx`
      SELECT position_id FROM bot_paper_positions
      WHERE wallet = ${wallet} AND token_address = ${candidate.address} AND status = 'open'
      FOR UPDATE
    `;
    if (alreadyOpen.length) return false;
    const cooldown = await tx`
      SELECT position_id FROM bot_paper_positions
      WHERE wallet = ${wallet} AND bot_id = ${botId} AND token_address = ${candidate.address}
        AND status = 'closed' AND closed_at > NOW() - (${risk.cooldownMinutes}::TEXT || ' minutes')::INTERVAL
      LIMIT 1
    `;
    if (cooldown.length) return false;
    const openCountRows = await tx`
      SELECT COUNT(*)::INT AS count FROM bot_paper_positions
      WHERE wallet = ${wallet} AND status = 'open'
    `;
    if (Number(openCountRows[0]?.count ?? 0) >= risk.maxOpenPositionsPerWallet) return false;
    const accountRows = await tx`
      SELECT starting_balance_usdc, cash_balance_usdc FROM bot_paper_accounts
      WHERE wallet = ${wallet} AND bot_id = ${botId} FOR UPDATE
    `;
    if (!accountRows.length) return false;
    const startingBalance = Number(accountRows[0].starting_balance_usdc);
    const cash = Number(accountRows[0].cash_balance_usdc);
    const riskBudgetPosition = startingBalance * risk.riskPerTradePct / Math.max(risk.stopLossPct, 0.001);
    const invested = Math.min(cash / (1 + risk.simulatedFeePct), startingBalance * risk.maxPositionPct, riskBudgetPosition, requestedAmount);
    if (!Number.isFinite(invested) || invested < 10) return false;
    const entryFee = invested * risk.simulatedFeePct;
    const quantity = invested / entryPrice;
    await tx`
      INSERT INTO bot_paper_positions(wallet, bot_id, token_address, token_name, entry_price, quantity, invested_usdc, entry_fee_usdc)
      VALUES (${wallet}, ${botId}, ${candidate.address}, ${String(candidate.name).slice(0,100)}, ${entryPrice}, ${quantity}, ${invested}, ${entryFee})
    `;
    await tx`
      UPDATE bot_paper_accounts
      SET cash_balance_usdc = cash_balance_usdc - ${invested + entryFee}, updated_at = NOW()
      WHERE wallet = ${wallet} AND bot_id = ${botId}
    `;
    await tx`
      INSERT INTO bot_risk_events(wallet, bot_id, event_type, details)
      VALUES (${wallet}, ${botId}, 'paper_position_opened',
        ${tx.json({ token: String(candidate.name).slice(0,100), score: candidate.score, investedUsdc: Number(invested.toFixed(6)), entryPrice })})
    `;
    return true;
  });
}


async function executeManualPaperBuy(wallet: string, body: Record<string, unknown>) {
  const botIdInput = typeof body.botId === "string" ? body.botId : "";
  if (!BOT_IDS.includes(botIdInput as BotId)) throw new Error("اختر بوتًا تجريبيًا صالحًا.");
  const botId = botIdInput as BotId;
  const tokenAddress = typeof body.tokenAddress === "string" ? body.tokenAddress.trim() : "";
  if (!/^[1-9A-HJ-NP-Za-km-z]{32,44}$/.test(tokenAddress)) throw new Error("أدخل عنوان عملة Solana صحيحًا.");
  const amount = Number(body.amountUsdc);
  if (!Number.isFinite(amount) || amount < 10 || amount > 2000) throw new Error("قيمة الصفقة يجب أن تكون بين 10 و2000 USDC افتراضي.");
  const global = await readGlobalBotSettings();
  const overview = await getBotUserOverview(wallet);
  if (!overview.preferences.enabledBots.includes(botId)) throw new Error("فعّل هذا البوت في إعدادات حسابك أولًا.");
  if (!global.enabledBots.includes(botId)) throw new Error("هذا البوت متوقف من لوحة المالك.");
  const pools = await fetchManualPools([tokenAddress]);
  const candidate = pools.find(pool => pool.address === tokenAddress);
  if (!candidate || candidate.liquidity < 25000 || candidate.volume1h < 5000) {
    throw new Error("لم تُقبل العملة: يلزم توفر سعر حديث وسيولة لا تقل عن 25,000$ وحجم تداول ساعة لا يقل عن 5,000$.");
  }
  const opened = await openPaperPosition(wallet, botId, { ...candidate, score: 100 }, global.riskConfig as typeof DEFAULT_BOT_RISK, amount);
  if (!opened) throw new Error("تعذر فتح الصفقة بسبب حدود المخاطر أو الرصيد أو حد المراكز أو فترة التهدئة. راجع المراكز المفتوحة وأحداث المخاطر.");
  return { ok: true, message: "تم تنفيذ شراء افتراضي؛ لم يتم إرسال أي معاملة على Solana.", account: await getBotUserOverview(wallet) };
}

async function executeManualPaperSell(wallet: string, body: Record<string, unknown>) {
  const positionId = typeof body.positionId === "string" ? body.positionId.trim() : "";
  if (!/^[0-9a-f-]{36}$/i.test(positionId)) throw new Error("معرّف الصفقة غير صالح.");
  const rows = await sql`
    SELECT * FROM bot_paper_positions
    WHERE position_id = ${positionId} AND wallet = ${wallet} AND status = 'open'
    LIMIT 1
  `;
  if (!rows.length) throw new Error("الصفقة غير موجودة في حسابك أو أنها أُغلقت بالفعل.");
  const position = rows[0];
  const tokenAddress = String(position.token_address);
  let marketPrice = (await getTokenPriceMap([tokenAddress])).get(tokenAddress) || 0;
  if (!marketPrice) {
    const pools = await fetchManualPools([tokenAddress]);
    marketPrice = pools.find(pool => pool.address === tokenAddress)?.price || 0;
  }
  if (!Number.isFinite(marketPrice) || marketPrice <= 0) throw new Error("تعذر الحصول على سعر بيع حديث؛ لم نغلق الصفقة بسعر تقديري.");
  const global = await readGlobalBotSettings();
  const closed = await closePaperPosition(position, marketPrice, "manual_paper_sell", global.riskConfig as typeof DEFAULT_BOT_RISK);
  if (!closed) throw new Error("تم تحديث حالة الصفقة بواسطة عملية أخرى؛ حدّث لوحة التداول.");
  return { ok: true, message: "تم إغلاق الصفقة افتراضيًا؛ لم يتم إرسال أي معاملة على Solana.", account: await getBotUserOverview(wallet) };
}

function coordinateBotSignals(bots: Map<string, any>, activeBots: BotId[]) {
  const grouped = new Map<string, { candidate: any; botId: BotId; supportingBots: BotId[]; combinedScore: number; maxScore: number }>();
  for (const botId of activeBots) {
    const bot = bots.get(botId);
    if (!bot?.enabled) continue;
    for (const candidate of bot.candidates || []) {
      if (Number(candidate.score) < 60 || Number(candidate.change1h) < 1.5 || Number(candidate.liquidity) < 25000) continue;
      const key = String(candidate.address).toLowerCase();
      const current = grouped.get(key);
      if (!current) grouped.set(key, { candidate, botId, supportingBots: [botId], combinedScore: Number(candidate.score), maxScore: Number(candidate.score) });
      else {
        current.supportingBots.push(botId);
        current.combinedScore += Number(candidate.score);
        if (Number(candidate.score) > current.maxScore) { current.maxScore = Number(candidate.score); current.botId = botId; current.candidate = candidate; }
      }
    }
  }
  return [...grouped.values()]
    .map(signal => ({ ...signal, consensusScore: Math.min(100, Math.round(signal.maxScore + (signal.supportingBots.length - 1) * 5)) }))
    .sort((a, b) => b.supportingBots.length - a.supportingBots.length || b.consensusScore - a.consensusScore || b.combinedScore - a.combinedScore);
}

async function runPaperTradingCycle() {
  if (paperCycleRunning) return;
  paperCycleRunning = true;
  lastPaperCycleAt = new Date().toISOString();
  try {
    const global = await readGlobalBotSettings();
    updateMultiBotSettings({ operationMode: "hybrid", coinMode: "both", customerChoice: true, enabledBots: global.enabledBots });
    if (!global.automationEnabled) {
      lastPaperCycleError = null;
      return;
    }

    const users = await sql`SELECT wallet, enabled_bots FROM bot_user_preferences WHERE cardinality(enabled_bots) > 0 ORDER BY updated_at DESC LIMIT 100`;
    if (!users.length) {
      lastPaperCycleError = null;
      return;
    }

    const risk = global.riskConfig as typeof DEFAULT_BOT_RISK;
    const walletIds = users.map((user: any) => String(user.wallet));
    const allOpenPositions = await sql`
      SELECT * FROM bot_paper_positions
      WHERE wallet = ANY(${walletIds}) AND status = 'open'
      ORDER BY opened_at
    `;

    // Manage existing simulated positions before discovery. A discovery-provider
    // outage must never prevent stop-loss/take-profit checks on open paper trades.
    const livePrices = await getTokenPriceMap(allOpenPositions.map((position: any) => String(position.token_address)));
    for (const position of allOpenPositions) {
      const currentPrice = livePrices.get(String(position.token_address));
      if (!currentPrice || !Number.isFinite(currentPrice) || currentPrice <= 0) continue;
      const changePct = currentPrice / Number(position.entry_price) - 1;
      if (changePct <= -risk.stopLossPct) await closePaperPosition(position, currentPrice, "central_stop_loss", risk);
      else if (changePct >= risk.takeProfitPct) await closePaperPosition(position, currentPrice, "central_take_profit", risk);
    }

    // New entries require a current, qualified market snapshot. Existing positions
    // above have already been managed even if this scanner is temporarily unavailable.
    const snapshot = await getMultiBotSnapshot();
    if (!snapshot.scanner?.available) throw new Error(snapshot.scanner?.error || "Market scanner has no current data.");
    const bots = new Map(snapshot.bots.map((bot: any) => [bot.id, bot]));

    for (const user of users) {
      const wallet = String(user.wallet);
      const userEnabled = Array.isArray(user.enabled_bots) ? user.enabled_bots as BotId[] : [];
      const activeBots = userEnabled.filter(id => global.enabledBots.includes(id));
      await sql`
        INSERT INTO bot_paper_accounts(wallet, bot_id)
        SELECT ${wallet}, bot_id FROM unnest(${activeBots}::TEXT[]) AS bot_id
        ON CONFLICT(wallet, bot_id) DO NOTHING
      `;

      if (!activeBots.length) continue;
      const dailyRows = await sql`
        SELECT COALESCE(SUM(realized_pnl_usdc), 0)::FLOAT8 AS pnl
        FROM bot_paper_positions WHERE wallet = ${wallet}
          AND status = 'closed' AND closed_at >= date_trunc('day', NOW() AT TIME ZONE 'UTC') AT TIME ZONE 'UTC'
      `;
      const startingRows = await sql`
        SELECT COALESCE(SUM(starting_balance_usdc), 0)::FLOAT8 AS total
        FROM bot_paper_accounts WHERE wallet = ${wallet} AND bot_id = ANY(${activeBots})
      `;
      const dailyLimit = Number(startingRows[0]?.total ?? 0) * risk.maxDailyLossPct;
      if (Number(dailyRows[0]?.pnl ?? 0) <= -dailyLimit) {
        await sql`
          INSERT INTO bot_risk_events(wallet, event_type, details)
          SELECT ${wallet}, 'daily_loss_limit_block', ${sql.json({ dailyPnl: Number(dailyRows[0]?.pnl ?? 0), limitUsdc: dailyLimit })}
          WHERE NOT EXISTS (
            SELECT 1 FROM bot_risk_events
            WHERE wallet = ${wallet} AND event_type = 'daily_loss_limit_block'
              AND created_at > NOW() - INTERVAL '5 minutes'
          )
        `;
        continue;
      }

      // One coordinator merges all enabled bot signals and serializes paper entries.
      let openedByCoordinator = 0;
      for (const signal of coordinateBotSignals(bots, activeBots).slice(0, 15)) {
        const opened = await openPaperPosition(wallet, signal.botId, signal.candidate, risk);
        if (opened) openedByCoordinator++;
        if (openedByCoordinator >= risk.maxOpenPositionsPerWallet) break;
      }
    }
    lastPaperCycleError = null;
  } catch (error) {
    lastPaperCycleError = error instanceof Error ? error.message : "Paper trading cycle failed.";
    console.error("Noxbot paper trading cycle failed:", lastPaperCycleError);
  } finally {
    paperCycleRunning = false;
  }
}
async function getPaperEngineStatus() {
  const global = await readGlobalBotSettings();
  const [openRows, walletRows, latestEvents] = await Promise.all([
    sql`SELECT COUNT(*)::INT AS count FROM bot_paper_positions WHERE status = 'open'`,
    sql`SELECT COUNT(*)::INT AS count FROM bot_user_preferences`,
    sql`SELECT event_type, bot_id, details, created_at FROM bot_risk_events ORDER BY created_at DESC LIMIT 20`
  ]);
  return {
    mode: "paper-only",
    liveTradingEnabled: false,
    realOrdersSubmitted: false,
    schedulerRunning: true,
    automationEnabled: global.automationEnabled,
    lastCycleAt: lastPaperCycleAt,
    lastCycleError: lastPaperCycleError,
    enabledBots: global.enabledBots,
    riskConfig: global.riskConfig,
    users: Number(walletRows[0]?.count ?? 0),
    openPaperPositions: Number(openRows[0]?.count ?? 0),
    latestEvents
  };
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

async function authenticateWalletSessionToken(tokenInput: string): Promise<string> {
  const token = String(tokenInput || "").trim();
  if (token.length < 32 || token.length > 8192) throw new Error("يلزم توقيع دخول صالح من المحفظة.");
  const tokenHash = await sha256(token);
  const rows = await sql`
    SELECT wallet FROM pool_sessions
    WHERE token_hash = ${tokenHash} AND expires_at > NOW()
    LIMIT 1
  `;
  if (!rows.length) throw new Error("جلسة المحفظة منتهية أو غير صالحة؛ أعد ربط المحفظة.");
  return rows[0].wallet as string;
}

function decodeBase64Url(value: string): Uint8Array {
  const normalized = value.replace(/-/g, "+").replace(/_/g, "/");
  const padded = normalized + "=".repeat((4 - normalized.length % 4) % 4);
  return Uint8Array.from(atob(padded), char => char.charCodeAt(0));
}

async function verifyNeonAccessToken(token: string): Promise<{ sub: string; iat?: number }> {
  const parts = token.split(".");
  if (parts.length !== 3) throw new Error("جلسة الحساب غير صالحة.");
  const header = JSON.parse(new TextDecoder().decode(decodeBase64Url(parts[0])));
  const claims = JSON.parse(new TextDecoder().decode(decodeBase64Url(parts[1])));
  if (header.alg !== "EdDSA" || typeof header.kid !== "string") {
    throw new Error("نوع رمز تسجيل الدخول غير مدعوم.");
  }
  const now = Math.floor(Date.now() / 1000);
  if (typeof claims.exp !== "number" || claims.exp <= now ||
      (typeof claims.nbf === "number" && claims.nbf > now)) {
    throw new Error("انتهت جلسة الحساب؛ سجّل الدخول مجددًا.");
  }
  // Neon Auth may issue tokens with either its mounted auth base path or
  // the dedicated Neon Auth origin as the issuer. Accept only these two
  // canonical forms; the token signature is still verified against this
  // branch's JWKS endpoint immediately below.
  const configuredAuthUrl = new URL(NEON_AUTH_BASE_URL);
  const allowedIssuers = new Set([
    configuredAuthUrl.href.replace(/\/$/, ""),
    configuredAuthUrl.origin,
  ]);
  const tokenIssuer = typeof claims.iss === "string" ? claims.iss.replace(/\/$/, "") : "";
  if (!allowedIssuers.has(tokenIssuer)) {
    throw new Error("مصدر جلسة الحساب غير موثوق.");
  }
  if (typeof claims.sub !== "string" || claims.sub.length < 8 || claims.sub.length > 200) {
    throw new Error("هوية الحساب غير مكتملة.");
  }
  if (!neonJwksCache || Date.now() - neonJwksCache.fetchedAt > 10 * 60_000) {
    const response = await fetch(NEON_AUTH_JWKS_URL, { headers: { Accept: "application/json" }, signal: AbortSignal.timeout(5000) });
    if (!response.ok) throw new Error("تعذر التحقق من جلسة الحساب حاليًا.");
    const body = await response.json();
    if (!Array.isArray(body.keys)) throw new Error("مفاتيح التحقق من جلسة الحساب غير متاحة.");
    neonJwksCache = { keys: body.keys, fetchedAt: Date.now() };
  }
  const jwk = neonJwksCache.keys.find((key: any) => key.kid === header.kid && key.kty === "OKP" && key.crv === "Ed25519");
  if (!jwk) {
    neonJwksCache = null;
    throw new Error("مفتاح توقيع جلسة الحساب غير معروف.");
  }
  const publicKey = await crypto.subtle.importKey("jwk", jwk, { name: "Ed25519" }, false, ["verify"]);
  const signatureBytes = decodeBase64Url(parts[2]);
  const signatureBuffer = signatureBytes.buffer.slice(
    signatureBytes.byteOffset,
    signatureBytes.byteOffset + signatureBytes.byteLength
  ) as ArrayBuffer;
  const signingBytes = new TextEncoder().encode(parts[0] + "." + parts[1]);
  const signingBuffer = signingBytes.buffer.slice(
    signingBytes.byteOffset,
    signingBytes.byteOffset + signingBytes.byteLength
  ) as ArrayBuffer;
  const verified = await crypto.subtle.verify(
    { name: "Ed25519" },
    publicKey,
    signatureBuffer,
    signingBuffer
  );
  if (!verified) throw new Error("تعذر التحقق من توقيع جلسة الحساب.");

  // Re-check the live account record after JWT verification. Email verification
  // is intentionally optional for Noxbot password accounts; identity, signature,
  // account existence, and ban status remain mandatory.
  if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(claims.sub)) {
    throw new Error("هوية حساب البريد غير صالحة.");
  }
  const accountRows = await sql`
    SELECT "emailVerified" AS email_verified,
      COALESCE(banned, false) AS banned,
      "banExpires" AS ban_expires
    FROM neon_auth."user"
    WHERE id = ${claims.sub}::uuid
    LIMIT 1
  `;
  if (!accountRows.length) throw new Error("حساب البريد غير موجود؛ سجّل الدخول مجددًا.");
  const banExpiresAt = accountRows[0].ban_expires ? new Date(accountRows[0].ban_expires).getTime() : 0;
  if (accountRows[0].banned && (!banExpiresAt || banExpiresAt > Date.now())) {
    throw new Error("تم تعليق هذا الحساب؛ تواصل مع مسؤول Noxbot.");
  }
  return { sub: claims.sub, iat: typeof claims.iat === "number" ? claims.iat : undefined };
}

async function authenticateBotUser(req: Request): Promise<string> {
  const token = (req.headers.get("authorization") || "").replace(/^Bearer\s+/i, "").trim();
  if (!token || token.length < 32 || token.length > 8192) {
    throw new Error("سجّل الدخول باستخدام بريدك الإلكتروني أو اربط محفظتك أولًا.");
  }
  const tokenHash = await sha256(token);
  const walletRows = await sql`
    SELECT wallet FROM pool_sessions
    WHERE token_hash = ${tokenHash} AND expires_at > NOW()
    LIMIT 1
  `;
  if (walletRows.length) return walletRows[0].wallet as string;
  const identity = await verifyNeonAccessToken(token);
  return "email:" + identity.sub;
}

async function ensureEmailPaperUser(identityKey: string) {
  await sql`
    INSERT INTO bot_user_preferences(wallet, enabled_bots)
    VALUES (${identityKey}, ${[...BOT_IDS]})
    ON CONFLICT(wallet) DO NOTHING
  `;
  await sql`
    INSERT INTO bot_paper_accounts(wallet, bot_id, starting_balance_usdc, cash_balance_usdc)
    SELECT ${identityKey}, bot_id, 2000, 2000
    FROM unnest(ARRAY['volatility','momentum','scalper','breakout','meme']::TEXT[]) AS bot_id
    ON CONFLICT(wallet, bot_id) DO NOTHING
  `;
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

export async function allocatePoolForTrade(tokenMint: string): Promise<TradeSnapshot> {
  if (!TRADING_ENABLED) throw new Error("تخصيص أموال المشتركين متوقف؛ فعّل COLLECTIVE_TRADING_ENABLED وLIVE_TRADING_ENABLED بعد الاختبارات.");
  new PublicKey(tokenMint);
  const tradeId = crypto.randomUUID();
  return await sql.begin(async db => {
    // Serialize all pool allocations so concurrent trade openings cannot exceed
    // the single portfolio-wide 80% deployment ceiling.
    await db`SELECT pg_advisory_xact_lock(hashtext('noxbot-global-pool-allocation'))`;
    const rows = await db`
      SELECT wallet, available_lamports, allocated_lamports,
             EXTRACT(EPOCH FROM joined_at) * 1000 AS joined_ms
      FROM pool_participants
      ORDER BY wallet
      FOR UPDATE
    `;
    const participants = rows.map(row => ({
      wallet: row.wallet as string,
      availableLamports: BigInt(row.available_lamports),
      allocatedLamports: BigInt(row.allocated_lamports),
      joinedAt: Number(row.joined_ms),
    }));
    const bonusRows = await db`
      SELECT contribution_id, customer_wallet, available_lamports, allocated_lamports
      FROM pool_bonus_contributions
      ORDER BY created_at, contribution_id
      FOR UPDATE
    `;
    const bonusAvailable = bonusRows.reduce((sum, row) => sum + BigInt(row.available_lamports), 0n);
    const bonusAllocated = bonusRows.reduce((sum, row) => sum + BigInt(row.allocated_lamports), 0n);
    const customerAvailable = participants.reduce((sum, row) => sum + row.availableLamports, 0n);
    const customerAllocated = participants.reduce((sum, row) => sum + row.allocatedLamports, 0n);
    const totalPoolEquity = customerAvailable + customerAllocated + bonusAvailable + bonusAllocated;
    const currentlyAllocated = customerAllocated + bonusAllocated;
    const availableTotal = customerAvailable + bonusAvailable;
    const allocationTotal = calculateGlobalAllocation(
      totalPoolEquity, currentlyAllocated, availableTotal, GLOBAL_POOL_ALLOCATION_BPS,
    );
    if (allocationTotal <= 0n) {
      throw new Error("بلغ الصندوق سقف التخصيص العام؛ يجب إغلاق صفقات أو زيادة رأس المال قبل تخصيص أموال جديدة.");
    }
    const weights = [
      ...participants.filter(row => row.availableLamports > 0n).map(row => ({
        wallet: "customer:" + row.wallet, investedLamports: row.availableLamports,
      })),
      ...bonusRows.filter(row => BigInt(row.available_lamports) > 0n).map(row => ({
        wallet: "bonus:" + String(row.contribution_id), investedLamports: BigInt(row.available_lamports),
      })),
    ];
    const globalAllocations = allocateProRata(allocationTotal, weights);
    const allocations = new Map<string, bigint>();
    for (const participant of participants) {
      const amount = globalAllocations.get("customer:" + participant.wallet) || 0n;
      if (amount > 0n) allocations.set(participant.wallet, amount);
    }
    const openedAt = Date.now();
    const shares = [...allocations.entries()].map(([wallet, investedLamports]) => ({
      wallet, investedLamports,
    }));
    const bonusShares: Array<{ contributionId: string; customerWallet: string; investedLamports: bigint }> = [];
    for (const row of bonusRows) {
      const amount = globalAllocations.get("bonus:" + String(row.contribution_id)) || 0n;
      if (amount <= 0n) continue;
      bonusShares.push({
        contributionId: String(row.contribution_id),
        customerWallet: String(row.customer_wallet),
        investedLamports: amount,
      });
    }
    const snapshot: TradeSnapshot = {
      tradeId, tokenMint, openedAt,
      totalInvestedLamports: allocationTotal,
      shares,
      bonusShares,
    };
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
    for (const share of bonusShares) {
      const updated = await db`
        UPDATE pool_bonus_contributions
        SET available_lamports = available_lamports - ${share.investedLamports.toString()},
            allocated_lamports = allocated_lamports + ${share.investedLamports.toString()},
            status = CASE WHEN available_lamports - ${share.investedLamports.toString()} > 0 THEN 'available' ELSE 'allocated' END
        WHERE contribution_id = ${share.contributionId}
          AND available_lamports >= ${share.investedLamports.toString()}
        RETURNING customer_wallet
      `;
      if (!updated.length) throw new Error("تغير رصيد البونص أثناء التخصيص؛ أُلغيت العملية بالكامل.");
      await db`
        UPDATE pool_bonus_accounts
        SET available_lamports = available_lamports - ${share.investedLamports.toString()},
            allocated_lamports = allocated_lamports + ${share.investedLamports.toString()},
            updated_at = NOW()
        WHERE customer_wallet = ${share.customerWallet}
          AND available_lamports >= ${share.investedLamports.toString()}
      `;
      await db`
        INSERT INTO pool_ledger(wallet, entry_type, amount_lamports, reference, details)
        VALUES (${botWallet}, 'bonus_allocate', ${(-share.investedLamports).toString()},
          ${"bonus-trade-open:" + tradeId + ":" + share.contributionId},
          ${db.json({ tradeId, contributionId: share.contributionId, customerWallet: share.customerWallet, ownership: "platform" })})
      `;
    }
    const savedSnapshot = {
      ...snapshot,
      totalInvestedLamports: snapshot.totalInvestedLamports.toString(),
      shares: snapshot.shares.map(share => ({
        wallet: share.wallet,
        investedLamports: share.investedLamports.toString(),
      })),
      bonusShares: bonusShares.map(share => ({
        ...share, investedLamports: share.investedLamports.toString(),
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
      bonusShares: (saved.bonusShares || []).map((share: any) => ({
        contributionId: String(share.contributionId),
        customerWallet: String(share.customerWallet),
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
    for (const share of settlement.bonusShares) {
      const principalReturn = share.pnlLamports > 0n ? share.investedLamports : share.returnedLamports;
      const updated = await db`
        UPDATE pool_bonus_contributions
        SET allocated_lamports = allocated_lamports - ${share.investedLamports.toString()},
            available_lamports = available_lamports + ${principalReturn.toString()},
            realized_profit_lamports = realized_profit_lamports + ${(share.pnlLamports > 0n ? share.pnlLamports : 0n).toString()},
            realized_loss_lamports = realized_loss_lamports + ${(share.pnlLamports < 0n ? -share.pnlLamports : 0n).toString()},
            status = 'available'
        WHERE contribution_id = ${share.contributionId}
          AND allocated_lamports >= ${share.investedLamports.toString()}
        RETURNING customer_wallet
      `;
      if (!updated.length) throw new Error("رصيد مساهمة البونص لا يطابق سجل الصفقة؛ أُوقفت التسوية للمراجعة.");
      await db`
        UPDATE pool_bonus_accounts
        SET allocated_lamports = allocated_lamports - ${share.investedLamports.toString()},
            available_lamports = available_lamports + ${principalReturn.toString()},
            realized_profit_lamports = realized_profit_lamports + ${(share.pnlLamports > 0n ? share.pnlLamports : 0n).toString()},
            realized_loss_lamports = realized_loss_lamports + ${(share.pnlLamports < 0n ? -share.pnlLamports : 0n).toString()},
            updated_at = NOW()
        WHERE customer_wallet = ${share.customerWallet}
          AND allocated_lamports >= ${share.investedLamports.toString()}
      `;
      if (share.pnlLamports > 0n) {
        await db`
          UPDATE pool_participants
          SET available_lamports = available_lamports + ${share.pnlLamports.toString()},
              net_profit_lamports = net_profit_lamports + ${share.pnlLamports.toString()},
              updated_at = NOW()
          WHERE wallet = ${share.customerWallet}
        `;
        await db`
          INSERT INTO pool_ledger(wallet, entry_type, amount_lamports, reference, details)
          VALUES (${share.customerWallet}, 'bonus_profit', ${share.pnlLamports.toString()},
            ${"bonus-profit:" + tradeId + ":" + share.contributionId},
            ${db.json({ tradeId, contributionId: share.contributionId, source: "platform_owned_bonus", principalRemainsPlatformOwned: true })})
        `;
      }
      await db`
        INSERT INTO pool_ledger(wallet, entry_type, amount_lamports, reference, details)
        VALUES (${botWallet}, 'bonus_trade_settlement', ${(share.pnlLamports < 0n ? share.pnlLamports : share.investedLamports).toString()},
          ${"bonus-trade-close:" + tradeId + ":" + share.contributionId},
          ${db.json({ tradeId, contributionId: share.contributionId, customerWallet: share.customerWallet,
            investedLamports: share.investedLamports.toString(), pnlLamports: share.pnlLamports.toString(),
            principalReturnedLamports: principalReturn.toString(), customerReceivesProfitOnly: true })})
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
  if (!feeWalletPublicKey) throw new Error("عنوان محفظة الاحتفاظ برسوم المنصة غير صالح؛ السحب مغلق لحماية الأموال.");
  const feeWalletIsPoolWallet = feeWalletPublicKey.equals(botKeypair.publicKey);
  if (wallet === feeWalletPublicKey.toBase58()) throw new Error("لا يمكن السحب إلى محفظة رسوم المنصة.");
  const feeWalletAccount = await connection.getAccountInfo(feeWalletPublicKey, "finalized");
  if (feeWalletAccount && !feeWalletAccount.owner.equals(SystemProgram.programId)) {
    throw new Error("عنوان محفظة رسوم المنصة ليس محفظة SOL نظامية؛ تم إيقاف السحب.");
  }
  const quoteTx = new Transaction({
    feePayer: botKeypair.publicKey,
    recentBlockhash: latest.blockhash,
  }).add(
    SystemProgram.transfer({ fromPubkey: botKeypair.publicKey, toPubkey: new PublicKey(wallet), lamports: 1 }),
  );
  if (!feeWalletIsPoolWallet) {
    quoteTx.add(SystemProgram.transfer({ fromPubkey: botKeypair.publicKey, toPubkey: feeWalletPublicKey, lamports: 1 }));
  }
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
        estimated_network_fee_lamports, net_lamports, status, fee_wallet
      ) VALUES (
        ${withdrawalId}, ${wallet}, ${idempotencyKey}, ${grossLamports.toString()},
        ${feePlan.platformFeeLamports.toString()}, ${feePlan.networkFeeLamports.toString()},
        ${feePlan.netLamports.toString()}, 'reserved', ${feeWalletPublicKey.toBase58()}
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
  // If fees stay in the pool wallet, they are retained by not transferring them
  // out. The bonus sub-ledger below makes their platform ownership explicit.
  if (!feeWalletIsPoolWallet) {
    tx.add(SystemProgram.transfer({
      fromPubkey: botKeypair.publicKey,
      toPubkey: feeWalletPublicKey,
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
  const confirmedInstructions = confirmedTx.transaction.message.instructions as any[];
  const confirmedTransfer = confirmedInstructions.some((ix: any) =>
    ix.program === "system" && ix.parsed?.type === "transfer" &&
    ix.parsed.info?.source === botWallet &&
    ix.parsed.info?.destination === wallet &&
    BigInt(String(ix.parsed.info?.lamports ?? "0")) === feePlan.netLamports
  );
  const confirmedFeeTransfer = feeWalletIsPoolWallet || confirmedInstructions.some((ix: any) =>
    ix.program === "system" && ix.parsed?.type === "transfer" &&
    ix.parsed.info?.source === botWallet &&
    ix.parsed.info?.destination === feeWalletPublicKey!.toBase58() &&
    BigInt(String(ix.parsed.info?.lamports ?? "0")) === feePlan.platformFeeLamports
  );
  if (!confirmedTransfer || !confirmedFeeTransfer) {
    await sql`UPDATE pool_withdrawals SET status = 'needs_review', updated_at = NOW() WHERE withdrawal_id = ${withdrawalId}`;
    throw new Error("المعاملة المؤكدة لا تطابق مستلم ومبلغ السحب المسجلين. تم إيقاف التسوية للمراجعة.");
  }
  const actualFee = BigInt(confirmedTx.meta.fee);
  await sql.begin(async db => {
    // Network-fee variance is absorbed by the pool's SOL reserve.
    // The platform fee remains in the configured fee wallet (which may be the pool wallet);
    // never debit a participant a second time.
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
      VALUES (${botWallet}, 'withdrawal_payout', ${(-feePlan.netLamports).toString()},
        ${"withdrawal-payout:" + withdrawalId}, ${db.json({ signature, recipient: wallet })})
    `;
    await db`
      INSERT INTO pool_ledger(wallet, entry_type, amount_lamports, reference, details)
      VALUES (${feeWalletPublicKey!.toBase58()}, 'withdrawal_fee', ${feePlan.platformFeeLamports.toString()},
        ${"withdrawal-fee:" + withdrawalId}, ${db.json({ signature, fromWallet: botWallet, customerWallet: wallet,
          retainedInPoolWallet: feeWalletIsPoolWallet, retainedInSeparateFeeWallet: !feeWalletIsPoolWallet })})
    `;
    // The fee principal is always platform-owned and never becomes customer principal.
    // When retained in the pool wallet it is immediately available to the bonus sub-ledger;
    // with a separate fee wallet it stays held for review until actually funded into the pool.
    await db`
      INSERT INTO pool_bonus_contributions(
        contribution_id, withdrawal_id, customer_wallet, principal_lamports,
        available_lamports, status
      ) VALUES (
        ${withdrawalId}, ${withdrawalId}, ${wallet},
        ${feePlan.platformFeeLamports.toString()},
        ${feeWalletIsPoolWallet ? feePlan.platformFeeLamports.toString() : "0"},
        ${feeWalletIsPoolWallet ? "available" : "needs_review"}
      )
    `;
    await db`
      INSERT INTO pool_bonus_accounts(
        customer_wallet, total_contributed_lamports, available_lamports, withdrawal_count
      ) VALUES (
        ${wallet}, ${feePlan.platformFeeLamports.toString()},
        ${feeWalletIsPoolWallet ? feePlan.platformFeeLamports.toString() : "0"}, 1
      )
      ON CONFLICT(customer_wallet) DO UPDATE SET
        total_contributed_lamports = pool_bonus_accounts.total_contributed_lamports + EXCLUDED.total_contributed_lamports,
        available_lamports = pool_bonus_accounts.available_lamports + EXCLUDED.available_lamports,
        withdrawal_count = pool_bonus_accounts.withdrawal_count + 1,
        updated_at = NOW()
    `;
    await db`
      INSERT INTO pool_ledger(wallet, entry_type, amount_lamports, reference, details)
      VALUES (${feeWalletPublicKey!.toBase58()}, 'bonus_principal', ${feePlan.platformFeeLamports.toString()},
        ${"bonus-principal:" + withdrawalId},
        ${db.json({ contributionId: withdrawalId, withdrawalId, customerWallet: wallet,
          ownership: "platform", customerEntitlement: "attributed_realized_profit_only",
          principalWithdrawableByCustomer: false, heldInPoolWallet: feeWalletIsPoolWallet,
          heldInSeparateFeeWallet: !feeWalletIsPoolWallet })})
    `;
    await db`
      INSERT INTO pool_ledger(wallet, entry_type, amount_lamports, reference, details)
      VALUES (${botWallet}, 'network_fee', ${(-actualFee).toString()},
        ${"withdrawal-network-fee:" + withdrawalId},
        ${db.json({ signature, withdrawalId, paidBy: "pool", estimatedNetworkFeeLamports: feePlan.networkFeeLamports.toString(),
          networkFeeVarianceLamports: (feePlan.networkFeeLamports - actualFee).toString() })})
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
      bonusShares: (saved.bonusShares || []).map((share: any) => ({
        contributionId: String(share.contributionId),
        customerWallet: String(share.customerWallet),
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
    for (const share of snapshot.bonusShares || []) {
      const updated = await db`
        UPDATE pool_bonus_contributions
        SET allocated_lamports = allocated_lamports - ${share.investedLamports.toString()},
            available_lamports = available_lamports + ${share.investedLamports.toString()},
            status = 'available'
        WHERE contribution_id = ${share.contributionId}
          AND allocated_lamports >= ${share.investedLamports.toString()}
        RETURNING customer_wallet
      `;
      if (!updated.length) throw new Error("رصيد البونص لا يطابق سجل الإلغاء.");
      await db`
        UPDATE pool_bonus_accounts
        SET allocated_lamports = allocated_lamports - ${share.investedLamports.toString()},
            available_lamports = available_lamports + ${share.investedLamports.toString()},
            updated_at = NOW()
        WHERE customer_wallet = ${share.customerWallet}
          AND allocated_lamports >= ${share.investedLamports.toString()}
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
      COALESCE(SUM(available_lamports + allocated_lamports),0)::text AS customer_lamports
    FROM pool_participants
  `;
  const bonusRows = await sql`
    SELECT COALESCE(SUM(available_lamports + allocated_lamports),0)::text AS bonus_lamports
    FROM pool_bonus_accounts
  `;
  const trades = await sql`SELECT COUNT(*)::int AS count FROM pool_trades`;
  return {
    botWallet,
    feeWallet: feeWalletPublicKey?.toBase58() ?? null,
    feeWalletConfigured: Boolean(feeWalletPublicKey),
    totalSol: formatLamports(BigInt(rows[0].customer_lamports) + BigInt(bonusRows[0].bonus_lamports)),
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


const socialRateLimits = new Map<string, { windowStartedAt: number; count: number }>();
function enforceSocialRateLimit(userId: string) {
  const now = Date.now();
  const current = socialRateLimits.get(userId);
  if (!current || now - current.windowStartedAt >= 60_000) {
    socialRateLimits.set(userId, { windowStartedAt: now, count: 1 });
  } else {
    current.count++;
    if (current.count > 60) throw new Error("تجاوزت حد طلبات الشبكة الاجتماعية. انتظر دقيقة ثم حاول مجددًا.");
  }
  if (socialRateLimits.size > 5000) {
    for (const [key, value] of socialRateLimits) {
      if (now - value.windowStartedAt >= 60_000) socialRateLimits.delete(key);
    }
  }
}
async function socialAuth(req: Request): Promise<string> {
  const token = (req.headers.get("authorization") || "").replace(/^Bearer\s+/i, "").trim();
  if (token.length < 32 || token.length > 8192) throw new Error("يلزم تسجيل الدخول بحساب Noxbot.");
  const userId = socialUuid((await verifyNeonAccessToken(token)).sub);
  const users = await sql`
    SELECT 1 FROM neon_auth."user"
    WHERE id = ${userId}::uuid AND COALESCE(banned,FALSE) = FALSE
    LIMIT 1
  `;
  if (!users.length) throw new Error("الحساب موقوف أو لم يعد متاحًا.");
  enforceSocialRateLimit(userId);
  return userId;
}
function socialUuid(v:unknown):string {
  if(typeof v!=="string"||!/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(v)) throw new Error("معرّف المستخدم غير صالح.");
  return v;
}
async function ensureSocialReferralCode(id:string):Promise<string> {
  for(let attempt=0;attempt<4;attempt++){
    const existing=await sql.unsafe("SELECT referral_code FROM social_profiles WHERE user_id=$1::uuid LIMIT 1",[id]);
    if(existing[0]?.referral_code)return String(existing[0].referral_code);
    const code=crypto.randomUUID().replace(/-/g,"").slice(0,12).toUpperCase();
    try{
      const rows=await sql.unsafe("UPDATE social_profiles SET referral_code=COALESCE(referral_code,$2) WHERE user_id=$1::uuid RETURNING referral_code",[id,code]);
      if(rows[0]?.referral_code)return String(rows[0].referral_code);
    }catch(error){if(attempt===3)throw error;}
  }
  throw new Error("تعذر إنشاء رابط الإحالة. حاول مرة أخرى.");
}
async function ensureSocialProfile(id:string) {
  const found=await sql.unsafe("SELECT user_id,username,display_name,bio,referral_code FROM social_profiles WHERE user_id=$1::uuid LIMIT 1",[id]);
  if(found.length){const referralCode=await ensureSocialReferralCode(id);return {...found[0],referral_code:referralCode};}
  const users=await sql.unsafe('SELECT name FROM neon_auth."user" WHERE id=$1::uuid AND COALESCE(banned,FALSE)=FALSE LIMIT 1',[id]);
  if(!users.length)throw new Error("الحساب غير موثّق أو غير متاح.");
  const display=String(users[0].name||"Noxbot member").trim().slice(0,60)||"Noxbot member";
  const username="member_"+id.replace(/-/g,"").slice(0,12);
  const rows=await sql.unsafe("INSERT INTO social_profiles(user_id,username,display_name) VALUES($1::uuid,$2,$3) ON CONFLICT(user_id) DO UPDATE SET user_id=EXCLUDED.user_id RETURNING user_id,username,display_name,bio,referral_code",[id,username,display]);
  const referralCode=await ensureSocialReferralCode(id);
  return {...rows[0],referral_code:referralCode};
}
async function socialMe(id:string) {
  const profile=await ensureSocialProfile(id);
  const [friends,incoming,outgoing,unread]=await Promise.all([
    sql.unsafe("SELECT p.user_id,p.username,p.display_name,p.bio FROM social_friendships f JOIN social_profiles p ON p.user_id=CASE WHEN f.user_low=$1::uuid THEN f.user_high ELSE f.user_low END WHERE f.user_low=$1::uuid OR f.user_high=$1::uuid ORDER BY p.display_name LIMIT 100",[id]),
    sql.unsafe("SELECT r.request_id,r.requester_id AS user_id,p.username,p.display_name,r.created_at FROM social_friend_requests r JOIN social_profiles p ON p.user_id=r.requester_id WHERE r.recipient_id=$1::uuid AND r.status='pending' ORDER BY r.created_at DESC LIMIT 50",[id]),
    sql.unsafe("SELECT r.request_id,r.recipient_id AS user_id,p.username,p.display_name,r.created_at FROM social_friend_requests r JOIN social_profiles p ON p.user_id=r.recipient_id WHERE r.requester_id=$1::uuid AND r.status='pending' ORDER BY r.created_at DESC LIMIT 50",[id]),
    sql.unsafe("SELECT COUNT(*)::int AS n FROM social_notifications WHERE user_id=$1::uuid AND read_at IS NULL",[id])
  ]);
  return {profile,friends,incomingRequests:incoming,outgoingRequests:outgoing,unreadNotifications:Number(unread[0]?.n||0)};
}
async function socialReferralStats(id:string) {
  const profile=await ensureSocialProfile(id);
  const rows=await sql.unsafe("SELECT COUNT(*)::int AS total FROM social_referrals WHERE referrer_id=$1::uuid AND status IN ('registered','qualified')",[id]);
  return {code:profile.referral_code,registered:Number(rows[0]?.total||0)};
}
async function socialClaimReferral(id:string,rawCode:unknown) {
  const code=typeof rawCode==="string"?rawCode.trim().toUpperCase():"";
  if(!/^[A-F0-9]{12}$/.test(code))throw new Error("رابط الإحالة غير صالح.");
  const referrers=await sql.unsafe("SELECT user_id FROM social_profiles WHERE referral_code=$1 LIMIT 1",[code]);
  if(!referrers.length)throw new Error("رمز الإحالة غير موجود.");
  const referrer=String(referrers[0].user_id);
  if(referrer===id)throw new Error("لا يمكنك استخدام رابط الإحالة الخاص بك.");
  const inserted=await sql.unsafe("INSERT INTO social_referrals(referrer_id,referred_id,referral_code) VALUES($1::uuid,$2::uuid,$3) ON CONFLICT(referred_id) DO NOTHING RETURNING referral_id",[referrer,id,code]);
  if(!inserted.length)return {claimed:false,alreadyAttributed:true};
  await sql.unsafe("INSERT INTO social_notifications(user_id,kind,payload) VALUES($1::uuid,'referral_registered',$2::jsonb)",[referrer,JSON.stringify({referredUserId:id})]);
  return {claimed:true};
}
async function socialCreateCall(id:string,peer:string,callType:unknown) {
  if(callType!=="audio"&&callType!=="video")throw new Error("نوع المكالمة غير صالح.");
  if(!await socialCanMessage(id,peer))throw new Error("المكالمات الخاصة متاحة للأصدقاء فقط.");
  const peerRows=await sql.unsafe("SELECT display_name FROM social_profiles WHERE user_id=$1::uuid LIMIT 1",[peer]);
  if(!peerRows.length)throw new Error("حساب الصديق غير متاح.");
  const roomId="nox-"+crypto.randomUUID().replace(/-/g,"").slice(0,24);
  const roomPassword=crypto.randomUUID().replace(/-/g,"").slice(0,20);
  const rows=await sql.unsafe("INSERT INTO social_calls(caller_id,recipient_id,room_id,room_password,call_type) VALUES($1::uuid,$2::uuid,$3,$4,$5) RETURNING call_id,call_type,expires_at",[id,peer,roomId,roomPassword,callType]);
  const call=rows[0];
  await sql.unsafe("INSERT INTO social_notifications(user_id,kind,payload) VALUES($1::uuid,'video_call',$2::jsonb)",[peer,JSON.stringify({callId:call.call_id,fromUserId:id,callType})]);
  return {callId:call.call_id,callType:call.call_type,expiresAt:call.expires_at};
}
async function socialCallInbox(id:string) {
  return await sql.unsafe(`SELECT c.call_id,c.call_type,c.status,c.created_at,c.expires_at,p.username AS caller_username,p.display_name AS caller_name
    FROM social_calls c JOIN social_profiles p ON p.user_id=c.caller_id
    WHERE c.recipient_id=$1::uuid AND c.status='pending' AND c.expires_at>NOW()
    ORDER BY c.created_at DESC LIMIT 10`,[id]);
}
async function socialJoinCall(id:string,callId:string) {
  if(!/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(callId))throw new Error("دعوة المكالمة غير صالحة.");
  const rows=await sql.unsafe(`SELECT c.call_id,c.caller_id,c.recipient_id,c.room_id,c.room_password,c.call_type,c.status,c.expires_at
    FROM social_calls c WHERE c.call_id=$1::uuid AND (c.caller_id=$2::uuid OR c.recipient_id=$2::uuid)
    AND c.status IN ('pending','accepted') AND c.expires_at>NOW() LIMIT 1`,[callId,id]);
  if(!rows.length)throw new Error("انتهت صلاحية دعوة المكالمة أو لم تعد متاحة.");
  const call=rows[0];
  if(String(call.recipient_id)===id)await sql.unsafe("UPDATE social_calls SET status='accepted' WHERE call_id=$1::uuid AND status='pending'",[callId]);
  return {callId:call.call_id,callType:call.call_type};
}

async function socialCallSignal(id:string,callId:string,signalType:unknown,payload:unknown) {
  if(!/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(callId))throw new Error("معرّف المكالمة غير صالح.");
  if(!["offer","answer","candidate"].includes(String(signalType)))throw new Error("نوع إشارة الاتصال غير صالح.");
  const serialized=JSON.stringify(payload??{});
  if(serialized.length>24000)throw new Error("بيانات الاتصال أكبر من الحد المسموح.");
  const calls=await sql.unsafe("SELECT call_id FROM social_calls WHERE call_id=$1::uuid AND (caller_id=$2::uuid OR recipient_id=$2::uuid) AND status IN ('pending','accepted') AND expires_at>NOW() LIMIT 1",[callId,id]);
  if(!calls.length)throw new Error("المكالمة غير نشطة أو لا تملك صلاحية الوصول إليها.");
  const rows=await sql.unsafe("INSERT INTO social_call_signals(call_id,sender_id,signal_type,payload) VALUES($1::uuid,$2::uuid,$3,$4::jsonb) RETURNING signal_id",[callId,id,String(signalType),serialized]);
  return {signalId:Number(rows[0].signal_id)};
}
async function socialCallSignalInbox(id:string,callId:string,since:number) {
  if(!/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(callId))throw new Error("معرّف المكالمة غير صالح.");
  const rows=await sql.unsafe(`SELECT s.signal_id,s.signal_type,s.payload,s.sender_id
    FROM social_call_signals s JOIN social_calls c ON c.call_id=s.call_id
    WHERE s.call_id=$1::uuid AND s.sender_id<>$2::uuid AND s.signal_id>$3
      AND (c.caller_id=$2::uuid OR c.recipient_id=$2::uuid)
      AND c.status='accepted' AND c.expires_at>NOW()
    ORDER BY s.signal_id ASC LIMIT 50`,[callId,id,Math.max(0,Math.floor(since)||0)]);
  return {signals:rows.map((r:any)=>({...r,signal_id:Number(r.signal_id)}))};
}
async function socialEndCall(id:string,callId:string) {
  if(!/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(callId))throw new Error("معرّف المكالمة غير صالح.");
  const rows=await sql.unsafe("UPDATE social_calls SET status='ended' WHERE call_id=$1::uuid AND (caller_id=$2::uuid OR recipient_id=$2::uuid) AND status IN ('pending','accepted') RETURNING call_id",[callId,id]);
  if(!rows.length)throw new Error("المكالمة غير موجودة أو منتهية.");
  return {ended:true};
}
async function socialNotifications(id:string) {
  const rows=await sql.unsafe("SELECT notification_id,kind,payload,created_at,read_at FROM social_notifications WHERE user_id=$1::uuid ORDER BY created_at DESC LIMIT 30",[id]);
  return rows;
}
async function socialMarkNotificationsRead(id:string) {
  const rows=await sql.unsafe("UPDATE social_notifications SET read_at=NOW() WHERE user_id=$1::uuid AND read_at IS NULL RETURNING notification_id",[id]);
  return {markedRead:rows.length};
}
async function socialSearch(id:string,q:string) {
  const term=q.trim().replace(/^@/,"").slice(0,40); if(term.length<2)return [];
  return await sql.unsafe("SELECT p.user_id,p.username,p.display_name,p.bio FROM social_profiles p WHERE p.user_id<>$1::uuid AND (p.username ILIKE $2 OR p.display_name ILIKE $2) AND NOT EXISTS(SELECT 1 FROM social_blocks b WHERE (b.blocker_id=$1::uuid AND b.blocked_id=p.user_id) OR (b.blocker_id=p.user_id AND b.blocked_id=$1::uuid)) ORDER BY p.display_name LIMIT 20",[id,"%"+term+"%"]);
}
async function socialFriendRequest(id:string,target:string) {
  if(id===target)throw new Error("لا يمكنك إضافة نفسك.");
  const low=id<target?id:target,high=id<target?target:id;
  const [blocked,friends,incoming]=await Promise.all([
    sql.unsafe("SELECT 1 FROM social_blocks WHERE (blocker_id=$1::uuid AND blocked_id=$2::uuid) OR (blocker_id=$2::uuid AND blocked_id=$1::uuid) LIMIT 1",[id,target]),
    sql.unsafe("SELECT 1 FROM social_friendships WHERE user_low=$1::uuid AND user_high=$2::uuid LIMIT 1",[low,high]),
    sql.unsafe("SELECT 1 FROM social_friend_requests WHERE requester_id=$2::uuid AND recipient_id=$1::uuid AND status='pending' LIMIT 1",[id,target])
  ]);
  if(blocked.length)throw new Error("لا يمكن إرسال طلب إلى هذا المستخدم.");
  if(friends.length)throw new Error("هذا المستخدم صديق بالفعل.");
  if(incoming.length)throw new Error("لديك طلب وارد من هذا المستخدم؛ راجع الطلبات الواردة.");
  const rows=await sql.unsafe("INSERT INTO social_friend_requests(requester_id,recipient_id) VALUES($1::uuid,$2::uuid) ON CONFLICT(requester_id,recipient_id) DO UPDATE SET status='pending',updated_at=NOW() WHERE social_friend_requests.status='rejected' RETURNING request_id",[id,target]);
  if(!rows.length)throw new Error("يوجد طلب صداقة معلّق بالفعل.");
  await sql.unsafe("INSERT INTO social_notifications(user_id,kind,payload) VALUES($1::uuid,'friend_request',$2::jsonb)",[target,JSON.stringify({fromUserId:id})]);
  return {ok:true};
}
async function socialRespond(id:string,requestId:string,accept:boolean) {
  if(!/^[0-9a-f-]{36}$/i.test(requestId))throw new Error("طلب الصداقة غير صالح.");
  return await sql.begin(async tx=>{
    const rows=await tx.unsafe("SELECT requester_id,recipient_id FROM social_friend_requests WHERE request_id=$1::uuid AND recipient_id=$2::uuid AND status='pending' FOR UPDATE",[requestId,id]);
    if(!rows.length)throw new Error("طلب الصداقة غير موجود أو تمت معالجته.");
    const r=rows[0]; await tx.unsafe("UPDATE social_friend_requests SET status=$2,updated_at=NOW() WHERE request_id=$1::uuid",[requestId,accept?"accepted":"rejected"]);
    if(accept){const a=String(r.requester_id),b=String(r.recipient_id),low=a<b?a:b,high=a<b?b:a;await tx.unsafe("INSERT INTO social_friendships(user_low,user_high) VALUES($1::uuid,$2::uuid) ON CONFLICT DO NOTHING",[low,high]);}
    await tx.unsafe("INSERT INTO social_notifications(user_id,kind,payload) VALUES($1::uuid,$2,$3::jsonb)",[r.requester_id,accept?"friend_accepted":"friend_rejected",JSON.stringify({byUserId:id})]);
    return {ok:true,status:accept?"accepted":"rejected"};
  });
}
async function socialCanMessage(a:string,b:string) {
  const low=a<b?a:b,high=a<b?b:a;
  const rows=await sql.unsafe("SELECT 1 FROM social_friendships f WHERE user_low=$1::uuid AND user_high=$2::uuid AND NOT EXISTS(SELECT 1 FROM social_blocks b WHERE (b.blocker_id=$3::uuid AND b.blocked_id=$4::uuid) OR (b.blocker_id=$4::uuid AND b.blocked_id=$3::uuid)) LIMIT 1",[low,high,a,b]);
  return rows.length>0;
}
async function socialMessages(id:string,peer:string) {
  if(!await socialCanMessage(id,peer))throw new Error("المراسلة متاحة للأصدقاء فقط.");
  const rows=await sql.unsafe("SELECT message_id,sender_id,recipient_id,content,created_at,read_at FROM social_messages WHERE (sender_id=$1::uuid AND recipient_id=$2::uuid) OR (sender_id=$2::uuid AND recipient_id=$1::uuid) ORDER BY created_at DESC LIMIT 50",[id,peer]);
  await sql.unsafe("UPDATE social_messages SET read_at=NOW() WHERE sender_id=$1::uuid AND recipient_id=$2::uuid AND read_at IS NULL",[peer,id]);
  return rows.reverse();
}
async function socialSendMessage(id:string,peer:string,value:unknown) {
  if(typeof value!=="string"||!value.trim()||value.trim().length>2000)throw new Error("الرسالة يجب أن تكون بين 1 و2000 حرف.");
  if(!await socialCanMessage(id,peer))throw new Error("المراسلة متاحة للأصدقاء فقط.");
  const rows=await sql.unsafe("INSERT INTO social_messages(sender_id,recipient_id,content) VALUES($1::uuid,$2::uuid,$3) RETURNING message_id,sender_id,recipient_id,content,created_at,read_at",[id,peer,value.trim()]);
  await sql.unsafe("INSERT INTO social_notifications(user_id,kind,payload) VALUES($1::uuid,'message',$2::jsonb)",[peer,JSON.stringify({fromUserId:id,messageId:rows[0].message_id})]);
  return rows[0];
}


export async function startCollectiveServer(port = PORT) {
  if (!POOL_ENABLED) throw new Error("الخدمة مغلقة. اضبط COLLECTIVE_POOL_ENABLED=true بعد تجهيز قاعدة البيانات ومراجعة الإعدادات.");
  await initializeDatabase();
  await initializeDepositScanner();
  void runPaperTradingCycle();
  setInterval(() => { void runPaperTradingCycle(); }, 30_000);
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
      if (req.method === "GET" && url.pathname === "/account") {
        return new Response(CUSTOMER_PAGE, { headers: { "content-type": "text/html; charset=utf-8", "cache-control": "no-store", "x-content-type-options": "nosniff" } });
      }
      if (req.method === "GET" && url.pathname === "/api/health") {
        try {
          await sql`SELECT 1 AS ready`;
          await connection.getVersion();
          return json({
            ok: true,
            service: "noxbot-collective",
            database: "connected",
            rpc: "connected",
            poolWallet: botWallet,
            depositsEnabled: DEPOSITS_ENABLED,
            withdrawalsEnabled: WITHDRAWALS_ENABLED,
            tradingEnabled: TRADING_ENABLED,
          });
        } catch {
          return json({ ok: false, service: "noxbot-collective", database: "unknown", rpc: "unknown" }, 503);
        }
      }
      if (req.method === "GET" && url.pathname === "/api/pool-info") return json(await poolInfo());
      if (req.method === "GET" && url.pathname === "/api/bots/public-settings") {
        return json(await readGlobalBotSettings());
      }
      if (req.method === "GET" && url.pathname === "/api/admin/audit") {
        if (!isAdminRequest(req)) return json({ error: "صلاحية المسؤول مطلوبة." }, 401);
        const rows = await sql`
          SELECT id, action, target_type, target_id, details, created_at
          FROM admin_audit_log ORDER BY created_at DESC LIMIT 50
        `;
        return json({ entries: rows });
      }
      if (req.method === "POST" && url.pathname === "/api/admin/audit") {
        if (!isAdminRequest(req)) return json({ error: "صلاحية المسؤول مطلوبة." }, 401);
        const body = await readJson(req);
        const action = String(body.action || "").trim();
        const allowed = new Set(["trading_pause_changed", "manual_buy_executed", "manual_sell_executed", "engine_config_updated", "rent_reclaimed", "runtime_stats_reset"]);
        if (!allowed.has(action)) return json({ error: "نوع إجراء التدقيق غير مسموح." }, 400);
        const details = body.details && typeof body.details === "object" && !Array.isArray(body.details)
          ? body.details as Record<string, unknown>
          : {};
        await recordAdminAudit(req, action, "trading_engine", "main", details);
        return json({ ok: true });
      }
      if (req.method === "GET" && url.pathname === "/api/admin/social-reports") {
        if (!isAdminRequest(req)) return json({ error: "صلاحية المسؤول مطلوبة." }, 401);
        const reports = await sql`
          SELECT r.report_id, r.reason, r.status, r.created_at,
            COALESCE(a.display_name, 'Deleted member') AS reporter_name,
            COALESCE(b.display_name, 'Deleted member') AS reported_name
          FROM social_reports r
          LEFT JOIN social_profiles a ON a.user_id = r.reporter_id
          LEFT JOIN social_profiles b ON b.user_id = r.reported_id
          ORDER BY r.created_at DESC LIMIT 100
        `;
        return json({ reports });
      }
      if (req.method === "POST" && url.pathname === "/api/admin/social-reports") {
        if (!isAdminRequest(req)) return json({ error: "صلاحية المسؤول مطلوبة." }, 401);
        const body = await readJson(req);
        const reportId = String(body.reportId || "");
        const status = String(body.status || "");
        if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(reportId) ||
            !["reviewing", "resolved", "dismissed"].includes(status)) {
          return json({ error: "بيانات مراجعة البلاغ غير صالحة." }, 400);
        }
        const rows = await sql`
          UPDATE social_reports SET status = ${status}
          WHERE report_id = ${reportId}::uuid
          RETURNING report_id, status
        `;
        if (!rows.length) return json({ error: "البلاغ غير موجود." }, 404);
        await recordAdminAudit(req, "social_report_status_changed", "social_report", reportId, { status });
        return json({ ok: true, report: rows[0] });
      }
      if (req.method === "POST" && url.pathname === "/api/bots/admin/settings") {
        const body = await readJson(req);
        return json({ ok: true, settings: await saveGlobalBotSettings(req, body) });
      }
      if (req.method === "GET" && url.pathname === "/api/bots/engine-status") {
        if (!isAdminRequest(req)) return json({ error: "صلاحية المسؤول مطلوبة." }, 401);
        return json(await getPaperEngineStatus());
      }
      if (req.method === "GET" && url.pathname === "/api/bots/me") {
        const wallet = await authenticateBotUser(req);
        if (wallet.startsWith("email:")) await ensureEmailPaperUser(wallet);
        const overview = await getBotUserOverview(wallet);
        return json({ ...overview, accountType: wallet.startsWith("email:") ? "email-paper" : "wallet-paper" });
      }
      if (req.method === "POST" && url.pathname === "/api/bots/preferences") {
        const wallet = await authenticateBotUser(req);
        if (wallet.startsWith("email:")) await ensureEmailPaperUser(wallet);
        const body = await readJson(req);
        return json({ ok: true, account: await saveBotUserPreferences(wallet, body) });
      }

      if (req.method === "POST" && url.pathname === "/api/bots/paper/buy") {
        const wallet = await authenticateBotUser(req);
        if (wallet.startsWith("email:")) await ensureEmailPaperUser(wallet);
        const body = await readJson(req);
        return json(await executeManualPaperBuy(wallet, body));
      }
      if (req.method === "POST" && url.pathname === "/api/bots/paper/sell") {
        const wallet = await authenticateBotUser(req);
        if (wallet.startsWith("email:")) await ensureEmailPaperUser(wallet);
        const body = await readJson(req);
        return json(await executeManualPaperSell(wallet, body));
      }



      if (req.method === "DELETE" && url.pathname === "/api/account/delete") {
        const token = (req.headers.get("authorization") || "").replace(/^Bearer\\s+/i, "").trim();
        if (token.length < 32 || token.length > 8192) return json({ error: "سجّل الدخول مجددًا قبل حذف الحساب." }, 401);
        const identity = await verifyNeonAccessToken(token);
        const nowSeconds = Math.floor(Date.now() / 1000);
        if (typeof identity.iat !== "number" || identity.iat > nowSeconds + 30 || nowSeconds - identity.iat > 300) {
          return json({ error: "لأمان حسابك، سجّل الدخول بكلمة المرور مجددًا ثم حاول الحذف." }, 401);
        }
        const emailIdentity = "email:" + identity.sub;
        await sql.begin(async tx => {
          // Remove only this email account's simulated trading data.
          // Wallet-based balances, deposits, withdrawals, and pool ledger records are deliberately untouched.
          await tx`DELETE FROM bot_paper_positions WHERE wallet = ${emailIdentity}`;
          await tx`DELETE FROM bot_risk_events WHERE wallet = ${emailIdentity}`;
          await tx`DELETE FROM bot_paper_accounts WHERE wallet = ${emailIdentity}`;
          await tx`DELETE FROM bot_user_preferences WHERE wallet = ${emailIdentity}`;
          const deleted = await tx`DELETE FROM neon_auth."user" WHERE id = ${identity.sub}::uuid RETURNING id`;
          if (!deleted.length) throw new Error("الحساب غير موجود أو تم حذفه بالفعل.");
        });
        return json({ ok: true, deleted: true });
      }

      if (url.pathname === "/api/account/wallet-link" && req.method === "GET") {
        const token = (req.headers.get("authorization") || "").replace(/^Bearer\s+/i, "").trim();
        const identity = await verifyNeonAccessToken(token);
        const rows = await sql`
          SELECT wallet, linked_at FROM account_wallet_links
          WHERE user_id = ${identity.sub}::uuid LIMIT 1
        `;
        return json({ linked: rows.length > 0, wallet: rows[0]?.wallet ?? null, linkedAt: rows[0]?.linked_at ?? null });
      }
      if (url.pathname === "/api/account/wallet-link" && req.method === "POST") {
        // Require BOTH the verified email JWT and a separately verified wallet-signature session.
        const token = (req.headers.get("authorization") || "").replace(/^Bearer\s+/i, "").trim();
        const identity = await verifyNeonAccessToken(token);
        const walletSession = (req.headers.get("x-wallet-session") || "").trim();
        const wallet = await authenticateWalletSessionToken(walletSession);
        await sql.begin(async tx => {
          const existing = await tx`
            SELECT user_id::text AS user_id, wallet
            FROM account_wallet_links
            WHERE user_id = ${identity.sub}::uuid OR wallet = ${wallet}
            FOR UPDATE
          `;
          if (existing.some((row: any) => String(row.user_id) !== identity.sub || String(row.wallet) !== wallet)) {
            throw new Error("هذا البريد أو عنوان المحفظة مرتبط بالفعل بحساب آخر. لم يتم تغيير أي حساب.");
          }
          if (!existing.length) {
            await tx`
              INSERT INTO account_wallet_links(user_id, wallet)
              VALUES (${identity.sub}::uuid, ${wallet})
            `;
          }
        });
        return json({ linked: true, wallet });
      }

      if(url.pathname.startsWith("/api/social/")){
        const userId=await socialAuth(req); await ensureSocialProfile(userId);
        if(req.method==="GET"&&url.pathname==="/api/social/me")return json(await socialMe(userId));
         if(req.method==="GET"&&url.pathname==="/api/social/referral")return json(await socialReferralStats(userId));
         if(req.method==="POST"&&url.pathname==="/api/social/referral/claim"){const b=await readJson(req);return json(await socialClaimReferral(userId,b.code));}
         if(req.method==="GET"&&url.pathname==="/api/social/calls")return json({incomingCalls:await socialCallInbox(userId)});
         if(req.method==="POST"&&url.pathname==="/api/social/calls"){const b=await readJson(req);return json(await socialCreateCall(userId,socialUuid(b.peerId),b.callType));}
         if(req.method==="POST"&&url.pathname==="/api/social/calls/join"){const b=await readJson(req);return json(await socialJoinCall(userId,String(b.callId||""))); }
         if(req.method==="GET"&&url.pathname==="/api/social/calls/signals"){return json(await socialCallSignalInbox(userId,String(url.searchParams.get("callId")||""),Number(url.searchParams.get("since")||0)));}
         if(req.method==="POST"&&url.pathname==="/api/social/calls/signals"){const b=await readJson(req);return json(await socialCallSignal(userId,String(b.callId||""),b.signalType,b.payload));}
         if(req.method==="POST"&&url.pathname==="/api/social/calls/end"){const b=await readJson(req);return json(await socialEndCall(userId,String(b.callId||"")));}
        if(req.method==="GET"&&url.pathname==="/api/social/notifications")return json({notifications:await socialNotifications(userId)});
        if(req.method==="POST"&&url.pathname==="/api/social/notifications/read")return json(await socialMarkNotificationsRead(userId));
        if(req.method==="GET"&&url.pathname==="/api/social/search")return json({users:await socialSearch(userId,url.searchParams.get("q")||"")});
        if(req.method==="PATCH"&&url.pathname==="/api/social/profile"){
          const b=await readJson(req),name=typeof b.displayName==="string"?b.displayName.trim():"",bio=typeof b.bio==="string"?b.bio.trim():"",username=typeof b.username==="string"?b.username.trim().toLowerCase():"";
          if(name.length<1||name.length>60||bio.length>280)throw new Error("الاسم من 1 إلى 60 حرفًا والنبذة حتى 280 حرفًا.");
          if(username&&!/^[a-z0-9_]{3,24}$/.test(username))throw new Error("اسم المستخدم يجب أن يكون من 3 إلى 24 حرفًا، ويحتوي على أحرف إنجليزية صغيرة أو أرقام أو شرطة سفلية فقط.");
          if(username){const duplicate=await sql.unsafe("SELECT 1 FROM social_profiles WHERE username=$1 AND user_id<>$2::uuid LIMIT 1",[username,userId]);if(duplicate.length)throw new Error("اسم المستخدم مستخدم بالفعل. اختر اسمًا آخر.");}
          const rows=await sql.unsafe("UPDATE social_profiles SET username=COALESCE(NULLIF($2,''),username),display_name=$3,bio=$4,updated_at=NOW() WHERE user_id=$1::uuid RETURNING user_id,username,display_name,bio",[userId,username,name,bio]);
          if(!rows.length)throw new Error("تعذر العثور على ملفك الشخصي.");return json({profile:rows[0]});
        }
        if(req.method==="POST"&&url.pathname==="/api/social/friend-request"){const b=await readJson(req);return json(await socialFriendRequest(userId,socialUuid(b.userId)));}
        if(req.method==="POST"&&url.pathname==="/api/social/friend-request/respond"){const b=await readJson(req);if(typeof b.accept!=="boolean")throw new Error("اختر قبول الطلب أو رفضه.");return json(await socialRespond(userId,String(b.requestId||""),b.accept));}
        if(req.method==="GET"&&url.pathname==="/api/social/messages")return json({messages:await socialMessages(userId,socialUuid(url.searchParams.get("with")))});
        if(req.method==="POST"&&url.pathname==="/api/social/messages"){const b=await readJson(req);return json({message:await socialSendMessage(userId,socialUuid(b.recipientId),b.content)});}
        if(req.method==="POST"&&url.pathname==="/api/social/block"){
          const b=await readJson(req),target=socialUuid(b.userId);if(target===userId)throw new Error("لا يمكنك حظر نفسك.");
          await sql.begin(async tx=>{const low=userId<target?userId:target,high=userId<target?target:userId;await tx.unsafe("INSERT INTO social_blocks(blocker_id,blocked_id) VALUES($1::uuid,$2::uuid) ON CONFLICT DO NOTHING",[userId,target]);await tx.unsafe("DELETE FROM social_friendships WHERE user_low=$1::uuid AND user_high=$2::uuid",[low,high]);await tx.unsafe("UPDATE social_friend_requests SET status='rejected',updated_at=NOW() WHERE status='pending' AND ((requester_id=$1::uuid AND recipient_id=$2::uuid) OR (requester_id=$2::uuid AND recipient_id=$1::uuid))",[userId,target]);});
          return json({ok:true});
        }
        if(req.method==="POST"&&url.pathname==="/api/social/report"){
          const b=await readJson(req),target=socialUuid(b.userId),reason=typeof b.reason==="string"?b.reason.trim():"";
          if(target===userId||reason.length<5||reason.length>1000)throw new Error("سبب الإبلاغ يجب أن يكون بين 5 و1000 حرف.");
          await sql.unsafe("INSERT INTO social_reports(reporter_id,reported_id,reason) VALUES($1::uuid,$2::uuid,$3)",[userId,target,reason]);return json({ok:true});
        }
        return json({error:"المسار الاجتماعي غير موجود."},404);
      }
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
      if (req.method === "GET" && url.pathname === "/api/bonus/me") {
        const wallet = await authenticate(req);
        const rows = await sql`
          SELECT total_contributed_lamports, available_lamports, allocated_lamports,
            realized_profit_lamports, realized_loss_lamports, withdrawal_count
          FROM pool_bonus_accounts WHERE customer_wallet = ${wallet} LIMIT 1
        `;
        const row = rows[0] || {};
        return json({
          ownership: "platform",
          customerEntitlement: "realized_profit_only",
          principalWithdrawable: false,
          cumulativeBonusSol: formatLamports(BigInt(row.total_contributed_lamports || 0)),
          availableBonusPrincipalSol: formatLamports(BigInt(row.available_lamports || 0)),
          allocatedBonusPrincipalSol: formatLamports(BigInt(row.allocated_lamports || 0)),
          realizedProfitEarnedSol: formatLamports(BigInt(row.realized_profit_lamports || 0)),
          realizedLossAbsorbedByBonusSol: formatLamports(BigInt(row.realized_loss_lamports || 0)),
          withdrawalCount: Number(row.withdrawal_count || 0),
        });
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