import { formatChartLabel } from '@/lib/finance';

export interface DailyCandle {
  timestamp: number;
  price: number;
}

export type DcaCadenceDays = 1 | 7 | 14 | 30;

export interface DcaBacktestInput {
  candles: DailyCandle[];
  contributionUsd: number;
  cadenceDays: DcaCadenceDays;
  feeRate?: number;
}

export interface DcaSeriesPoint {
  timestamp: number;
  label: string;
  investedUsd: number;
  dcaValueUsd: number;
  lumpSumValueUsd: number;
  spotPriceUsd: number;
}

export interface DcaBacktestResult {
  totalInvestedUsd: number;
  purchasesCount: number;
  totalCoins: number;
  avgEntryPriceUsd: number;
  currentSpotUsd: number;
  finalDcaValueUsd: number;
  dcaProfitUsd: number;
  dcaRoiPercent: number;
  dcaMaxDrawdownPercent: number;
  lumpSumFinalValueUsd: number;
  lumpSumProfitUsd: number;
  lumpSumRoiPercent: number;
  lumpSumMaxDrawdownPercent: number;
  dcaOutperformedLumpSum: boolean;
  series: DcaSeriesPoint[];
}

export function runDcaBacktest({
  candles,
  contributionUsd,
  cadenceDays,
  feeRate = 0.001,
}: DcaBacktestInput): DcaBacktestResult {
  const safeContrib = Math.max(1, contributionUsd);
  const cleanCandles = candles.filter(
    (c) => Number.isFinite(c.price) && c.price > 0
  );

  if (cleanCandles.length === 0) {
    return {
      totalInvestedUsd: 0,
      purchasesCount: 0,
      totalCoins: 0,
      avgEntryPriceUsd: 0,
      currentSpotUsd: 0,
      finalDcaValueUsd: 0,
      dcaProfitUsd: 0,
      dcaRoiPercent: 0,
      dcaMaxDrawdownPercent: 0,
      lumpSumFinalValueUsd: 0,
      lumpSumProfitUsd: 0,
      lumpSumRoiPercent: 0,
      lumpSumMaxDrawdownPercent: 0,
      dcaOutperformedLumpSum: false,
      series: [],
    };
  }

  // First pass: calculate total DCA budget so Lump-Sum compares the exact same capital
  let purchasesCount = 0;
  for (let i = 0; i < cleanCandles.length; i += cadenceDays) {
    purchasesCount += 1;
  }
  const totalBudgetUsd = purchasesCount * safeContrib;
  const firstPrice = cleanCandles[0].price;
  const lumpSumCoins = (totalBudgetUsd * (1 - feeRate)) / firstPrice;

  let totalInvestedUsd = 0;
  let totalCoins = 0;
  let dcaPeakRatio = 1; // Track peak return multiplier (value / invested) for fair DCA drawdown
  let dcaMaxDd = 0;
  let lumpPeakVal = 0;
  let lumpMaxDd = 0;

  const fullSeries: DcaSeriesPoint[] = [];

  for (let i = 0; i < cleanCandles.length; i++) {
    const candle = cleanCandles[i];
    if (i % cadenceDays === 0) {
      totalInvestedUsd += safeContrib;
      totalCoins += (safeContrib * (1 - feeRate)) / candle.price;
    }

    const dcaValueUsd = totalCoins * candle.price;
    const lumpSumValueUsd = lumpSumCoins * candle.price;

    // Fair DCA drawdown based on return ratio (Value / Invested)
    if (totalInvestedUsd > 0) {
      const ratio = dcaValueUsd / totalInvestedUsd;
      if (ratio > dcaPeakRatio) dcaPeakRatio = ratio;
      const dd = ((dcaPeakRatio - ratio) / dcaPeakRatio) * 100;
      if (dd > dcaMaxDd) dcaMaxDd = dd;
    }

    if (lumpSumValueUsd > lumpPeakVal) lumpPeakVal = lumpSumValueUsd;
    if (lumpPeakVal > 0) {
      const ldd = ((lumpPeakVal - lumpSumValueUsd) / lumpPeakVal) * 100;
      if (ldd > lumpMaxDd) lumpMaxDd = ldd;
    }

    fullSeries.push({
      timestamp: candle.timestamp,
      label: formatChartLabel(
        candle.timestamp,
        cleanCandles.length > 200 ? '365' : '30'
      ),
      investedUsd: Number(totalInvestedUsd.toFixed(2)),
      dcaValueUsd: Number(dcaValueUsd.toFixed(2)),
      lumpSumValueUsd: Number(lumpSumValueUsd.toFixed(2)),
      spotPriceUsd: candle.price,
    });
  }

  const lastCandle = cleanCandles[cleanCandles.length - 1];
  const finalDcaValueUsd = totalCoins * lastCandle.price;
  const dcaProfitUsd = finalDcaValueUsd - totalInvestedUsd;
  const dcaRoiPercent =
    totalInvestedUsd > 0 ? (dcaProfitUsd / totalInvestedUsd) * 100 : 0;
  const avgEntryPriceUsd = totalCoins > 0 ? totalInvestedUsd / totalCoins : 0;

  const lumpSumFinalValueUsd = lumpSumCoins * lastCandle.price;
  const lumpSumProfitUsd = lumpSumFinalValueUsd - totalBudgetUsd;
  const lumpSumRoiPercent =
    totalBudgetUsd > 0 ? (lumpSumProfitUsd / totalBudgetUsd) * 100 : 0;

  // Downsample chart series cleanly to <= 60 points while always keeping first and last point
  const maxPoints = 60;
  let series = fullSeries;
  if (fullSeries.length > maxPoints) {
    const step = (fullSeries.length - 1) / (maxPoints - 1);
    series = Array.from({ length: maxPoints }, (_, idx) => {
      const targetIdx =
        idx === maxPoints - 1
          ? fullSeries.length - 1
          : Math.round(idx * step);
      return fullSeries[targetIdx];
    });
  }

  return {
    totalInvestedUsd: Number(totalInvestedUsd.toFixed(2)),
    purchasesCount,
    totalCoins: Number(totalCoins.toFixed(6)),
    avgEntryPriceUsd: Number(
      avgEntryPriceUsd.toFixed(avgEntryPriceUsd < 1 ? 5 : 2)
    ),
    currentSpotUsd: lastCandle.price,
    finalDcaValueUsd: Number(finalDcaValueUsd.toFixed(2)),
    dcaProfitUsd: Number(dcaProfitUsd.toFixed(2)),
    dcaRoiPercent: Number(dcaRoiPercent.toFixed(2)),
    dcaMaxDrawdownPercent: Number(dcaMaxDd.toFixed(2)),
    lumpSumFinalValueUsd: Number(lumpSumFinalValueUsd.toFixed(2)),
    lumpSumProfitUsd: Number(lumpSumProfitUsd.toFixed(2)),
    lumpSumRoiPercent: Number(lumpSumRoiPercent.toFixed(2)),
    lumpSumMaxDrawdownPercent: Number(lumpMaxDd.toFixed(2)),
    dcaOutperformedLumpSum: dcaRoiPercent >= lumpSumRoiPercent,
    series,
  };
}
