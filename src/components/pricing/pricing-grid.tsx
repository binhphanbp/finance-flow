'use client';

import { useState } from 'react';
import { Check } from 'lucide-react';
import { PRICING_TIERS } from '@/data/content';
import { LinkButton } from '@/components/ui/button';
import { StaggerContainer, StaggerItem } from '@/components/ui/motion';
import { cn } from '@/lib/utils';

export function PricingGrid() {
  const [annual, setAnnual] = useState(false);

  return (
    <div>
      {/* Interactive Monthly / Annual billing toggle */}
      <div className="mt-12 flex justify-center">
        <div
          role="group"
          aria-label="Billing interval"
          className="inline-flex items-center gap-1 rounded-full border border-white/12 bg-surface p-1.5"
        >
          <button
            type="button"
            onClick={() => setAnnual(false)}
            className={cn(
              'rounded-full px-6 py-2.5 text-sm font-bold uppercase tracking-wider transition-all cursor-pointer',
              !annual
                ? 'bg-brand text-white shadow-md'
                : 'text-ink-muted hover:text-white'
            )}
          >
            Monthly
          </button>
          <button
            type="button"
            onClick={() => setAnnual(true)}
            className={cn(
              'inline-flex items-center gap-2 rounded-full px-6 py-2.5 text-sm font-bold uppercase tracking-wider transition-all cursor-pointer',
              annual
                ? 'bg-brand text-white shadow-md'
                : 'text-ink-muted hover:text-white'
            )}
          >
            Annual
            <span className="rounded-full bg-emerald-500/20 px-2.5 py-0.5 text-[11px] font-bold text-emerald-300">
              Save 20%
            </span>
          </button>
        </div>
      </div>

      {/* Pricing Cards */}
      <StaggerContainer className="mt-12 grid grid-cols-1 gap-7 md:grid-cols-2 lg:grid-cols-3">
        {PRICING_TIERS.map((tier) => {
          const price = annual ? tier.annualPrice : tier.monthlyPrice;

          return (
            <StaggerItem key={tier.id}>
              <div
                className={cn(
                  'relative flex h-full flex-col justify-between rounded-[40px] border bg-surface px-7 py-11 transition-all duration-300 md:px-9',
                  tier.popular
                    ? 'border-brand shadow-[0_28px_80px_-20px_rgba(3,40,238,0.65)] ring-1 ring-brand/60'
                    : 'border-white/8 hover:border-brand/50'
                )}
              >
                {tier.popular ? (
                  <span className="absolute -top-3.5 right-8 rounded-full bg-white px-4 py-1 text-xs font-bold uppercase tracking-widest text-brand shadow-lg">
                    Most Popular
                  </span>
                ) : null}

                <div>
                  <span className="inline-flex h-9 items-center rounded-full bg-brand px-4 text-[13px] font-medium uppercase tracking-[0.06em] text-white">
                    {tier.badge}
                  </span>

                  <div className="mt-5 flex items-baseline gap-2">
                    <span className="ff-h2 text-white">${price}</span>
                    <span className="text-sm font-medium uppercase tracking-wider text-ink-subtle">
                      / month
                    </span>
                  </div>

                  {annual ? (
                    <p className="mt-1 text-xs font-medium text-emerald-300">
                      Billed ${price * 12} annually (save ${(tier.monthlyPrice - tier.annualPrice) * 12}/yr)
                    </p>
                  ) : null}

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
                          className="flex items-start gap-3 text-[16px] leading-snug text-ink-muted"
                        >
                          <span className="mt-1 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-brand/30 text-blue-300">
                            <Check className="h-3.5 w-3.5" />
                          </span>
                          <span>{feat}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>

                <div className="mt-10">
                  <LinkButton
                    href={`/contact?plan=${tier.id}`}
                    variant={tier.popular ? 'primary' : 'primary'}
                    className="w-full"
                  >
                    Contact Us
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
