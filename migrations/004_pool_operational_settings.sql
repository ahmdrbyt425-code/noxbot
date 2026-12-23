-- Persistent administrator controls for collective-pool operations.
-- The database defaults are deliberately OFF; independent Render environment
-- gates must also permit each money-moving capability.

CREATE TABLE IF NOT EXISTS pool_operational_settings (
  singleton BOOLEAN PRIMARY KEY DEFAULT TRUE CHECK (singleton),
  deposits_enabled BOOLEAN NOT NULL DEFAULT FALSE,
  withdrawals_enabled BOOLEAN NOT NULL DEFAULT FALSE,
  trading_enabled BOOLEAN NOT NULL DEFAULT FALSE,
  updated_by TEXT,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

INSERT INTO pool_operational_settings(singleton, deposits_enabled, withdrawals_enabled, trading_enabled)
VALUES (TRUE, FALSE, FALSE, FALSE)
ON CONFLICT(singleton) DO NOTHING;
