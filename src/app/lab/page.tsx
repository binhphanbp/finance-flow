import type { Metadata } from 'next';
import { DcaBacktestLab } from '@/components/lab/dca-backtest-lab';
import { getStaticTokenById } from '@/data/tokens';

export const metadata: Metadata = {
  title: 'DCA Backtest & Strategy Lab',
  description:
    'Backtest recurring Dollar-Cost Averaging (DCA) strategies in VND or USD against real Binance historical candles and compare ROI & Max Drawdown versus Lump-Sum investing on Klero.',
};

async function fetchInitialBtcCandles() {
  const btc = getStaticTokenById('bitcoin')!;
  try {
    const res = await fetch(
      'https://api.binance.com/api/v3/klines?symbol=BTCUSDT&interval=1d&limit=365',
      {
        next: { revalidate: 3600 },
        signal: AbortSignal.timeout(4000),
      }
    );
    if (res.ok) {
      const rows = (await res.json()) as unknown[][];
      const parsed = rows
        .map((r) => ({
          timestamp: Number(r[6] ?? r[0]),
          price: Number(Number(r[4]).toFixed(2)),
        }))
        .filter((c) => Number.isFinite(c.timestamp) && Number.isFinite(c.price) && c.price > 0);
      if (parsed.length >= 10) {
        return { candles: parsed, source: 'binance' as const };
      }
    }
  } catch {
    // Fall back deterministically below
  }

  const dayMs = 24 * 60 * 60 * 1000;
  const anchor = Math.floor(Date.now() / dayMs) * dayMs;
  const candles = Array.from({ length: 365 }, (_, i) => {
    const p = i / 364;
    const price = btc.price * (0.74 + 0.26 * p + Math.sin(p * Math.PI * 4) * 0.08 * Math.sin(p * Math.PI));
    return {
      timestamp: anchor - (364 - i) * dayMs,
      price: Number(price.toFixed(2)),
    };
  });
  return { candles, source: 'simulated' as const };
}

export default async function DcaLabPage() {
  const initial = await fetchInitialBtcCandles();

  return (
    <DcaBacktestLab
      initialTokenId="bitcoin"
      initialCandles={initial.candles}
      initialSource={initial.source}
    />
  );
}
