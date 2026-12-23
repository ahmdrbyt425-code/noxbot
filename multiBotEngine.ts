export type BotId = "volatility" | "momentum" | "scalper" | "breakout" | "meme";

export const BOT_CATALOG = [
  { id: "volatility", name: "Noxbot Volatility Hunter", strategy: "High-volatility moves", risk: "Very high", description: "Finds unusually large short-term price moves with minimum liquidity and volume filters." },
  { id: "momentum", name: "Noxbot Momentum", strategy: "Momentum continuation", risk: "High", description: "Ranks assets with positive short- and medium-term momentum." },
  { id: "scalper", name: "Noxbot Scalper", strategy: "Short-horizon activity", risk: "High", description: "Finds liquid, actively traded pools with frequent short-term movement." },
  { id: "breakout", name: "Noxbot Breakout", strategy: "Breakout watchlist", risk: "Very high", description: "Watches strong hourly moves supported by broader positive momentum." },
  { id: "meme", name: "Noxbot Meme Scanner", strategy: "New and trending meme assets", risk: "Extreme", description: "Surfaces young or trending pools; token legitimacy and rug-pull risk are not guaranteed." }
] as const;

type BotSettings = {
  operationMode: "hybrid";
  coinMode: "both";
  customerChoice: true;
  enabledBots: BotId[];
};

const settings: BotSettings = {
  operationMode: "hybrid",
  coinMode: "both",
  customerChoice: true,
  enabledBots: ["volatility", "momentum", "scalper", "breakout", "meme"]
};

type MarketPool = {
  name: string;
  address: string;
  price: number;
  change1h: number;
  change6h: number;
  change24h: number;
  volume1h: number;
  volume24h: number;
  liquidity: number;
  createdAt: string | null;
  ageHours: number | null;
};

let cachedPools: MarketPool[] = [];
let cacheUpdatedAt = 0;
let scanRetryAfter = 0;
let lastScannerError = "";
let scannerProvider = "GeckoTerminal";
let scannerFallbackReason = "";
let fallbackRetryAfter = 0;
let scanInFlight: Promise<MarketPool[]> | null = null;

function numeric(value: unknown): number {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : 0;
}

function poolAgeHours(createdAt: unknown): number | null {
  if (typeof createdAt !== "string") return null;
  const time = Date.parse(createdAt);
  return Number.isFinite(time) ? Math.max(0, (Date.now() - time) / 3600000) : null;
}

async function fetchDexScreenerDiscoveryPools(): Promise<MarketPool[]> {
  if (Date.now() < fallbackRetryAfter && cachedPools.length) return cachedPools;
  const endpoints = [
    "https://api.dexscreener.com/token-boosts/top/v1",
    "https://api.dexscreener.com/token-boosts/latest/v1",
    "https://api.dexscreener.com/token-profiles/latest/v1"
  ];
  let addresses: string[] = [];
  let lastError = "";
  for (const endpoint of endpoints) {
    try {
      const response = await fetch(endpoint, {
        headers: { "Accept": "application/json" },
        signal: AbortSignal.timeout(10000)
      });
      if (!response.ok) {
        lastError = `DexScreener HTTP ${response.status}`;
        continue;
      }
      const rows = await response.json();
      addresses = [...new Set((Array.isArray(rows) ? rows : [])
        .filter((row: any) => row?.chainId === "solana" && typeof row?.tokenAddress === "string")
        .map((row: any) => String(row.tokenAddress))
        .filter((address: string) => /^[1-9A-HJ-NP-Za-km-z]{32,44}$/.test(address)))].slice(0, 30);
      if (addresses.length) break;
    } catch (error) {
      lastError = error instanceof Error ? error.message : "DexScreener discovery failed";
    }
  }
  if (!addresses.length) {
    fallbackRetryAfter = Date.now() + 60000;
    if (lastError) throw new Error(lastError);
    return [];
  }
  const pools = await fetchManualPools(addresses);
  const qualified = pools
    .filter(pool => pool.liquidity >= 25000 && pool.volume1h >= 5000)
    .sort((a, b) => b.volume1h / Math.max(1, b.liquidity) - a.volume1h / Math.max(1, a.liquidity));
  fallbackRetryAfter = Date.now() + 60000;
  return qualified;
}
async function fetchTrendingPools(): Promise<MarketPool[]> {
  if (Date.now() - cacheUpdatedAt < 60000 && cachedPools.length) return cachedPools;
  if (scanInFlight) return await scanInFlight;

  scanInFlight = (async () => {
    if (Date.now() < scanRetryAfter) {
      if (cachedPools.length) return cachedPools;
      const fallback = await fetchDexScreenerDiscoveryPools();
      if (fallback.length) {
        cachedPools = fallback;
        cacheUpdatedAt = Date.now();
        scannerProvider = "DexScreener fallback";
        return fallback;
      }
      throw new Error(lastScannerError || "Market scanner is cooling down after a rate limit.");
    }

    const response = await fetch("https://api.geckoterminal.com/api/v2/networks/solana/trending_pools?page=1", {
      headers: { "Accept": "application/json" },
      signal: AbortSignal.timeout(10000)
    });
    if (!response.ok) {
      lastScannerError = `GeckoTerminal HTTP ${response.status}`;
      if (response.status === 429) scanRetryAfter = Date.now() + 120000;
      if (cachedPools.length) return cachedPools;
      const fallback = await fetchDexScreenerDiscoveryPools();
      if (fallback.length) {
        cachedPools = fallback;
        cacheUpdatedAt = Date.now();
        scannerProvider = "DexScreener fallback";
        scannerFallbackReason = lastScannerError;
        return fallback;
      }
      throw new Error(`${lastScannerError}; DexScreener fallback returned no qualifying Solana pools.`);
    }
    const payload = await response.json();
    const rows = Array.isArray(payload?.data) ? payload.data : [];
    const parsed = rows.map((row: any): MarketPool | null => {
      const a = row?.attributes ?? {};
      const relationships = row?.relationships ?? {};
      const base = relationships?.base_token?.data?.id ?? "";
      const address = typeof base === "string" ? base.split("_").pop() : "";
      const change = a.price_change_percentage ?? {};
      const volume = a.volume_usd ?? {};
      const liquidity = numeric(a.reserve_in_usd);
      const price = numeric(a.base_token_price_usd);
      if (!address || !price || liquidity <= 0) return null;
      const createdAt = typeof a.pool_created_at === "string" ? a.pool_created_at : null;
      return {
        name: String(a.name ?? address).slice(0, 100),
        address,
        price,
        change1h: numeric(change.h1),
        change6h: numeric(change.h6),
        change24h: numeric(change.h24),
        volume1h: numeric(volume.h1),
        volume24h: numeric(volume.h24),
        liquidity,
        createdAt,
        ageHours: poolAgeHours(createdAt)
      };
    }).filter((pool: MarketPool | null): pool is MarketPool => Boolean(pool))
      .filter((pool: MarketPool) => pool.liquidity >= 25000 && pool.volume1h >= 5000)
      .sort((a: MarketPool, b: MarketPool) => b.volume1h / Math.max(1, b.liquidity) - a.volume1h / Math.max(1, a.liquidity));

    cachedPools = parsed;
    cacheUpdatedAt = Date.now();
    scanRetryAfter = 0;
    lastScannerError = "";
    scannerProvider = "GeckoTerminal";
    scannerFallbackReason = "";
    return parsed;
  })();

  try {
    return await scanInFlight;
  } finally {
    scanInFlight = null;
  }
}

export async function fetchManualPools(addresses: string[]): Promise<MarketPool[]> {
  const valid = [...new Set(addresses)]
    .filter(address => /^[1-9A-HJ-NP-Za-km-z]{32,44}$/.test(address))
    .slice(0, 10);
  if (!valid.length) return [];
  const response = await fetch("https://api.dexscreener.com/latest/dex/tokens/" + valid.join(","), {
    headers: { "Accept": "application/json" },
    signal: AbortSignal.timeout(10000)
  });
  if (!response.ok) throw new Error(`Manual token scanner HTTP ${response.status}`);
  const payload = await response.json();
  const pairs = Array.isArray(payload?.pairs) ? payload.pairs : [];
  return pairs.filter((pair: any) => pair?.chainId === "solana")
    .map((pair: any): MarketPool | null => {
      const address = String(pair?.baseToken?.address ?? "");
      const liquidity = numeric(pair?.liquidity?.usd);
      const price = numeric(pair?.priceUsd);
      if (!address || !price || liquidity <= 0) return null;
      const createdAt = numeric(pair?.pairCreatedAt) > 0 ? new Date(numeric(pair.pairCreatedAt)).toISOString() : null;
      return {
        name: String(pair?.baseToken?.name ?? address).slice(0, 100),
        address,
        price,
        change1h: numeric(pair?.priceChange?.h1),
        change6h: numeric(pair?.priceChange?.h6),
        change24h: numeric(pair?.priceChange?.h24),
        volume1h: numeric(pair?.volume?.h1),
        volume24h: numeric(pair?.volume?.h24),
        liquidity,
        createdAt,
        ageHours: poolAgeHours(createdAt)
      };
    }).filter((pool: MarketPool | null): pool is MarketPool => Boolean(pool))
    .filter((pool: MarketPool) => pool.liquidity >= 1000)
    .sort((a: MarketPool, b: MarketPool) => b.liquidity - a.liquidity);
}

export async function getTokenPriceMap(addresses: string[]): Promise<Map<string, number>> {
  const valid = [...new Set(addresses)].filter(address => /^[1-9A-HJ-NP-Za-km-z]{32,44}$/.test(address)).slice(0, 300);
  const prices = new Map<string, number>();
  for (let offset = 0; offset < valid.length; offset += 30) {
    const batch = valid.slice(offset, offset + 30);
    try {
      const response = await fetch("https://api.dexscreener.com/latest/dex/tokens/" + batch.join(","), {
        headers: { "Accept": "application/json" },
        signal: AbortSignal.timeout(8000)
      });
      if (!response.ok) continue;
      const payload = await response.json();
      const pairs = Array.isArray(payload?.pairs) ? payload.pairs : [];
      for (const pair of pairs) {
        if (pair?.chainId !== "solana") continue;
        const address = String(pair?.baseToken?.address ?? "");
        const price = numeric(pair?.priceUsd);
        if (!address || price <= 0) continue;
        const current = prices.get(address);
        const liquidity = numeric(pair?.liquidity?.usd);
        if (current === undefined || liquidity > 0) prices.set(address, price);
      }
    } catch {
      // A failed price batch must never create a synthetic exit or an order.
    }
  }
  return prices;
}

function rankForBot(id: BotId, pool: MarketPool): number {
  const activity = Math.min(40, (pool.volume1h / Math.max(pool.liquidity, 1)) * 100);
  if (id === "volatility") return Math.abs(pool.change1h) >= 4 ? Math.min(100, 45 + Math.abs(pool.change1h) * 3 + activity / 3) : 0;
  if (id === "momentum") return pool.change1h >= 2 && pool.change6h > 0 ? Math.min(100, 40 + pool.change1h * 4 + Math.max(0, pool.change6h)) : 0;
  if (id === "scalper") return pool.liquidity >= 100000 && pool.volume1h / Math.max(pool.liquidity, 1) >= 0.08 ? Math.min(100, 45 + activity) : 0;
  if (id === "breakout") return pool.change1h >= 3 && pool.change6h > 0 && pool.change24h > -5 ? Math.min(100, 45 + pool.change1h * 3 + activity / 3) : 0;
  const isYoung = pool.ageHours !== null && pool.ageHours <= 24 * 14;
  const nameLooksMeme = /meme|doge|inu|pepe|cat|bonk/i.test(pool.name);
  return (isYoung || nameLooksMeme) && pool.volume1h >= 10000 ? Math.min(100, 35 + activity + Math.min(20, Math.abs(pool.change1h))) : 0;
}

export async function getMultiBotSnapshot(manualTokenAddresses: string[] = []) {
  const snapshotStartedAt = performance.now();
  let pools: MarketPool[] = [];
  let scannerError: string | null = null;
  try {
    const [trending, manual] = await Promise.all([
      fetchTrendingPools(),
      fetchManualPools(manualTokenAddresses).catch(() => [])
    ]);
    const combined = new Map<string, MarketPool>();
    for (const pool of [...trending, ...manual]) {
      const key = pool.address.toLowerCase();
      const current = combined.get(key);
      if (!current || pool.liquidity > current.liquidity) combined.set(key, pool);
    }
    pools = [...combined.values()];
  } catch (error) {
    scannerError = error instanceof Error ? error.message : "Market scanner unavailable";
  }

  const marketFetchDurationMs = Number((performance.now() - snapshotStartedAt).toFixed(2));
  const analysisStartedAt = performance.now();
  const bots = await Promise.all(BOT_CATALOG.map(async bot => {
    const botStartedAt = performance.now();
    const enabled = settings.enabledBots.includes(bot.id);
    const candidates = enabled ? pools
      .map(pool => ({ ...pool, score: Math.round(rankForBot(bot.id, pool)) }))
      .filter(pool => pool.score >= 45)
      .sort((a, b) => b.score - a.score)
      .slice(0, 5)
      .map(pool => ({
        name: pool.name,
        address: pool.address,
        price: pool.price,
        change1h: Number(pool.change1h.toFixed(2)),
        change24h: Number(pool.change24h.toFixed(2)),
        volume1h: Math.round(pool.volume1h),
        liquidity: Math.round(pool.liquidity),
        score: pool.score,
        ageHours: pool.ageHours === null ? null : Math.round(pool.ageHours)
      })) : [];
    return { ...bot, enabled, mode: "paper-signals", candidates, analysisDurationMs: Number((performance.now() - botStartedAt).toFixed(2)) };
  }));
  const strategyAnalysisDurationMs = Number((performance.now() - analysisStartedAt).toFixed(2));

  const consensusByAddress = new Map<string, { candidate: any; botIds: BotId[]; totalScore: number; maxScore: number }>();
  for (const bot of bots) {
    if (!bot.enabled) continue;
    for (const candidate of bot.candidates) {
      const key = String(candidate.address).toLowerCase();
      const current = consensusByAddress.get(key);
      if (!current) consensusByAddress.set(key, { candidate, botIds: [bot.id], totalScore: candidate.score, maxScore: candidate.score });
      else {
        current.botIds.push(bot.id);
        current.totalScore += candidate.score;
        if (candidate.score > current.maxScore) { current.maxScore = candidate.score; current.candidate = candidate; }
      }
    }
  }
  const consensus = [...consensusByAddress.values()].map(item => ({
    ...item.candidate,
    supportingBots: item.botIds,
    agreementCount: item.botIds.length,
    consensusScore: Math.min(100, Math.round(item.maxScore + (item.botIds.length - 1) * 5)),
    combinedScore: item.totalScore
  })).sort((a, b) => b.agreementCount - a.agreementCount || b.consensusScore - a.consensusScore || b.combinedScore - a.combinedScore);

  return {
    settings: { ...settings, enabledBots: [...settings.enabledBots] },
    bots,
    consensus,
    scanner: {
      provider: scannerProvider,
      warning: scannerFallbackReason || null,
      available: !scannerError && pools.length > 0,
      error: scannerError,
      marketPools: pools.length,
      manualTokens: [...new Set(manualTokenAddresses)].filter(address => /^[1-9A-HJ-NP-Za-km-z]{32,44}$/.test(address)).slice(0, 10),
      updatedAt: cacheUpdatedAt ? new Date(cacheUpdatedAt).toISOString() : null,
      cacheAgeMs: cacheUpdatedAt ? Math.max(0, Date.now() - cacheUpdatedAt) : null
    },
    performance: {
      marketFetchDurationMs,
      strategyAnalysisDurationMs,
      totalDurationMs: Number((performance.now() - snapshotStartedAt).toFixed(2)),
      timingUnit: "ms",
      measuredAt: new Date().toISOString()
    },
    execution: {
      mode: "paper-only",
      paperTradingEnabled: true,
      liveTradingEnabled: false,
      message: "The five strategies provide signals to the central paper-trading coordinator. Customer positions and balances are simulated and isolated; no live orders or on-chain transactions are submitted."
    }
  };
}

export function updateMultiBotSettings(input: unknown) {
  if (!input || typeof input !== "object") throw new Error("Invalid multi-bot settings");
  const body = input as Record<string, unknown>;
  if (body.operationMode !== undefined && body.operationMode !== "hybrid") throw new Error("Only hybrid mode is currently supported.");
  if (body.coinMode !== undefined && body.coinMode !== "both") throw new Error("Automatic and manual coin selection are enabled together.");
  if (body.customerChoice !== undefined && body.customerChoice !== true) throw new Error("Customer bot selection remains enabled.");
  if (body.enabledBots !== undefined) {
    if (!Array.isArray(body.enabledBots) || body.enabledBots.some(id => !BOT_CATALOG.some(bot => bot.id === id))) {
      throw new Error("Invalid bot selection.");
    }
    settings.enabledBots = [...new Set(body.enabledBots as BotId[])];
  }
  settings.operationMode = "hybrid";
  settings.coinMode = "both";
  settings.customerChoice = true;
  return { ...settings, enabledBots: [...settings.enabledBots] };
}
