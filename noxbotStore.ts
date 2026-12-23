import postgres from "npm:postgres@3.4.5";

export interface StoredCandle {
  time: number;
  open: number;
  high: number;
  low: number;
  close: number;
}

export interface StoredRuntimeEvent {
  eventType: string;
  message: string;
  payload?: Record<string, unknown>;
  createdAt?: string;
}

let db: ReturnType<typeof postgres> | null = null;
let initialized = false;

function database() {
  if (!db || !initialized) throw new Error("Noxbot persistent storage is not initialized.");
  return db;
}

function toJsonValue(value: unknown): any {
  const serialized = JSON.stringify(value);
  if (serialized === undefined) throw new Error("Value cannot be serialized as JSON.");
  return JSON.parse(serialized);
}

export async function initializeNoxbotStore(): Promise<void> {
  const url = (Deno.env.get("DATABASE_URL") || "").trim();
  if (!url) throw new Error("DATABASE_URL is required; Noxbot will not silently fall back to RAM-only storage.");
  if (initialized) return;
  const client = postgres(url, {
    ssl: "require",
    max: 4,
    idle_timeout: 20,
    connect_timeout: 10,
    prepare: false
  });
  try {
    await client`SELECT 1 AS ready`;
    await client`
      CREATE TABLE IF NOT EXISTS noxbot_runtime_state (
        state_key TEXT PRIMARY KEY,
        payload JSONB NOT NULL,
        updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      )
    `;
    await client`
      CREATE TABLE IF NOT EXISTS noxbot_admin_settings (
        singleton BOOLEAN PRIMARY KEY DEFAULT TRUE CHECK (singleton),
        settings JSONB NOT NULL,
        updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      )
    `;
    await client`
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
      )
    `;
    await client`
      CREATE INDEX IF NOT EXISTS noxbot_market_candles_time_idx
      ON noxbot_market_candles(candle_time DESC)
    `;
    await client`
      CREATE TABLE IF NOT EXISTS noxbot_runtime_events (
        event_id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
        event_type TEXT NOT NULL,
        message TEXT NOT NULL,
        payload JSONB NOT NULL DEFAULT '{}'::JSONB,
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      )
    `;
    await client`
      CREATE INDEX IF NOT EXISTS noxbot_runtime_events_type_created_idx
      ON noxbot_runtime_events(event_type, created_at DESC)
    `;
    db = client;
    initialized = true;
  } catch (error) {
    await client.end({ timeout: 2 }).catch(() => {});
    throw error;
  }
}

export async function loadCandles(timeframeMinutes: number, limit = 200): Promise<StoredCandle[]> {
  const rows = await database()`
    SELECT candle_time, open_price, high_price, low_price, close_price
    FROM noxbot_market_candles
    WHERE timeframe_minutes = ${timeframeMinutes}
    ORDER BY candle_time DESC
    LIMIT ${Math.max(1, Math.min(1000, Math.floor(limit)))}
  `;
  return rows.reverse().map((row: any) => ({
    time: Number(row.candle_time),
    open: Number(row.open_price),
    high: Number(row.high_price),
    low: Number(row.low_price),
    close: Number(row.close_price)
  })).filter((candle: StoredCandle) =>
    Number.isFinite(candle.time) && candle.time > 0 &&
    [candle.open, candle.high, candle.low, candle.close].every(value => Number.isFinite(value) && value > 0)
  );
}

export async function saveCandles(timeframeMinutes: number, candles: StoredCandle[]): Promise<void> {
  if (![1, 5, 15, 60].includes(timeframeMinutes) || !candles.length) return;
  const records = candles.slice(-1000).filter(candle =>
    Number.isFinite(candle.time) && candle.time > 0 &&
    [candle.open, candle.high, candle.low, candle.close].every(value => Number.isFinite(value) && value > 0)
  ).map(candle => ({
    timeframe_minutes: timeframeMinutes,
    candle_time: Math.floor(candle.time),
    open_price: candle.open,
    high_price: candle.high,
    low_price: candle.low,
    close_price: candle.close
  }));
  if (!records.length) return;
  const client = database();
  await client`
    INSERT INTO noxbot_market_candles
      (timeframe_minutes, candle_time, open_price, high_price, low_price, close_price)
    SELECT x.timeframe_minutes, x.candle_time, x.open_price, x.high_price, x.low_price, x.close_price
    FROM jsonb_to_recordset(${client.json(records)}) AS x(
      timeframe_minutes INTEGER,
      candle_time BIGINT,
      open_price NUMERIC,
      high_price NUMERIC,
      low_price NUMERIC,
      close_price NUMERIC
    )
    ON CONFLICT (timeframe_minutes, candle_time) DO UPDATE SET
      open_price = EXCLUDED.open_price,
      high_price = EXCLUDED.high_price,
      low_price = EXCLUDED.low_price,
      close_price = EXCLUDED.close_price,
      updated_at = NOW()
  `;
}

export async function loadRuntimeState<T extends Record<string, unknown>>(stateKey: string): Promise<T | null> {
  const rows = await database()`
    SELECT payload FROM noxbot_runtime_state WHERE state_key = ${stateKey} LIMIT 1
  `;
  return rows[0]?.payload ? rows[0].payload as T : null;
}

export async function saveRuntimeState(stateKey: string, payload: Record<string, unknown>): Promise<void> {
  await database()`
    INSERT INTO noxbot_runtime_state(state_key, payload, updated_at)
    VALUES (${stateKey}, ${database().json(toJsonValue(payload))}, NOW())
    ON CONFLICT(state_key) DO UPDATE SET payload = EXCLUDED.payload, updated_at = NOW()
  `;
}

export async function loadAdminSettings<T extends Record<string, unknown>>(): Promise<T | null> {
  const rows = await database()`SELECT settings FROM noxbot_admin_settings WHERE singleton = TRUE LIMIT 1`;
  return rows[0]?.settings ? rows[0].settings as T : null;
}

export async function saveAdminSettings(settings: Record<string, unknown>): Promise<void> {
  await database()`
    INSERT INTO noxbot_admin_settings(singleton, settings, updated_at)
    VALUES (TRUE, ${database().json(toJsonValue(settings))}, NOW())
    ON CONFLICT(singleton) DO UPDATE SET settings = EXCLUDED.settings, updated_at = NOW()
  `;
}

export async function saveRuntimeEvent(event: StoredRuntimeEvent): Promise<void> {
  const safeMessage = event.message.slice(0, 2000)
    .replace(/\b[1-9A-HJ-NP-Za-km-z]{32,90}\b/g, "[REDACTED_ADDRESS_OR_SIGNATURE]")
    .replace(/(api[_-]?key|secret|private[_-]?key|password|token)\s*[:=]\s*[^\s,;]+/gi, "$1=[REDACTED]");
  await database()`
    INSERT INTO noxbot_runtime_events(event_type, message, payload)
    VALUES (${event.eventType.slice(0, 80)}, ${safeMessage}, ${database().json(toJsonValue(event.payload || {}))})
  `;
}

export async function loadRuntimeEvents(eventType: string, limit = 120): Promise<StoredRuntimeEvent[]> {
  const rows = await database()`
    SELECT event_type, message, payload, created_at
    FROM noxbot_runtime_events
    WHERE event_type = ${eventType}
    ORDER BY created_at DESC
    LIMIT ${Math.max(1, Math.min(500, Math.floor(limit)))}
  `;
  return rows.reverse().map((row: any) => ({
    eventType: String(row.event_type),
    message: String(row.message),
    payload: row.payload || {},
    createdAt: new Date(row.created_at).toISOString()
  }));
}

export function isNoxbotStoreReady(): boolean {
  return initialized;
}

export async function closeNoxbotStore(): Promise<void> {
  if (db) await db.end({ timeout: 5 });
  db = null;
  initialized = false;
}
