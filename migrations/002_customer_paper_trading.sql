-- Per-customer paper-trading schema.
-- Safe to apply repeatedly; the service also bootstraps these tables on startup.

CREATE TABLE IF NOT EXISTS bot_user_preferences (
  wallet TEXT PRIMARY KEY,
  enabled_bots TEXT[] NOT NULL DEFAULT ARRAY['volatility','momentum','scalper','breakout','meme']::TEXT[],
  manual_token_addresses TEXT[] NOT NULL DEFAULT ARRAY[]::TEXT[],
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS bot_paper_accounts (
  wallet TEXT NOT NULL,
  bot_id TEXT NOT NULL CHECK (bot_id IN ('volatility','momentum','scalper','breakout','meme')),
  starting_balance_usdc NUMERIC(20,8) NOT NULL DEFAULT 10000 CHECK (starting_balance_usdc >= 0),
  cash_balance_usdc NUMERIC(20,8) NOT NULL DEFAULT 10000 CHECK (cash_balance_usdc >= 0),
  realized_pnl_usdc NUMERIC(20,8) NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  PRIMARY KEY (wallet, bot_id)
);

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
);

CREATE TABLE IF NOT EXISTS bot_risk_events (
  event_id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  wallet TEXT,
  bot_id TEXT,
  event_type TEXT NOT NULL,
  details JSONB NOT NULL DEFAULT '{}'::JSONB,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE UNIQUE INDEX IF NOT EXISTS bot_paper_one_open_position_idx
  ON bot_paper_positions(wallet, bot_id, token_address) WHERE status = 'open';
CREATE INDEX IF NOT EXISTS bot_paper_positions_open_idx
  ON bot_paper_positions(status, bot_id) WHERE status = 'open';
CREATE INDEX IF NOT EXISTS bot_paper_positions_wallet_opened_idx
  ON bot_paper_positions(wallet, opened_at DESC);
CREATE INDEX IF NOT EXISTS bot_risk_events_created_idx
  ON bot_risk_events(created_at DESC);
