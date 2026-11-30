import { describe, expect, it } from 'vitest';
import {
  USD_TO_VND_RATE,
  calculatePortfolioMetrics,
  calculateStakingProjection,
  calculateTradeSummary,
  convertUsd,
  formatMoney,
  generateFallbackChartSeries,
} from '@/lib/finance';

describe('Currency conversion & formatting', () => {
  it('converts USD to VND accurately', () => {
    expect(convertUsd(100, 'USD')).toBe(100);
    expect(convertUsd(100, 'VND')).toBe(100 * USD_TO_VND_RATE);
  });

  it('formats standard and compact USD values', () => {
    expect(formatMoney(1234.56, 'USD')).toBe('$1,234.56');
    expect(formatMoney(0.2485, 'USD')).toBe('$0.2485');
    expect(formatMoney(1_500_000_000, 'USD', { compact: true })).toBe('$1.5B');
  });

  it('formats compact VND values cleanly', () => {
    expect(formatMoney(1_000_000, 'VND', { compact: true })).toContain('B ₫');
    expect(formatMoney(100, 'VND')).toContain('₫');
  });
});

describe('Staking APY projection engine', () => {
  it('compounds daily above simple interest for positive APY', () => {
    const compound = calculateStakingProjection({
      principalUsd: 10000,
      apyPercent: 10,
      days: 365,
      compoundDaily: true,
    });
    const simple = calculateStakingProjection({
      principalUsd: 10000,
      apyPercent: 10,
      days: 365,
      compoundDaily: false,
    });

    expect(simple.totalEarnedUsd).toBeCloseTo(1000, 1);
    expect(compound.totalEarnedUsd).toBeGreaterThan(simple.totalEarnedUsd);
    expect(compound.schedule).toHaveLength(13);
    expect(compound.schedule[0].total).toBe(10000);
    expect(compound.schedule[12].total).toBeCloseTo(compound.finalAmountUsd, 1);
  });

  it('handles zero principal gracefully', () => {
    const res = calculateStakingProjection({
      principalUsd: 0,
      apyPercent: 6.8,
      days: 90,
    });
    expect(res.finalAmountUsd).toBe(0);
    expect(res.effectiveYieldPercent).toBe(0);
  });
});

describe('Paper trade fee & quantity calculator', () => {
  it('computes buy quantity after 0.1% platform fee', () => {
    const res = calculateTradeSummary({
      side: 'buy',
      amountUsd: 1000,
      tokenPriceUsd: 100,
      feeRate: 0.001,
    });
    expect(res.feeUsd).toBeCloseTo(1, 5);
    expect(res.quantity).toBeCloseTo(9.99, 5);
    expect(res.netUsd).toBe(1000);
  });

  it('computes sell net proceeds after 0.1% fee', () => {
    const res = calculateTradeSummary({
      side: 'sell',
      amountUsd: 1000,
      tokenPriceUsd: 200,
      feeRate: 0.001,
    });
    expect(res.quantity).toBeCloseTo(5, 5);
    expect(res.feeUsd).toBeCloseTo(1, 5);
    expect(res.netUsd).toBeCloseTo(999, 5);
  });
});

describe('Portfolio valuation & PnL metrics', () => {
  it('calculates total equity, unrealized PnL, and allocation weights', () => {
    const summary = calculatePortfolioMetrics(
      [
        {
          tokenId: 'bitcoin',
          symbol: 'BTC',
          name: 'Bitcoin',
          quantity: 0.1,
          avgBuyPriceUsd: 80000,
        },
        {
          tokenId: 'ethereum',
          symbol: 'ETH',
          name: 'Ethereum',
          quantity: 1,
          avgBuyPriceUsd: 3500,
        },
      ],
      2000,
      { bitcoin: 100000, ethereum: 3000 }
    );

    // BTC: 10000 (+2000), ETH: 3000 (-500), Cash: 2000 => Equity: 15000, PnL: +1500
    expect(summary.holdingsValueUsd).toBeCloseTo(13000, 2);
    expect(summary.totalEquityUsd).toBeCloseTo(15000, 2);
    expect(summary.unrealizedPnlUsd).toBeCloseTo(1500, 2);
    expect(summary.valuations[0].symbol).toBe('BTC');
    expect(summary.valuations[0].allocationPercent).toBeCloseTo(
      (10000 / 15000) * 100,
      2
    );
  });
});

describe('Fallback chart series generator', () => {
  it('generates deterministic curves landing exactly on currentPrice', () => {
    const s1 = generateFallbackChartSeries('bitcoin', 95000, 3.2, '7');
    const s2 = generateFallbackChartSeries('bitcoin', 95000, 3.2, '7');
    expect(s1.length).toBeGreaterThan(20);
    expect(s1[s1.length - 1].price).toBe(95000);
    expect(s1.map((p) => p.price)).toEqual(s2.map((p) => p.price));
  });
});
