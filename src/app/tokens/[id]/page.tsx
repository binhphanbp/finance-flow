import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { TOKENS, getStaticTokenById } from '@/data/tokens';
import { getLiveTokenById, getTokenChartSeries } from '@/lib/market-service';
import { TokenDetailClient } from '@/components/tokens/token-detail-client';

type Props = {
  params: Promise<{ id: string }>;
};

export async function generateStaticParams() {
  return TOKENS.map((token) => ({ id: token.id }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const token = getStaticTokenById(id);
  if (!token) {
    return { title: 'Token Not Found' };
  }

  return {
    title: `${token.name} (${token.symbol}) Live Price & Chart`,
    description: `Inspect ${token.name} (${token.symbol}) live market price, interactive historical chart, market cap, and paper-trade simulator on FinanceFlow.`,
  };
}

export default async function TokenDetailPage({ params }: Props) {
  const { id } = await params;
  const staticToken = getStaticTokenById(id);
  if (!staticToken) {
    notFound();
  }

  const [{ token }, chart] = await Promise.all([
    getLiveTokenById(id),
    getTokenChartSeries(id, '7'),
  ]);

  return (
    <TokenDetailClient
      initialToken={token ?? staticToken}
      initialPoints={chart.points}
      initialChartSource={chart.source}
    />
  );
}
