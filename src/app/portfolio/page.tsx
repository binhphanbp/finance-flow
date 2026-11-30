import type { Metadata } from 'next';
import { PortfolioDashboard } from '@/components/portfolio/portfolio-dashboard';

export const metadata: Metadata = {
  title: 'Live Portfolio & Paper Trading Workspace',
  description:
    'Simulate cryptocurrency spot trades with $10,000 paper balance, monitor real-time WebSocket valuations, asset allocation charts, and unrealized PnL.',
};

export default function PortfolioPage() {
  return <PortfolioDashboard />;
}
