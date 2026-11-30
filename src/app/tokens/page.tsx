import type { Metadata } from 'next';
import { TokensTable } from '@/components/tokens/tokens-table';
import { Reveal } from '@/components/ui/motion';

export const metadata: Metadata = {
  title: 'Tokens',
  description:
    'Explore top cryptocurrencies supported on FinanceFlow with market capitalization, 24-hour trading volume, 7-day trendlines, and official links.',
};

export default function TokensPage() {
  return (
    <section className="relative pt-[124px] pb-24 md:pt-[156px] md:pb-32">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-20 left-1/2 -z-10 h-[420px] w-[720px] -translate-x-1/2 rounded-full bg-brand/20 blur-[130px]"
      />

      <div className="ff-container">
        <Reveal className="mx-auto max-w-[580px] text-center">
          <h1 className="ff-h1 text-white">Tokens</h1>
          <p className="mt-4 text-[16px] leading-[1.7] text-ink-muted md:text-[18px]">
            Explore leading Layer 1, payment, and DeFi tokens available to buy,
            trade, and stake across FinanceFlow with transparent market metrics.
          </p>
        </Reveal>

        <TokensTable />
      </div>
    </section>
  );
}
