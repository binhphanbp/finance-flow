import { TOKENS, getStaticTokenById, type TokenItem } from '@/data/tokens';
import {
  USD_TO_VND_RATE,
  formatChartLabel,
  generateFallbackChartSeries,
  type ChartPoint,
  type ChartTimeframe,
} from '@/lib/finance';

export type MarketSource = 'coingecko' | 'binance' | 'snapshot';
export type ChartSource = 'coingecko' | 'binance' | 'simulated';

export interface MarketSnapshot {
  tokens: TokenItem[];
  source: MarketSource;
  usdToVndRate: number;
  updatedAt: string;
}

async function fetchLiveUsdVndRate(): Promise<number> {
  try {
    const res = await fetch('https://open.er-api.com/v6/latest/USD', {
      next: { revalidate: 21600 },
      signal: AbortSignal.timeout(3000),
      headers: { Accept: 'application/json' },
    });
    if (!res.ok) return USD_TO_VND_RATE;
    const json = (await res.json()) as { rates?: { VND?: number } };
    const rate = json.rates?.VND;
    if (typeof rate === 'number' && Number.isFinite(rate) && rate >= 20000 && rate <= 35000) {
      return Math.round(rate);
    }
    return USD_TO_VND_RATE;
  } catch {
    return USD_TO_VND_RATE;
  }
}

interface CoinGeckoMarketRow {
  id: string;
  image?: string;
  current_price?: number;
  price_change_percentage_24h?: number | null;
  high_24h?: number | null;
  low_24h?: number | null;
  market_cap?: number | null;
  total_volume?: number | null;
  circulating_supply?: number | null;
  ath?: number | null;
  sparkline_in_7d?: {
    price?: number[];
  };
}

interface BinanceTickerRow {
  symbol: string;
  lastPrice: string;
  priceChangePercent: string;
  highPrice: string;
  lowPrice: string;
  quoteVolume: string;
}

function downsampleSparkline(values: number[] | undefined, fallback: number[]): number[] {
  if (!values || values.length < 7) return fallback;
  const target = 24;
  const step = (values.length - 1) / (target - 1);
  return Array.from({ length: target }, (_, i) => {
    const val = values[Math.round(i * step)];
    return Number.isFinite(val) ? val : fallback[fallback.length - 1];
  });
}

async function fetchFromCoinGecko(): Promise<TokenItem[] | null> {
  const ids = TOKENS.map((t) => t.id).join(',');
  const url = `https://api.coingecko.com/api/v3/coins/markets?vs_currency=usd&ids=${encodeURIComponent(
    ids
  )}&order=market_cap_desc&per_page=30&page=1&sparkline=true&price_change_percentage=24h`;

  try {
    const res = await fetch(url, {
      next: { revalidate: 60 },
      signal: AbortSignal.timeout(4500),
      headers: { Accept: 'application/json' },
    });

    if (!res.ok) return null;
    const rows = (await res.json()) as CoinGeckoMarketRow[];
    if (!Array.isArray(rows) || rows.length === 0) return null;

    const byId = new Map(rows.map((r) => [r.id, r]));

    return TOKENS.map((base) => {
      const live = byId.get(base.id);
      if (!live || typeof live.current_price !== 'number') return base;
      return {
        ...base,
        price: live.current_price,
        change24h:
          typeof live.price_change_percentage_24h === 'number'
            ? Number(live.price_change_percentage_24h.toFixed(2))
            : base.change24h,
        high24h: live.high_24h ?? base.high24h,
        low24h: live.low_24h ?? base.low24h,
        marketCap: live.market_cap ?? base.marketCap,
        volume24h: live.total_volume ?? base.volume24h,
        circulatingSupply: live.circulating_supply ?? base.circulatingSupply,
        allTimeHigh: live.ath ?? base.allTimeHigh,
        imageUrl: live.image ?? base.imageUrl,
        sparkline: downsampleSparkline(live.sparkline_in_7d?.price, base.sparkline),
      };
    });
  } catch {
    return null;
  }
}

async function fetchFromBinance(): Promise<TokenItem[] | null> {
  const symbols = TOKENS.map((t) => t.binanceSymbol?.toUpperCase()).filter(
    (s): s is string => Boolean(s)
  );
  const url = `https://api.binance.com/api/v3/ticker/24hr?symbols=${encodeURIComponent(
    JSON.stringify(symbols)
  )}`;

  try {
    const res = await fetch(url, {
      next: { revalidate: 45 },
      signal: AbortSignal.timeout(4000),
      headers: { Accept: 'application/json' },
    });
    if (!res.ok) return null;

    const rows = (await res.json()) as BinanceTickerRow[];
    if (!Array.isArray(rows) || rows.length === 0) return null;

    const bySymbol = new Map(rows.map((r) => [r.symbol.toLowerCase(), r]));

    return TOKENS.map((base) => {
      if (!base.binanceSymbol) return base;
      const live = bySymbol.get(base.binanceSymbol);
      if (!live) return base;
      const price = Number(live.lastPrice);
      const change24h = Number(live.priceChangePercent);
      const high24h = Number(live.highPrice);
      const low24h = Number(live.lowPrice);
      if (!Number.isFinite(price) || price <= 0) return base;

      return {
        ...base,
        price,
        change24h: Number.isFinite(change24h)
          ? Number(change24h.toFixed(2))
          : base.change24h,
        high24h: Number.isFinite(high24h) ? high24h : base.high24h,
        low24h: Number.isFinite(low24h) ? low24h : base.low24h,
        marketCap: Math.round(price * base.circulatingSupply),
        sparkline: [...base.sparkline.slice(1), price],
      };
    });
  } catch {
    return null;
  }
}

export async function getLiveMarketSnapshot(): Promise<MarketSnapshot> {
  const [fromGecko, usdToVndRate] = await Promise.all([
    fetchFromCoinGecko(),
    fetchLiveUsdVndRate(),
  ]);

  if (fromGecko) {
    return {
      tokens: fromGecko,
      source: 'coingecko',
      usdToVndRate,
      updatedAt: new Date().toISOString(),
    };
  }

  const fromBinance = await fetchFromBinance();
  if (fromBinance) {
    return {
      tokens: fromBinance,
      source: 'binance',
      usdToVndRate,
      updatedAt: new Date().toISOString(),
    };
  }

  return {
    tokens: TOKENS,
    source: 'snapshot',
    usdToVndRate,
    updatedAt: new Date().toISOString(),
  };
}

export async function getLiveTokenById(id: string): Promise<{
  token: TokenItem | null;
  source: MarketSource;
  updatedAt: string;
}> {
  const snapshot = await getLiveMarketSnapshot();
  const token = snapshot.tokens.find((t) => t.id === id) ?? null;
  return { token, source: snapshot.source, updatedAt: snapshot.updatedAt };
}

async function fetchBinanceKlines(
  binanceSymbol: string,
  timeframe: ChartTimeframe
): Promise<ChartPoint[] | null> {
  const config: Record<ChartTimeframe, { interval: string; limit: number }> = {
    '1': { interval: '1h', limit: 24 },
    '7': { interval: '4h', limit: 42 },
    '30': { interval: '1d', limit: 30 },
    '365': { interval: '1w', limit: 52 },
  };
  const { interval, limit } = config[timeframe];
  const url = `https://api.binance.com/api/v3/klines?symbol=${encodeURIComponent(
    binanceSymbol.toUpperCase()
  )}&interval=${interval}&limit=${limit}`;

  try {
    const res = await fetch(url, {
      next: { revalidate: 180 },
      signal: AbortSignal.timeout(3500),
      headers: { Accept: 'application/json' },
    });
    if (!res.ok) return null;
    const rows = (await res.json()) as unknown[][];
    if (!Array.isArray(rows) || rows.length < 4) return null;

    const points: ChartPoint[] = [];
    for (const row of rows) {
      const closeTime = Number(row[6] ?? row[0]);
      const closePrice = Number(row[4]);
      if (!Number.isFinite(closeTime) || !Number.isFinite(closePrice) || closePrice <= 0) {
        continue;
      }
      points.push({
        timestamp: closeTime,
        label: formatChartLabel(closeTime, timeframe),
        price: Number(closePrice.toFixed(closePrice < 1 ? 5 : 2)),
      });
    }

    return points.length >= 4 ? points : null;
  } catch {
    return null;
  }
}

export async function getTokenChartSeries(
  tokenId: string,
  timeframe: ChartTimeframe
): Promise<{
  points: ChartPoint[];
  source: ChartSource;
}> {
  const staticToken = getStaticTokenById(tokenId);
  if (!staticToken) {
    return { points: [], source: 'simulated' };
  }

  const url = `https://api.coingecko.com/api/v3/coins/${encodeURIComponent(
    tokenId
  )}/market_chart?vs_currency=usd&days=${timeframe}`;

  try {
    const res = await fetch(url, {
      next: { revalidate: 300 },
      signal: AbortSignal.timeout(4000),
      headers: { Accept: 'application/json' },
    });

    if (res.ok) {
      const json = (await res.json()) as { prices?: [number, number][] };
      if (Array.isArray(json.prices) && json.prices.length > 4) {
        const raw = json.prices;
        const maxPoints = 48;
        const step = Math.max(1, Math.floor(raw.length / maxPoints));
        const sampled: ChartPoint[] = [];

        for (let i = 0; i < raw.length; i += step) {
          const [ts, price] = raw[i];
          sampled.push({
            timestamp: ts,
            label: formatChartLabel(ts, timeframe),
            price: Number(price.toFixed(price < 1 ? 5 : 2)),
          });
        }

        const last = raw[raw.length - 1];
        if (sampled[sampled.length - 1]?.timestamp !== last[0]) {
          sampled.push({
            timestamp: last[0],
            label: formatChartLabel(last[0], timeframe),
            price: Number(last[1].toFixed(last[1] < 1 ? 5 : 2)),
          });
        }

        return { points: sampled, source: 'coingecko' };
      }
    }
  } catch {
    // Cascade to Tier-2 Binance Klines
  }

  if (staticToken.binanceSymbol) {
    const klines = await fetchBinanceKlines(staticToken.binanceSymbol, timeframe);
    if (klines) {
      return { points: klines, source: 'binance' };
    }
  }

  const liveSnapshot = await getLiveTokenById(tokenId);
  const activeToken = liveSnapshot.token ?? staticToken;

  return {
    points: generateFallbackChartSeries(
      activeToken.id,
      activeToken.price,
      activeToken.change24h,
      timeframe
    ),
    source: 'simulated',
  };
}
