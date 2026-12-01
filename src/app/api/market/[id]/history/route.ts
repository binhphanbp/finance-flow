import { NextResponse } from 'next/server';
import { getStaticTokenById } from '@/data/tokens';
import type { DailyCandle } from '@/lib/dca-engine';

const VALID_DAYS = new Set([90, 180, 365]);

function generateDeterministicDailyCandles(
  tokenId: string,
  currentPrice: number,
  days: number
): DailyCandle[] {
  let seed = 0;
  for (let i = 0; i < tokenId.length; i++) {
    seed = (seed * 31 + tokenId.charCodeAt(i)) >>> 0;
  }
  const nextRand = () => {
    seed = (1664525 * seed + 1013904223) >>> 0;
    return seed / 0xffffffff;
  };

  const dayMs = 24 * 60 * 60 * 1000;
  const anchorUtc = Math.floor(Date.now() / dayMs) * dayMs;
  const isStable = tokenId === 'usd-coin';
  const startPrice = isStable ? 1.0 : currentPrice * 0.72;
  const candles: DailyCandle[] = [];

  for (let i = 0; i < days; i++) {
    const progress = i / Math.max(1, days - 1);
    const ts = anchorUtc - (days - 1 - i) * dayMs;
    if (i === days - 1) {
      candles.push({ timestamp: ts, price: currentPrice });
      continue;
    }
    const base = startPrice + (currentPrice - startPrice) * progress;
    const wave = isStable
      ? (nextRand() - 0.5) * 0.002
      : Math.sin(progress * Math.PI * 4.5 + (seed % 5)) * 0.14 +
        (nextRand() - 0.5) * 0.09;
    const envelope = Math.sin(progress * Math.PI);
    const price = Math.max(0.0001, base * (1 + wave * envelope));
    candles.push({
      timestamp: ts,
      price: Number(price.toFixed(currentPrice < 1 ? 5 : 2)),
    });
  }

  return candles;
}

export async function GET(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const token = getStaticTokenById(id);
  if (!token) {
    return NextResponse.json({ error: 'Token not found' }, { status: 404 });
  }

  const { searchParams } = new URL(request.url);
  const rawDays = Number(searchParams.get('days') ?? 365);
  const days = VALID_DAYS.has(rawDays) ? rawDays : 365;

  if (token.binanceSymbol) {
    try {
      const url = `https://api.binance.com/api/v3/klines?symbol=${encodeURIComponent(
        token.binanceSymbol.toUpperCase()
      )}&interval=1d&limit=${days}`;
      const res = await fetch(url, {
        next: { revalidate: 3600 },
        signal: AbortSignal.timeout(4500),
        headers: { Accept: 'application/json' },
      });

      if (res.ok) {
        const rows = (await res.json()) as unknown[][];
        if (Array.isArray(rows) && rows.length >= 10) {
          const candles: DailyCandle[] = [];
          for (const row of rows) {
            const closeTime = Number(row[6] ?? row[0]);
            const closePrice = Number(row[4]);
            if (
              Number.isFinite(closeTime) &&
              Number.isFinite(closePrice) &&
              closePrice > 0
            ) {
              candles.push({
                timestamp: closeTime,
                price: Number(closePrice.toFixed(closePrice < 1 ? 5 : 2)),
              });
            }
          }
          if (candles.length >= 10) {
            return NextResponse.json(
              {
                tokenId: token.id,
                days,
                source: 'binance' as const,
                candles,
              },
              {
                status: 200,
                headers: {
                  'Cache-Control':
                    'public, s-maxage=1800, stale-while-revalidate=3600',
                },
              }
            );
          }
        }
      }
    } catch {
      // Fall through cleanly to deterministic daily series
    }
  }

  return NextResponse.json(
    {
      tokenId: token.id,
      days,
      source: 'simulated' as const,
      candles: generateDeterministicDailyCandles(token.id, token.price, days),
    },
    {
      status: 200,
      headers: {
        'Cache-Control': 'public, s-maxage=900, stale-while-revalidate=1800',
      },
    }
  );
}
