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
        className="pointer-events-none absolute -top-20 left-1/2 -z-10 h-[440px] w-[760px] -translate-x-1/2 rounded-full bg-brand/16 blur-[130px]"
      />

      <div className="ff-container">
        <Reveal className="mx-auto max-w-[600px] text-left md:text-center">
          <h1 className="ff-h1 text-white">Pricing</h1>
          <p className="mt-4 text-[16px] leading-[1.7] text-ink-muted md:text-[18px]">
            Choose a plan designed for your trading velocity. Every tier includes
            256-bit security, instant mobile sync, and transparent fee reporting.
          </p>
        </Reveal>

        {/* Native 68x68 feature highlights matching original FinanceFlow pricing bar */}
        <Reveal delay={0.08}>
          <div className="mt-12 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:flex lg:items-center lg:justify-between">
            {PRICING_HIGHLIGHTS.map((item) => (
              <div key={item.label} className="flex items-center gap-5">
                <Image
                  src={item.icon}
                  alt=""
                  width={68}
                  height={68}
                  className="h-[62px] w-[62px] shrink-0 md:h-[68px] md:w-[68px]"
                />
                <p className="whitespace-nowrap text-[17px] font-medium text-white">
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
