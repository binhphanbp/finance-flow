import { describe, expect, it } from 'vitest';
import { runDcaBacktest, type DailyCandle } from '@/lib/dca-engine';

describe('Klero Historical DCA Backtest Engine', () => {
  it('accumulates recurring purchases accurately and compares equal capital vs Lump-Sum', () => {
    // 29 daily candles -> weekly cadence buys on day 0, 7, 14, 21, 28 (5 buys of $100 = $500)
    const dayMs = 86_400_000;
    const baseTs = Date.UTC(2026, 0, 1);
    const candles: DailyCandle[] = Array.from({ length: 29 }, (_, i) => ({
      timestamp: baseTs + i * dayMs,
      price: 100 + i * 2, // steady climb from 100 -> 156
    }));

    const res = runDcaBacktest({
      candles,
      contributionUsd: 100,
      cadenceDays: 7,
      feeRate: 0.001,
    });

    expect(res.purchasesCount).toBe(5);
    expect(res.totalInvestedUsd).toBe(500);
    expect(res.currentSpotUsd).toBe(156);
    expect(res.avgEntryPriceUsd).toBeGreaterThan(100);
    expect(res.avgEntryPriceUsd).toBeLessThan(156);
    expect(res.finalDcaValueUsd).toBeGreaterThan(500);
    // In a purely monotonic uptrend, Day-1 lump sum beats DCA
    expect(res.lumpSumFinalValueUsd).toBeGreaterThan(res.finalDcaValueUsd);
    expect(res.series.length).toBe(29);
  });

  it('demonstrates DCA outperforming Lump-Sum with lower drawdown in a V-shaped dip recovery', () => {
    const dayMs = 86_400_000;
    const baseTs = Date.UTC(2026, 0, 1);
    // Price starts at 100, crashes to 50 mid-window, recovers back to 100
    const prices = [100, 90, 80, 70, 60, 50, 55, 65, 75, 85, 95, 100];
    const candles: DailyCandle[] = prices.map((price, idx) => ({
      timestamp: baseTs + idx * dayMs,
      price,
    }));

    const res = runDcaBacktest({
      candles,
      contributionUsd: 100,
      cadenceDays: 1,
      feeRate: 0,
    });

    expect(res.lumpSumRoiPercent).toBeCloseTo(0, 1);
    expect(res.dcaRoiPercent).toBeGreaterThan(25);
    expect(res.dcaOutperformedLumpSum).toBe(true);
    expect(res.dcaMaxDrawdownPercent).toBeLessThan(res.lumpSumMaxDrawdownPercent);
  });

  it('handles empty candle series safely without NaN', () => {
    const res = runDcaBacktest({
      candles: [],
      contributionUsd: 100,
      cadenceDays: 7,
    });
    expect(res.totalInvestedUsd).toBe(0);
    expect(res.dcaRoiPercent).toBe(0);
    expect(res.series).toEqual([]);
  });

  it('downsamples 365-day histories smoothly while preserving start and end timestamps', () => {
    const dayMs = 86_400_000;
    const baseTs = Date.UTC(2025, 4, 1);
    const candles: DailyCandle[] = Array.from({ length: 365 }, (_, i) => ({
      timestamp: baseTs + i * dayMs,
      price: 50000 + Math.sin(i / 25) * 8000 + i * 35,
    }));

    const res = runDcaBacktest({
      candles,
      contributionUsd: 250,
      cadenceDays: 30,
      feeRate: 0.001,
    });

    expect(res.purchasesCount).toBe(13); // 0, 30, ..., 360
    expect(res.series.length).toBeLessThanOrEqual(121);
    expect(res.series[0]?.timestamp).toBe(candles[0]?.timestamp);
    expect(res.series[res.series.length - 1]?.timestamp).toBe(candles[364]?.timestamp);
  });
});
