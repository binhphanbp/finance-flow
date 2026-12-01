import { NextResponse } from 'next/server';
import { getStaticTokenById } from '@/data/tokens';
import { getTokenChartSeries } from '@/lib/market-service';
import type { ChartTimeframe } from '@/lib/finance';

const VALID_TIMEFRAMES = new Set<ChartTimeframe>(['1', '7', '30', '365']);

export async function GET(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  if (!getStaticTokenById(id)) {
    return NextResponse.json({ error: 'Token not found' }, { status: 404 });
  }

  const { searchParams } = new URL(request.url);
  const rawDays = searchParams.get('days') ?? '7';
  const timeframe: ChartTimeframe = VALID_TIMEFRAMES.has(rawDays as ChartTimeframe)
    ? (rawDays as ChartTimeframe)
    : '7';

  const result = await getTokenChartSeries(id, timeframe);

  return NextResponse.json(
    { ...result, timeframe },
    {
      status: 200,
      headers: {
        'Cache-Control': 'public, s-maxage=180, stale-while-revalidate=300',
      },
    }
  );
}
