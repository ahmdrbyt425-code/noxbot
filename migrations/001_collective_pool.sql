-- Noxbot collective pool schema (idempotent).
-- Apply to the dedicated Noxbot database before starting the pool service.
CREATE TABLE IF NOT EXISTS pool_participants (
  wallet TEXT PRIMARY KEY,
  available_lamports BIGINT NOT NULL DEFAULT 0 CHECK (available_lamports >= 0),
  allocated_lamports BIGINT NOT NULL DEFAULT 0 CHECK (allocated_lamports >= 0),
  total_deposited_lamports BIGINT NOT NULL DEFAULT 0,
  total_withdrawn_lamports BIGINT NOT NULL DEFAULT 0,
  net_profit_lamports BIGINT NOT NULL DEFAULT 0,
  joined_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS pool_deposits (
  signature TEXT PRIMARY KEY,
  wallet TEXT NOT NULL REFERENCES pool_participants(wallet),
  amount_lamports BIGINT NOT NULL CHECK (amount_lamports > 0),
  confirmed_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS pool_trades (
  trade_id TEXT PRIMARY KEY,
  token_mint TEXT NOT NULL,
  opened_at TIMESTAMPTZ NOT NULL,
  closed_at TIMESTAMPTZ,
  total_invested_lamports BIGINT NOT NULL,
  snapshot JSONB NOT NULL,
  gross_pnl_lamports BIGINT,
  gas_lamports BIGINT,
  status TEXT NOT NULL CHECK (status IN ('open','closed','needs_review','cancelled')),
  other_costs_lamports BIGINT NOT NULL DEFAULT 0
);

-- Upgrade existing installations created before other_costs_lamports was added.
ALTER TABLE pool_trades
  ADD COLUMN IF NOT EXISTS other_costs_lamports BIGINT NOT NULL DEFAULT 0;

CREATE TABLE IF NOT EXISTS pool_ledger (
  id BIGSERIAL PRIMARY KEY,
  wallet TEXT NOT NULL,
  entry_type TEXT NOT NULL,
  amount_lamports BIGINT NOT NULL,
  reference TEXT NOT NULL UNIQUE,
  details JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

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
);

CREATE TABLE IF NOT EXISTS pool_auth_challenges (
  wallet TEXT PRIMARY KEY,
  nonce TEXT NOT NULL,
  expires_at TIMESTAMPTZ NOT NULL
);

CREATE TABLE IF NOT EXISTS pool_sessions (
  token_hash TEXT PRIMARY KEY,
  wallet TEXT NOT NULL,
  expires_at TIMESTAMPTZ NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS pool_ledger_wallet_created_idx
  ON pool_ledger(wallet, created_at DESC);
