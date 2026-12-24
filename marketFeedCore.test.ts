import { appendLiveMarketTick, type LiveCandle, type LiveTick } from "./marketFeedCore.ts";

Deno.test("records valid ticks and builds a live candle", () => {
  const ticks: LiveTick[] = [];
  const candles: LiveCandle[] = [];
  let count = 0;
  for (let i = 0; i < 6; i++) {
    count = appendLiveMarketTick(ticks, candles, 100 + i, 1_700_000_000_000 + i * 1000, count);
  }
  if (ticks.length !== 6 || candles.length !== 1) throw new Error("unexpected buffer sizes");
  if (candles[0].open !== 100 || candles[0].close !== 105 || candles[0].high !== 105 || candles[0].low !== 100) {
    throw new Error("OHLC values were not accumulated correctly");
  }
  count = appendLiveMarketTick(ticks, candles, 106, 1_700_000_006_000, count);
  const candleCountAfterNextTick: number = candles.length;
  if (candleCountAfterNextTick !== 2 || candles[1].open !== 105 || candles[1].close !== 106) {
    throw new Error("new candle was not opened after the configured tick count");
  }
});

Deno.test("rejects invalid prices and keeps buffers bounded", () => {
  const ticks: LiveTick[] = [];
  const candles: LiveCandle[] = [];
  let count = 0;
  count = appendLiveMarketTick(ticks, candles, Number.NaN, 1000, count);
  count = appendLiveMarketTick(ticks, candles, -1, 2000, count);
  if (ticks.length || candles.length || count !== 0) throw new Error("invalid price mutated the buffers");
  for (let i = 1; i <= 20; i++) {
    count = appendLiveMarketTick(ticks, candles, 10 + i, i * 1000, count, {
      maxTicks: 5, maxCandles: 2, ticksPerCandle: 2,
    });
  }
  if (ticks.length !== 5 || candles.length !== 2) throw new Error("buffer limits were not enforced");
});
