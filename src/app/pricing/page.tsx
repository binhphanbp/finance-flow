import type { Metadata } from 'next';
import Image from 'next/image';
import { PRICING_HIGHLIGHTS } from '@/data/content';
import { PricingGrid } from '@/components/pricing/pricing-grid';
import { Reveal } from '@/components/ui/motion';

export const metadata: Metadata = {
  title: 'Pricing',
  description:
    'Transparent, flexible pricing tiers for FinanceFlow—from Basic portfolio tools to Pro analytics and Expert institutional advisory.',
};

export default function PricingPage() {
  return (
    <section className="relative pt-[124px] pb-24 md:pt-[156px] md:pb-32">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-20 left-1/2 -z-10 h-[440px] w-[760px] -translate-x-1/2 rounded-full bg-brand/20 blur-[130px]"
      />

      <div className="ff-container">
        <Reveal className="mx-auto max-w-[600px] text-left md:text-center">
          <h1 className="ff-h1 text-white">Pricing</h1>
          <p className="mt-4 text-[16px] leading-[1.7] text-ink-muted md:text-[18px]">
            Choose a plan designed for your trading velocity. Every tier includes
            256-bit security, instant mobile sync, and transparent fee reporting.
          </p>
        </Reveal>

        {/* Feature Highlights Bar */}
        <Reveal delay={0.08}>
          <div className="mt-12 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {PRICING_HIGHLIGHTS.map((item) => (
              <div
                key={item.label}
                className="flex items-center gap-4 rounded-3xl border border-white/8 bg-surface/60 px-5 py-4"
              >
                <div className="flex h-[56px] w-[56px] shrink-0 items-center justify-center rounded-[16px] bg-brand">
                  <Image
                    src={item.icon}
                    alt=""
                    width={36}
                    height={36}
                    className="h-9 w-9"
                  />
                </div>
                <p className="text-[16px] font-medium text-white">
                  {item.label}
                </p>
              </div>
            ))}
          </div>
        </Reveal>

        <PricingGrid />
      </div>
    </section>
  );
}
