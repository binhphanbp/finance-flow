import { NextResponse } from 'next/server';
import { getLiveMarketSnapshot } from '@/lib/market-service';

export async function GET() {
  const snapshot = await getLiveMarketSnapshot();

  return NextResponse.json(snapshot, {
    status: 200,
    headers: {
      'Cache-Control': 'public, s-maxage=45, stale-while-revalidate=120',
    },
  });
}
