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

      {/* Pricing Cards — clean flat alignment matching original FinanceFlow */}
      <StaggerContainer className="mt-12 grid grid-cols-1 gap-7 md:grid-cols-2 lg:grid-cols-3">
        {PRICING_TIERS.map((tier) => {
          const price = annual ? tier.annualPrice : tier.monthlyPrice;

          return (
            <StaggerItem key={tier.id}>
              <div
                className={cn(
                  'ff-card flex h-full flex-col justify-between px-7 py-11 transition-colors duration-300 md:px-9',
                  tier.popular
                    ? 'border-brand/70'
                    : 'hover:border-white/15'
                )}
              >
                <div>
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

                  <p className="mt-4 text-[16px] leading-[1.65] text-ink-muted">
                    {tier.description}
                  </p>

                  <div className="mt-9 border-t border-white/10 pt-8">
                    <p className="text-[16px] font-bold uppercase tracking-[0.06em] text-white">
                      Features
                    </p>
                    <ul className="mt-5 space-y-4">
                      {tier.features.map((feat) => (
                        <li
                          key={feat}
                          className="relative pl-5 text-[16px] leading-snug text-ink-muted"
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
                </div>

                <div className="mt-10">
                  <LinkButton href={tier.ctaHref} className="w-full">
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
