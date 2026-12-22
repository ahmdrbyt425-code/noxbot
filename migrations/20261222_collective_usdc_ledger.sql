-- Noxbot collective USDC ledger (additive migration; apply after review).
-- Amounts are stored as integer USDC base units (1 USDC = 1,000,000 units).
CREATE TABLE IF NOT EXISTS pool_usdc_accounts (
  wallet TEXT PRIMARY KEY REFERENCES pool_participants(wallet),
  available_units BIGINT NOT NULL DEFAULT 0 CHECK (available_units >= 0),
  allocated_units BIGINT NOT NULL DEFAULT 0 CHECK (allocated_units >= 0),
  total_deposited_units BIGINT NOT NULL DEFAULT 0 CHECK (total_deposited_units >= 0),
  total_withdrawn_units BIGINT NOT NULL DEFAULT 0 CHECK (total_withdrawn_units >= 0),
  net_profit_units BIGINT NOT NULL DEFAULT 0,
  joined_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS pool_usdc_ledger (
  id BIGSERIAL PRIMARY KEY,
  wallet TEXT NOT NULL REFERENCES pool_participants(wallet),
  entry_type TEXT NOT NULL CHECK (entry_type IN (
    'deposit', 'withdrawal_reserve', 'withdrawal_confirmed',
    'trade_allocate', 'trade_settlement', 'trade_cancel', 'conversion'
  )),
  amount_units BIGINT NOT NULL CHECK (amount_units <> 0),
  reference TEXT NOT NULL UNIQUE,
  tx_signature TEXT,
  details JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE UNIQUE INDEX IF NOT EXISTS pool_usdc_ledger_signature_unique
  ON pool_usdc_ledger(tx_signature) WHERE tx_signature IS NOT NULL;
CREATE INDEX IF NOT EXISTS pool_usdc_ledger_wallet_created_idx
  ON pool_usdc_ledger(wallet, created_at DESC);

CREATE TABLE IF NOT EXISTS pool_usdc_trades (
  trade_id TEXT PRIMARY KEY,
  token_mint TEXT NOT NULL,
  status TEXT NOT NULL CHECK (status IN (
    'reserved', 'sol_to_usdc_pending', 'buy_pending', 'open',
    'sell_pending', 'usdc_to_sol_pending', 'settled', 'cancelled', 'needs_review'
  )),
  opened_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  closed_at TIMESTAMPTZ,
  allocated_usdc_units BIGINT NOT NULL CHECK (allocated_usdc_units > 0),
  sol_input_lamports BIGINT NOT NULL DEFAULT 0 CHECK (sol_input_lamports >= 0),
  usdc_output_units BIGINT NOT NULL DEFAULT 0 CHECK (usdc_output_units >= 0),
  sol_output_lamports BIGINT NOT NULL DEFAULT 0 CHECK (sol_output_lamports >= 0),
  buy_signature TEXT UNIQUE,
  sell_signature TEXT UNIQUE,
  sol_to_usdc_signature TEXT UNIQUE,
  usdc_to_sol_signature TEXT UNIQUE,
  snapshot JSONB NOT NULL,
  settlement JSONB,
  last_error TEXT,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS pool_usdc_trades_status_idx
  ON pool_usdc_trades(status, opened_at);
