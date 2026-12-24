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
let scannerProvider = "Jupiter Tokens V2";
let scannerFallbackReason = "";
let scanInFlight: Promise<MarketPool[]> | null = null;
const JUPITER_TOKENS_API = "https://api.jup.ag/tokens/v2";
const JUPITER_API_KEY = (Deno.env.get("JUPITER_API_KEY") || "").trim();
const RAYDIUM_POOLS_API = "https://api-v3.raydium.io/pools/info/list-v2";

function numeric(value: unknown): number {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : 0;
}

function poolAgeHours(createdAt: unknown): number | null {
  if (typeof createdAt !== "string") return null;
  const time = Date.parse(createdAt);
  return Number.isFinite(time) ? Math.max(0, (Date.now() - time) / 3600000) : null;
}

function jupiterHeaders(): Record<string, string> {
  const headers: Record<string, string> = { Accept: "application/json" };
  if (JUPITER_API_KEY) headers["x-api-key"] = JUPITER_API_KEY;
  return headers;
}

let jupiterRequestQueue: Promise<void> = Promise.resolve();
let jupiterLastRequestAt = 0;

async function fetchJupiter(url: string, init: RequestInit = {}): Promise<Response> {
  const previous = jupiterRequestQueue;
  let release!: () => void;
  jupiterRequestQueue = new Promise<void>(resolve => { release = resolve; });
  await previous;
  try {
    const minimumGapMs = JUPITER_API_KEY ? 1100 : 2100;
    const waitMs = Math.max(0, minimumGapMs - (Date.now() - jupiterLastRequestAt));
    if (waitMs > 0) await new Promise(resolve => setTimeout(resolve, waitMs));
    jupiterLastRequestAt = Date.now();
    const headers = new Headers(jupiterHeaders());
    new Headers(init.headers).forEach((value, key) => headers.set(key, value));
    return await fetch(url, { ...init, headers });
  } finally {
    release();
  }
}

function mapJupiterToken(token: any): MarketPool | null {
  const address = String(token?.id ?? "");
  const price = numeric(token?.usdPrice);
  const liquidity = numeric(token?.liquidity);
  const s1 = token?.stats1h ?? {};
  const s6 = token?.stats6h ?? {};
  const s24 = token?.stats24h ?? {};
  const volume1h = numeric(s1.buyVolume) + numeric(s1.sellVolume);
  const volume24h = numeric(s24.buyVolume) + numeric(s24.sellVolume);
  const createdAt = typeof token?.firstPool?.createdAt === "string" ? token.firstPool.createdAt : null;
  if (!/^[1-9A-HJ-NP-Za-km-z]{32,44}$/.test(address) || price <= 0 || liquidity <= 0) return null;
  return {
    name: String(token?.symbol || token?.name || address).slice(0, 100),
    address,
    price,
    change1h: numeric(s1.priceChange),
    change6h: numeric(s6.priceChange),
    change24h: numeric(s24.priceChange),
    volume1h,
    volume24h,
    liquidity,
    createdAt,
    ageHours: poolAgeHours(createdAt)
  };
}

async function fetchJupiterTrendingPools(): Promise<MarketPool[]> {
  const response = await fetchJupiter(`${JUPITER_TOKENS_API}/toptrending/1h?limit=100`, {
    headers: jupiterHeaders(),
    signal: AbortSignal.timeout(10000)
  });
  if (!response.ok) throw new Error(`Jupiter Tokens API HTTP ${response.status}`);
  const payload = await response.json();
  const rows = Array.isArray(payload) ? payload : [];
  return rows.map(mapJupiterToken).filter((pool: MarketPool | null): pool is MarketPool => Boolean(pool))
    .filter(pool => pool.liquidity >= 25000 && pool.volume1h >= 5000)
    .sort((a, b) => b.volume1h / Math.max(1, b.liquidity) - a.volume1h / Math.max(1, a.liquidity));
}

async function fetchRaydiumFallbackPools(): Promise<MarketPool[]> {
  const url = new URL(RAYDIUM_POOLS_API);
  url.searchParams.set("sortField", "liquidity");
  url.searchParams.set("sortType", "desc");
  url.searchParams.set("size", "100");
  const response = await fetch(url, {
    headers: { Accept: "application/json" },
    signal: AbortSignal.timeout(10000)
  });
  if (!response.ok) throw new Error(`Raydium API HTTP ${response.status}`);
  const payload = await response.json();
  if (payload?.success === false) throw new Error(String(payload?.msg || "Raydium returned an unsuccessful response."));
  const rows = Array.isArray(payload?.data?.data) ? payload.data.data : [];
  const tokenMeta = new Map<string, any>();
  for (const row of rows) {
    for (const mint of [row?.mint1, row?.mint2]) {
      const address = typeof mint?.address === "string" ? mint.address : typeof mint === "string" ? mint : "";
      if (/^[1-9A-HJ-NP-Za-km-z]{32,44}$/.test(address)) {
        const previous = tokenMeta.get(address);
        if (!previous || numeric(row?.tvl) > previous.liquidity) {
          tokenMeta.set(address, {
            address,
            name: String(mint?.symbol || mint?.name || address),
            liquidity: numeric(row?.tvl),
            volume24h: numeric(row?.day?.volume)
          });
        }
      }
    }
  }
  const mints = [...tokenMeta.keys()].slice(0, 100);
  if (!mints.length) return [];
  const priceUrl = new URL("https://api-v3.raydium.io/mint/price");
  priceUrl.searchParams.set("mints", mints.join(","));
  const priceResponse = await fetch(priceUrl, {
    headers: { Accept: "application/json" },
    signal: AbortSignal.timeout(10000)
  });
  if (!priceResponse.ok) throw new Error(`Raydium mint price HTTP ${priceResponse.status}`);
  const pricePayload = await priceResponse.json();
  const priceData = pricePayload?.data ?? pricePayload;
  const pools: MarketPool[] = [];
  for (const [address, meta] of tokenMeta) {
    const rawPrice = priceData?.[address];
    const price = numeric(typeof rawPrice === "object" ? rawPrice?.price : rawPrice);
    if (price <= 0 || meta.liquidity < 25000) continue;
    pools.push({
      name: meta.name,
      address,
      price,
      change1h: 0,
      change6h: 0,
      change24h: 0,
      volume1h: 0,
      volume24h: meta.volume24h,
      liquidity: meta.liquidity,
      createdAt: null,
      ageHours: null
    });
  }
  return pools.sort((a, b) => b.liquidity - a.liquidity);
}

async function fetchDexScreenerPoolsByAddresses(
  tokenAddresses: string[],
  minLiquidity = 25000,
  minVolume24h = 0
): Promise<MarketPool[]> {
  const addresses = [...new Set(tokenAddresses)]
    .filter(address => /^[1-9A-HJ-NP-Za-km-z]{32,44}$/.test(address))
    .slice(0, 30);
  if (!addresses.length) return [];

  const response = await fetch("https://api.dexscreener.com/tokens/v1/solana/" + addresses.join(","), {
    headers: { Accept: "application/json" },
    signal: AbortSignal.timeout(12000)
  });
  if (!response.ok) throw new Error("DexScreener token pairs HTTP " + response.status);
  const pairs = await response.json();
  const bestByToken = new Map<string, MarketPool>();
  for (const pair of Array.isArray(pairs) ? pairs : []) {
    const address = String(pair?.baseToken?.address || "");
    if (pair?.chainId !== "solana" || !addresses.includes(address)) continue;
    const price = numeric(pair?.priceUsd);
    const liquidity = numeric(pair?.liquidity?.usd);
    const volume24h = numeric(pair?.volume?.h24);
    const volume1h = numeric(pair?.volume?.h1) || volume24h / 24;
    if (price <= 0 || liquidity < minLiquidity || volume24h < minVolume24h) continue;
    const created = numeric(pair?.pairCreatedAt);
    const candidate: MarketPool = {
      name: String(pair?.baseToken?.symbol || pair?.baseToken?.name || address).slice(0, 100),
      address,
      price,
      change1h: numeric(pair?.priceChange?.h1),
      change6h: numeric(pair?.priceChange?.h6),
      change24h: numeric(pair?.priceChange?.h24),
      volume1h,
      volume24h,
      liquidity,
      createdAt: created > 0 ? new Date(created).toISOString() : null,
      ageHours: created > 0 ? Math.max(0, (Date.now() - created) / 3600000) : null
    };
    const previous = bestByToken.get(address);
    if (!previous || candidate.liquidity > previous.liquidity) bestByToken.set(address, candidate);
  }
  return [...bestByToken.values()]
    .sort((a, b) => b.volume1h / Math.max(1, b.liquidity) - a.volume1h / Math.max(1, a.liquidity));
}

async function fetchDexScreenerFallbackPools(): Promise<MarketPool[]> {
  const sources = await Promise.allSettled([
    fetch("https://api.dexscreener.com/token-profiles/latest/v1", {
      headers: { Accept: "application/json" },
      signal: AbortSignal.timeout(10000)
    }),
    fetch("https://api.dexscreener.com/token-boosts/top/v1", {
      headers: { Accept: "application/json" },
      signal: AbortSignal.timeout(10000)
    })
  ]);
  const addresses: string[] = [];
  const sourceErrors: string[] = [];
  for (const source of sources) {
    if (source.status === "rejected") {
      sourceErrors.push(String(source.reason));
      continue;
    }
    if (!source.value.ok) {
      sourceErrors.push("DexScreener discovery HTTP " + source.value.status);
      continue;
    }
    const rows = await source.value.json();
    if (Array.isArray(rows)) {
      for (const item of rows) {
        if (item?.chainId === "solana" && typeof item?.tokenAddress === "string") addresses.push(item.tokenAddress);
      }
    }
  }
  const knownSolanaMints = [
    "So11111111111111111111111111111111111111112",
    "EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v",
    "DezXAZ8z7PnrnRJjz3wXBoRgixCa9y7YzWfL6bPZ3z8",
    "JUPyiwrYJFskUPiHa7hkeR8VUtAeFoSYbKedZNsDvCN",
    "4k3Dyjzvzp8eMZWUXbBCjEvwSkkk59S5iCNLY3QrkX6R",
    "jtojtomepa8beP8AuQc6eXt5FriJwfFMwQx2v2f9mCL"
  ];
  const unique = [...new Set([...addresses, ...knownSolanaMints])].slice(0, 30);
  if (!unique.length) throw new Error(sourceErrors.join("; ") || "DexScreener returned no Solana token addresses.");
  const pools = await fetchDexScreenerPoolsByAddresses(unique, 15000, 10000);
  if (!pools.length) throw new Error("DexScreener returned no qualifying Solana markets.");
  return pools;
}

async function fetchTrendingPools(): Promise<MarketPool[]> {
  if (Date.now() - cacheUpdatedAt < 60000 && cachedPools.length) return cachedPools;
  if (scanInFlight) return await scanInFlight;
  if (Date.now() < scanRetryAfter) {
    if (cachedPools.length) return cachedPools;
    throw new Error(lastScannerError || "Market scanner is cooling down.");
  }

  scanInFlight = (async () => {
    try {
      const primary = await fetchJupiterTrendingPools();
      if (!primary.length) throw new Error("Jupiter returned no pools meeting the market filters.");
      cachedPools = primary;
      cacheUpdatedAt = Date.now();
      scanRetryAfter = 0;
      lastScannerError = "";
      scannerProvider = "Jupiter Tokens V2";
      scannerFallbackReason = "";
      return primary;
    } catch (primaryError) {
      lastScannerError = primaryError instanceof Error ? primaryError.message : "Jupiter scanner failed";
      try {
        const fallback = await fetchRaydiumFallbackPools();
        if (fallback.length) {
          cachedPools = fallback;
          cacheUpdatedAt = Date.now();
          scanRetryAfter = 0;
          scannerProvider = "Raydium fallback";
          scannerFallbackReason = lastScannerError;
          return fallback;
        }
        throw new Error("Raydium returned no qualifying pools.");
      } catch (fallbackError) {
        const raydiumError = fallbackError instanceof Error ? fallbackError.message : "Raydium fallback failed";
        try {
          const dexFallback = await fetchDexScreenerFallbackPools();
          if (dexFallback.length) {
            cachedPools = dexFallback;
            cacheUpdatedAt = Date.now();
            scanRetryAfter = 0;
            scannerProvider = "DexScreener fallback";
            scannerFallbackReason = lastScannerError + "; " + raydiumError;
            return dexFallback;
          }
          throw new Error("DexScreener returned no qualifying Solana tokens.");
        } catch (dexError) {
          scanRetryAfter = Date.now() + 60000;
          const dexReason = dexError instanceof Error ? dexError.message : "DexScreener fallback failed";
          throw new Error(lastScannerError + "; " + raydiumError + "; " + dexReason);
        }
      }
    }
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
    .slice(0, 100);
  if (!valid.length) return [];
  try {
    const response = await fetchJupiter(JUPITER_TOKENS_API + "/search?query=" + encodeURIComponent(valid.join(",")), {
      headers: jupiterHeaders(),
      signal: AbortSignal.timeout(10000)
    });
    if (!response.ok) throw new Error("Jupiter manual token lookup HTTP " + response.status);
    const payload = await response.json();
    return (Array.isArray(payload) ? payload : [])
      .map(mapJupiterToken)
      .filter((pool: MarketPool | null): pool is MarketPool => Boolean(pool))
      .filter(pool => pool.liquidity >= 1000)
      .sort((a, b) => b.liquidity - a.liquidity);
  } catch (error) {
    const fallback = await fetchDexScreenerPoolsByAddresses(valid, 1000, 0);
    if (fallback.length) {
      scannerFallbackReason = "Jupiter manual lookup unavailable; DexScreener fallback active.";
      return fallback;
    }
    throw error;
  }
}

export async function getTokenPriceMap(addresses: string[]): Promise<Map<string, number>> {
  const valid = [...new Set(addresses)]
    .filter(address => /^[1-9A-HJ-NP-Za-km-z]{32,44}$/.test(address))
    .slice(0, 100);
  const prices = new Map<string, number>();
  if (!valid.length) return prices;
  try {
    const response = await fetchJupiter(JUPITER_TOKENS_API + "/search?query=" + encodeURIComponent(valid.join(",")), {
      headers: jupiterHeaders(),
      signal: AbortSignal.timeout(10000)
    });
    if (!response.ok) throw new Error("Jupiter price lookup HTTP " + response.status);
    const payload = await response.json();
    for (const token of Array.isArray(payload) ? payload : []) {
      const address = String(token?.id ?? "");
      const price = numeric(token?.usdPrice);
      if (address && price > 0) prices.set(address, price);
    }
    if (prices.size) return prices;
    throw new Error("Jupiter returned no usable token prices.");
  } catch (error) {
    lastScannerError = error instanceof Error ? error.message : "Jupiter price lookup failed";
    try {
      const fallback = await fetchDexScreenerPoolsByAddresses(valid, 0, 0);
      for (const pool of fallback) prices.set(pool.address, pool.price);
      if (prices.size) return prices;
    } catch {
      scannerFallbackReason = "Jupiter token pricing and DexScreener fallback unavailable.";
    }
    return prices;
  }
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
