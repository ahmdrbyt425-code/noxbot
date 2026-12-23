-- Durable runtime data for the main Noxbot engine.
-- The application bootstrap also creates these tables idempotently.

CREATE TABLE IF NOT EXISTS noxbot_runtime_state (
  state_key TEXT PRIMARY KEY,
  payload JSONB NOT NULL,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS noxbot_admin_settings (
  singleton BOOLEAN PRIMARY KEY DEFAULT TRUE CHECK (singleton),
  settings JSONB NOT NULL,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS noxbot_market_candles (
  timeframe_minutes INTEGER NOT NULL CHECK (timeframe_minutes IN (1,5,15,60)),
  candle_time BIGINT NOT NULL,
  open_price NUMERIC(30,12) NOT NULL CHECK (open_price > 0),
  high_price NUMERIC(30,12) NOT NULL CHECK (high_price > 0),
  low_price NUMERIC(30,12) NOT NULL CHECK (low_price > 0),
  close_price NUMERIC(30,12) NOT NULL CHECK (close_price > 0),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  PRIMARY KEY (timeframe_minutes, candle_time),
  CHECK (high_price >= low_price)
);

CREATE INDEX IF NOT EXISTS noxbot_market_candles_time_idx
  ON noxbot_market_candles(candle_time DESC);

CREATE TABLE IF NOT EXISTS noxbot_runtime_events (
  event_id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  event_type TEXT NOT NULL,
  message TEXT NOT NULL,
  payload JSONB NOT NULL DEFAULT '{}'::JSONB,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS noxbot_runtime_events_type_created_idx
  ON noxbot_runtime_events(event_type, created_at DESC);
