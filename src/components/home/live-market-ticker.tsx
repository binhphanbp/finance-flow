'use client';

import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';
import { useMarketPortfolio } from '@/components/providers/market-portfolio-provider';
import { cn } from '@/lib/utils';

export function LiveMarketTicker() {
  const { tokens, wsConnected, priceFlash, formatPrice } = useMarketPortfolio();
  const featured = tokens.slice(0, 6);

  return (
    <section
      aria-label="Live cryptocurrency market prices"
      className="relative z-10 border-y border-white/8 bg-surface/35"
    >
      <div className="ff-container">
        <div className="flex flex-col gap-4 py-4 lg:flex-row lg:items-center lg:justify-between lg:gap-8">
          {/* Subtle live status indicator */}
          <div className="flex shrink-0 items-center justify-between lg:justify-start lg:gap-3">
            <div className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.14em] text-ink-subtle">
              <span
                className={cn(
                  'h-1.5 w-1.5 rounded-full',
                  wsConnected ? 'bg-emerald-400' : 'bg-blue-400'
                )}
              />
              <span>{wsConnected ? 'Live' : 'Markets'}</span>
            </div>

            <Link
              href="/tokens"
              className="inline-flex items-center gap-1 text-[11px] font-bold uppercase tracking-[0.12em] text-white/75 transition-colors hover:text-white lg:hidden"
            >
              All Markets
              <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          {/* Hairline institutional market tape */}
          <div className="grid flex-1 grid-cols-2 gap-x-6 gap-y-3 sm:grid-cols-3 lg:flex lg:items-center lg:justify-between lg:gap-6">
            {featured.map((token) => {
              const positive = token.change24h >= 0;
              const flash = priceFlash[token.id];

              return (
                <Link
                  key={token.id}
                  href={`/tokens/${token.id}`}
                  className="group flex items-baseline justify-between gap-2.5 lg:justify-start"
                >
                  <span className="text-xs font-bold uppercase tracking-wider text-ink-subtle transition-colors group-hover:text-white">
                    {token.symbol}
                  </span>
                  <span
                    className={cn(
                      'tabular-nums text-[14px] font-bold transition-colors',
                      flash === 'up'
                        ? 'text-emerald-300'
                        : flash === 'down'
                          ? 'text-rose-300'
                          : 'text-white'
                    )}
                  >
                    {formatPrice(token.price)}
                  </span>
                  <span
                    className={cn(
                      'tabular-nums text-[12px] font-medium',
                      positive ? 'text-emerald-400' : 'text-rose-400'
                    )}
                  >
                    {positive ? '+' : ''}
                    {token.change24h.toFixed(2)}%
                  </span>
                </Link>
              );
            })}
          </div>

          <Link
            href="/tokens"
            className="hidden shrink-0 items-center gap-1 border-l border-white/10 pl-6 text-[11px] font-bold uppercase tracking-[0.12em] text-white/75 transition-colors hover:text-white lg:inline-flex"
          >
            All Markets
            <ArrowUpRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </div>
    </section>
  );
}
