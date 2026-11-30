import type { Metadata } from 'next';
import { TokensTable } from '@/components/tokens/tokens-table';
import { Reveal } from '@/components/ui/motion';

export const metadata: Metadata = {
  title: 'Live Crypto Markets & Tokens',
  description:
    'Track live cryptocurrency prices, 24-hour market changes, 7-day trendlines, watchlist favorites, and open interactive charts on FinanceFlow.',
};

export default function TokensPage() {
  return (
    <section className="relative overflow-x-clip pt-[110px] pb-20 md:pt-[152px] md:pb-32">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-20 left-1/2 -z-10 h-[420px] w-[720px] -translate-x-1/2 rounded-full bg-brand/20 blur-[130px]"
      />

      <div className="ff-container">
        <Reveal className="mx-auto max-w-[640px] text-center">
          <h1 className="ff-h1 text-white">Live Crypto Markets</h1>
          <p className="mt-4 text-[16px] leading-[1.7] text-ink-muted md:text-[18px]">
            Stream real-time prices across 18 leading digital assets, star your
            watchlist favorites, and click any asset to inspect interactive
            charts & simulate trades.
          </p>
        </Reveal>

        <TokensTable />
      </div>
    </section>
  );
}
