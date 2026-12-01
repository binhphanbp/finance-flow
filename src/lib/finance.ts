export type CurrencyCode = 'USD' | 'VND';

export const USD_TO_VND_RATE = 25450;

export function convertUsd(
  amountUsd: number,
  currency: CurrencyCode,
  usdToVndRate: number = USD_TO_VND_RATE
): number {
  return currency === 'VND' ? amountUsd * usdToVndRate : amountUsd;
}

export function formatMoney(
  amountUsd: number,
  currency: CurrencyCode = 'USD',
  options?: { compact?: boolean; decimals?: number; usdToVndRate?: number }
): string {
  const converted = convertUsd(
    amountUsd,
    currency,
    options?.usdToVndRate ?? USD_TO_VND_RATE
  );
  const compact = options?.compact ?? false;

  if (currency === 'VND') {
    if (compact) {
      const abs = Math.abs(converted);
      const sign = converted < 0 ? '-' : '';
      if (abs >= 1e12) {
        return `${sign}${(abs / 1e12).toFixed(2)}T ₫`;
      }
      if (abs >= 1e9) {
        return `${sign}${(abs / 1e9).toFixed(2)}B ₫`;
      }
      if (abs >= 1e6) {
        return `${sign}${(abs / 1e6).toFixed(1)}M ₫`;
      }
    }

    return new Intl.NumberFormat('vi-VN', {
      style: 'currency',
      currency: 'VND',
      maximumFractionDigits: 0,
    }).format(converted);
  }

  if (compact) {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      notation: 'compact',
      minimumFractionDigits: 0,
      maximumFractionDigits: 2,
    }).format(converted);
  }

  const defaultDecimals = Math.abs(converted) > 0 && Math.abs(converted) < 1 ? 4 : Math.abs(converted) < 10 ? 3 : 2;
  const maxDigits = options?.decimals ?? defaultDecimals;

  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: Math.min(2, maxDigits),
    maximumFractionDigits: maxDigits,
  }).format(converted);
}

export interface StakingInput {
  principalUsd: number;
  apyPercent: number;
  days: number;
  compoundDaily?: boolean;
}

export interface StakingPoint {
  step: number;
  label: string;
  principal: number;
  earned: number;
  total: number;
}

export interface StakingProjection {
  principalUsd: number;
  finalAmountUsd: number;
  totalEarnedUsd: number;
  dailyEarningsUsd: number;
  monthlyEarningsUsd: number;
  effectiveYieldPercent: number;
  schedule: StakingPoint[];
}

export function calculateStakingProjection({
  principalUsd,
  apyPercent,
  days,
  compoundDaily = true,
}: StakingInput): StakingProjection {
  const safePrincipal = Math.max(0, principalUsd);
  const safeApy = Math.max(0, apyPercent) / 100;
  const safeDays = Math.max(1, Math.floor(days));

  const computeAtDay = (day: number) => {
    if (safePrincipal === 0 || safeApy === 0) return safePrincipal;
    if (compoundDaily) {
      return safePrincipal * Math.pow(1 + safeApy / 365, day);
    }
    return safePrincipal * (1 + safeApy * (day / 365));
  };

  const finalAmountUsd = computeAtDay(safeDays);
  const totalEarnedUsd = Math.max(0, finalAmountUsd - safePrincipal);
  const dailyEarningsUsd = totalEarnedUsd / safeDays;
  const monthlyEarningsUsd = dailyEarningsUsd * 30;
  const effectiveYieldPercent =
    safePrincipal > 0 ? (totalEarnedUsd / safePrincipal) * 100 : 0;

  const segments = 12;
  const schedule: StakingPoint[] = Array.from({ length: segments + 1 }, (_, i) => {
    const day = Math.round((safeDays * i) / segments);
    const total = Number(computeAtDay(day).toFixed(2));
    const earned = Number(Math.max(0, total - safePrincipal).toFixed(2));
    const label =
      safeDays <= 90
        ? `Day ${day}`
        : safeDays <= 365
          ? `M${Math.round(day / 30)}`
          : `M${Math.round(day / 30)}`;
    return {
      step: i,
      label: i === 0 ? 'Start' : label,
      principal: Number(safePrincipal.toFixed(2)),
      earned,
      total,
    };
  });

  return {
    principalUsd: safePrincipal,
    finalAmountUsd,
    totalEarnedUsd,
    dailyEarningsUsd,
    monthlyEarningsUsd,
    effectiveYieldPercent,
    schedule,
  };
}

export interface TradeCalculationInput {
  side: 'buy' | 'sell';
  amountUsd: number;
  tokenPriceUsd: number;
  feeRate?: number;
}

export interface TradeCalculationResult {
  quantity: number;
  grossUsd: number;
  feeUsd: number;
  netUsd: number;
}

export function calculateTradeSummary({
  side,
  amountUsd,
  tokenPriceUsd,
  feeRate = 0.001,
}: TradeCalculationInput): TradeCalculationResult {
  const safeAmount = Math.max(0, amountUsd);
  const safePrice = Math.max(0.0000001, tokenPriceUsd);
  const feeUsd = safeAmount * feeRate;

  if (side === 'buy') {
    const netInvested = Math.max(0, safeAmount - feeUsd);
    return {
      quantity: netInvested / safePrice,
      grossUsd: safeAmount,
      feeUsd,
      netUsd: safeAmount,
    };
  }

  return {
    quantity: safeAmount / safePrice,
    grossUsd: safeAmount,
    feeUsd,
    netUsd: Math.max(0, safeAmount - feeUsd),
  };
}

export interface PortfolioHolding {
  tokenId: string;
  symbol: string;
  name: string;
  quantity: number;
  avgBuyPriceUsd: number;
}

export interface HoldingValuation extends PortfolioHolding {
  currentPriceUsd: number;
  marketValueUsd: number;
  costBasisUsd: number;
  unrealizedPnlUsd: number;
  unrealizedPnlPercent: number;
  allocationPercent: number;
}

export interface PortfolioSummary {
  cashUsd: number;
  holdingsValueUsd: number;
  totalEquityUsd: number;
  totalCostBasisUsd: number;
  unrealizedPnlUsd: number;
  unrealizedPnlPercent: number;
  valuations: HoldingValuation[];
}

export function calculatePortfolioMetrics(
  holdings: PortfolioHolding[],
  cashUsd: number,
  livePrices: Record<string, number>
): PortfolioSummary {
  const raw = holdings
    .filter((h) => h.quantity > 1e-8)
    .map((h) => {
      const currentPriceUsd = livePrices[h.tokenId] ?? h.avgBuyPriceUsd;
      const marketValueUsd = h.quantity * currentPriceUsd;
      const costBasisUsd = h.quantity * h.avgBuyPriceUsd;
      const unrealizedPnlUsd = marketValueUsd - costBasisUsd;
      const unrealizedPnlPercent =
        costBasisUsd > 0 ? (unrealizedPnlUsd / costBasisUsd) * 100 : 0;

      return {
        ...h,
        currentPriceUsd,
        marketValueUsd,
        costBasisUsd,
        unrealizedPnlUsd,
        unrealizedPnlPercent,
        allocationPercent: 0,
      };
    });

  const holdingsValueUsd = raw.reduce((acc, item) => acc + item.marketValueUsd, 0);
  const totalCostBasisUsd = raw.reduce((acc, item) => acc + item.costBasisUsd, 0);
  const totalEquityUsd = cashUsd + holdingsValueUsd;
  const unrealizedPnlUsd = holdingsValueUsd - totalCostBasisUsd;
  const unrealizedPnlPercent =
    totalCostBasisUsd > 0 ? (unrealizedPnlUsd / totalCostBasisUsd) * 100 : 0;

  const valuations = raw
    .map((item) => ({
      ...item,
      allocationPercent:
        totalEquityUsd > 0 ? (item.marketValueUsd / totalEquityUsd) * 100 : 0,
    }))
    .toSorted((a, b) => b.marketValueUsd - a.marketValueUsd);

  return {
    cashUsd,
    holdingsValueUsd,
    totalEquityUsd,
    totalCostBasisUsd,
    unrealizedPnlUsd,
    unrealizedPnlPercent,
    valuations,
  };
}

export type ChartTimeframe = '1' | '7' | '30' | '365';

export interface ChartPoint {
  timestamp: number;
  label: string;
  price: number;
}

export function formatChartLabel(timestamp: number, timeframe: ChartTimeframe): string {
  const date = new Date(timestamp);
  if (timeframe === '1') {
    return date.toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
      timeZone: 'UTC',
    });
  }
  if (timeframe === '7' || timeframe === '30') {
    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      timeZone: 'UTC',
    });
  }
  return date.toLocaleDateString('en-US', {
    month: 'short',
    year: '2-digit',
    timeZone: 'UTC',
  });
}

/**
 * Generates a realistic, deterministic price series ending on `currentPrice`
 * when external chart APIs are rate-limited.
 */
export function generateFallbackChartSeries(
  tokenId: string,
  currentPrice: number,
  change24h: number,
  timeframe: ChartTimeframe
): ChartPoint[] {
  const pointsCount = timeframe === '1' ? 24 : timeframe === '7' ? 28 : timeframe === '30' ? 30 : 36;
  const daysSpan = Number(timeframe);
  const now = Date.now();
  const intervalMs = (daysSpan * 24 * 60 * 60 * 1000) / pointsCount;

  // Deterministic hash seed from tokenId + timeframe
  let seed = 0;
  const key = `${tokenId}:${timeframe}`;
  for (let i = 0; i < key.length; i++) {
    seed = (seed * 31 + key.charCodeAt(i)) >>> 0;
  }

  const nextRand = () => {
    seed = (1664525 * seed + 1013904223) >>> 0;
    return seed / 0xffffffff;
  };

  const volatility =
    timeframe === '1' ? 0.014 : timeframe === '7' ? 0.032 : timeframe === '30' ? 0.06 : 0.14;
  const trendRatio =
    timeframe === '1'
      ? change24h / 100
      : (change24h / 100) * Math.min(4.5, Math.sqrt(daysSpan) * 0.75);

  const startPrice = currentPrice / Math.max(0.25, 1 + trendRatio);
  const series: ChartPoint[] = [];

  for (let i = 0; i <= pointsCount; i++) {
    const progress = i / pointsCount;
    const timestamp = now - (pointsCount - i) * intervalMs;
    const base = startPrice + (currentPrice - startPrice) * progress;
    const wave =
      Math.sin(progress * Math.PI * 3.5 + (seed % 7)) * volatility * 0.45 +
      (nextRand() - 0.5) * volatility;
    const envelope = Math.sin(progress * Math.PI); // 0 at ends so it lands cleanly on currentPrice
    const price =
      i === pointsCount
        ? currentPrice
        : Math.max(0.0001, base * (1 + wave * envelope));

    series.push({
      timestamp,
      label: formatChartLabel(timestamp, timeframe),
      price: Number(price.toFixed(currentPrice < 1 ? 5 : 2)),
    });
  }

  return series;
}

export function calculateRangePosition(
  price: number,
  low: number,
  high: number
): number {
  if (!Number.isFinite(price) || !Number.isFinite(low) || !Number.isFinite(high)) {
    return 50;
  }
  const span = high - low;
  if (span <= 0) return 50;
  return Math.min(100, Math.max(0, ((price - low) / span) * 100));
}

export type AlertCondition = 'above' | 'below';

export function evaluatePriceAlert(
  currentPrice: number,
  condition: AlertCondition,
  targetPrice: number
): boolean {
  if (!Number.isFinite(currentPrice) || !Number.isFinite(targetPrice) || targetPrice <= 0) {
    return false;
  }
  return condition === 'above'
    ? currentPrice >= targetPrice
    : currentPrice <= targetPrice;
}

function escapeCsvCell(value: string | number): string {
  const raw = String(value);
  const safe = /^[=+\-@\t\r]/.test(raw) ? `'${raw}` : raw;
  if (/[",\n\r]/.test(safe)) {
    return `"${safe.replace(/"/g, '""')}"`;
  }
  return safe;
}

export interface CsvTransactionRow {
  timestamp: string;
  side: 'buy' | 'sell';
  symbol: string;
  name: string;
  quantity: number;
  priceUsd: number;
  grossUsd: number;
  feeUsd: number;
}

/**
 * Generates an RFC-4180 compliant portfolio summary & trade ledger CSV
 * suitable for spreadsheet analysis and tax reporting.
 */
export function generatePortfolioCsv(
  portfolio: PortfolioSummary,
  transactions: CsvTransactionRow[]
): string {
  const lines: string[] = [];

  lines.push('SECTION,ASSET,SYMBOL,QUANTITY,AVG_COST_USD,CURRENT_PRICE_USD,MARKET_VALUE_USD,UNREALIZED_PNL_USD,ALLOCATION_PCT');
  for (const pos of portfolio.valuations) {
    lines.push(
      [
        'HOLDING',
        pos.name,
        pos.symbol,
        pos.quantity.toFixed(6),
        pos.avgBuyPriceUsd.toFixed(4),
        pos.currentPriceUsd.toFixed(4),
        pos.marketValueUsd.toFixed(2),
        pos.unrealizedPnlUsd.toFixed(2),
        pos.allocationPercent.toFixed(2),
      ]
        .map(escapeCsvCell)
        .join(',')
    );
  }
  lines.push(
    [
      'CASH',
      'Paper USD Cash',
      'USD',
      portfolio.cashUsd.toFixed(2),
      '1.0000',
      '1.0000',
      portfolio.cashUsd.toFixed(2),
      '0.00',
      (portfolio.totalEquityUsd > 0
        ? (portfolio.cashUsd / portfolio.totalEquityUsd) * 100
        : 100
      ).toFixed(2),
    ]
      .map(escapeCsvCell)
      .join(',')
  );

  lines.push('');
  lines.push('TIMESTAMP_UTC,SIDE,ASSET,SYMBOL,QUANTITY,EXECUTION_PRICE_USD,GROSS_USD,FEE_USD');
  for (const tx of transactions) {
    lines.push(
      [
        tx.timestamp,
        tx.side.toUpperCase(),
        tx.name,
        tx.symbol,
        tx.quantity.toFixed(6),
        tx.priceUsd.toFixed(4),
        tx.grossUsd.toFixed(2),
        tx.feeUsd.toFixed(4),
      ]
        .map(escapeCsvCell)
        .join(',')
    );
  }

  return lines.join('\r\n');
}
