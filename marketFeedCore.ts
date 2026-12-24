export interface LiveTick {
  price: number;
  time: number;
}

export interface LiveCandle {
  time: number;
  open: number;
  high: number;
  low: number;
  close: number;
}

/** Append a validated live tick and maintain bounded, second-resolution chart buffers. */
export function appendLiveMarketTick(
  ticks: LiveTick[],
  candles: LiveCandle[],
  rawPrice: number,
  now: number,
  bucketCount: number,
  options: { maxTicks?: number; maxCandles?: number; ticksPerCandle?: number } = {},
): number {
  const price = Number(rawPrice);
  if (!Number.isFinite(price) || price <= 0 || !Number.isFinite(now) || now <= 0) return bucketCount;

  const maxTicks = Math.max(1, Math.floor(options.maxTicks ?? 260));
  const maxCandles = Math.max(1, Math.floor(options.maxCandles ?? 200));
  const ticksPerCandle = Math.max(1, Math.floor(options.ticksPerCandle ?? 6));

  ticks.push({ price, time: now });
  if (ticks.length > maxTicks) ticks.splice(0, ticks.length - maxTicks);

  const last = candles[candles.length - 1];
  if (!last || bucketCount >= ticksPerCandle) {
    const open = last ? last.close : price;
    candles.push({
      time: Math.floor(now / 1000),
      open,
      high: Math.max(open, price),
      low: Math.min(open, price),
      close: price,
    });
    if (candles.length > maxCandles) candles.splice(0, candles.length - maxCandles);
    return 1;
  }

  last.high = Math.max(last.high, price);
  last.low = Math.min(last.low, price);
  last.close = price;
  return bucketCount + 1;
}
