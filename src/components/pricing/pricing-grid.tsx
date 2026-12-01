'use client';

import { useState } from 'react';
import { PRICING_TIERS } from '@/data/content';
import { LinkButton } from '@/components/ui/button';
import { StaggerContainer, StaggerItem } from '@/components/ui/motion';
import { cn } from '@/lib/utils';

export function PricingGrid() {
  const [annual, setAnnual] = useState(false);

  return (
    <div>
      {/* Clean Monthly / Annual billing toggle */}
      <div className="mt-12 flex justify-center">
        <div
          role="group"
          aria-label="Billing interval"
          className="inline-flex items-center gap-1 rounded-full border border-white/10 bg-surface p-1.5"
        >
          <button
            type="button"
            onClick={() => setAnnual(false)}
            className={cn(
              'rounded-full px-6 py-2.5 text-sm font-bold uppercase tracking-wider transition-colors cursor-pointer',
              !annual
                ? 'bg-brand text-white'
                : 'text-ink-muted hover:text-white'
            )}
          >
            Monthly
          </button>
          <button
            type="button"
            onClick={() => setAnnual(true)}
            className={cn(
              'inline-flex items-center gap-2 rounded-full px-6 py-2.5 text-sm font-bold uppercase tracking-wider transition-colors cursor-pointer',
              annual
                ? 'bg-brand text-white'
                : 'text-ink-muted hover:text-white'
            )}
          >
            Annual
            <span className="text-[11px] font-bold text-emerald-300">-20%</span>
          </button>
        </div>
      </div>

      {/* Pricing Cards — balanced 2+1 full-width enterprise row on Tablet, 3 equal cols on Desktop */}
      <StaggerContainer className="mt-10 grid grid-cols-1 gap-6 md:mt-12 md:grid-cols-2 md:gap-7 lg:grid-cols-3">
        {PRICING_TIERS.map((tier, idx) => {
          const price = annual ? tier.annualPrice : tier.monthlyPrice;
          const isTabletSpan = idx === 2;
          const ctaHref =
            annual && tier.ctaHref.startsWith('/contact')
              ? `${tier.ctaHref}&billing=annual`
              : tier.ctaHref;

          return (
            <StaggerItem
              key={tier.id}
              className={isTabletSpan ? 'md:col-span-2 lg:col-span-1' : undefined}
            >
              <div
                className={cn(
                  'ff-card flex h-full flex-col justify-between px-6 py-9 transition-colors duration-300 sm:px-7 md:px-9 md:py-11',
                  isTabletSpan &&
                    'md:grid md:grid-cols-12 md:items-start md:gap-8 lg:flex lg:flex-col lg:justify-between lg:gap-0',
                  tier.popular
                    ? 'border-brand/70'
                    : 'hover:border-white/15'
                )}
              >
                <div className={cn(isTabletSpan && 'md:col-span-6 lg:w-full')}>
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex h-9 items-center rounded-full bg-brand px-4 text-[13px] font-medium uppercase tracking-[0.06em] text-white">
                      {tier.badge}
                    </span>
                    {tier.popular ? (
                      <span className="text-xs font-bold uppercase tracking-[0.1em] text-blue-300">
                        Recommended
                      </span>
                    ) : null}
                  </div>

                  <div className="mt-5 flex items-baseline gap-2">
                    <span className="ff-h2 tabular-nums text-white">
                      ${price}
                    </span>
                    <span className="text-sm font-medium uppercase tracking-wider text-ink-subtle">
                      {price === 0 ? '/ forever' : '/ month'}
                    </span>
                  </div>

                  {price === 0 ? (
                    <p className="mt-1.5 text-xs font-medium text-ink-subtle">
                      Free forever • No credit card required
                    </p>
                  ) : annual ? (
                    <p className="tabular-nums mt-1.5 text-xs font-medium text-emerald-400">
                      Billed ${price * 12} annually (save $
                      {(tier.monthlyPrice - tier.annualPrice) * 12}/yr)
                    </p>
                  ) : (
                    <p className="mt-1.5 text-xs font-medium text-ink-subtle">
                      Billed monthly • Cancel anytime
                    </p>
                  )}

                  <p className="mt-4 text-[15px] leading-[1.65] text-ink-muted sm:text-[16px]">
                    {tier.description}
                  </p>

                  {isTabletSpan ? (
                    <div className="mt-8 hidden md:block lg:hidden">
                      <LinkButton href={ctaHref} className="w-full">
                        {tier.ctaLabel}
                      </LinkButton>
                    </div>
                  ) : null}
                </div>

                <div
                  className={cn(
                    'mt-8 border-t border-white/10 pt-7 md:mt-9 md:pt-8',
                    isTabletSpan &&
                      'md:col-span-6 md:mt-0 md:border-t-0 md:border-l md:pl-8 md:pt-0 lg:mt-9 lg:w-full lg:border-t lg:border-l-0 lg:pl-0 lg:pt-8'
                  )}
                >
                  <p className="text-[15px] font-bold uppercase tracking-[0.06em] text-white sm:text-[16px]">
                    Features
                  </p>
                  <ul className="mt-5 space-y-3.5 sm:space-y-4">
                    {tier.features.map((feat) => (
                      <li
                        key={feat}
                        className="relative pl-5 text-[15px] leading-snug text-ink-muted sm:text-[16px]"
                      >
                        <span
                          aria-hidden="true"
                          className="absolute top-[9px] left-0 h-1.5 w-1.5 rounded-full bg-brand"
                        />
                        {feat}
                      </li>
                    ))}
                  </ul>
                </div>

                <div
                  className={cn(
                    'mt-9 md:mt-10',
                    isTabletSpan && 'md:hidden lg:block lg:w-full'
                  )}
                >
                  <LinkButton href={ctaHref} className="w-full">
                    {tier.ctaLabel}
                  </LinkButton>
                </div>
              </div>
            </StaggerItem>
          );
        })}
      </StaggerContainer>
    </div>
  );
}
