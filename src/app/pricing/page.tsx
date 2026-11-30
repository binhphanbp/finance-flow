import type { Metadata } from 'next';
import Image from 'next/image';
import { PRICING_HIGHLIGHTS } from '@/data/content';
import { PricingGrid } from '@/components/pricing/pricing-grid';
import { Reveal } from '@/components/ui/motion';

export const metadata: Metadata = {
  title: 'Pricing',
  description:
    'Transparent, flexible pricing tiers for FinanceFlow—from the free Starter paper-trading tier to Pro analytics and Institutional MPC custody.',
};

export default function PricingPage() {
  return (
    <section className="relative overflow-x-clip pt-[110px] pb-20 md:pt-[152px] md:pb-32">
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

        {/* Native feature highlights — crisp 2x2 on mobile/tablet, single row on desktop */}
        <Reveal delay={0.08}>
          <div className="mt-10 grid grid-cols-2 gap-4 sm:mt-12 sm:gap-6 lg:flex lg:items-center lg:justify-between">
            {PRICING_HIGHLIGHTS.map((item) => (
              <div key={item.label} className="flex items-center gap-3.5 sm:gap-5">
                <Image
                  src={item.icon}
                  alt=""
                  width={68}
                  height={68}
                  className="h-11 w-11 shrink-0 sm:h-14 sm:w-14 md:h-[64px] md:w-[64px]"
                />
                <p className="text-[14px] font-medium leading-snug text-white sm:text-[16px] md:text-[17px]">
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
