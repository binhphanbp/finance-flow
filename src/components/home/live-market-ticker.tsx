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
        <div className="flex flex-col gap-3.5 py-4 xl:flex-row xl:items-center xl:justify-between xl:gap-6">
          {/* Subtle live status indicator */}
          <div className="flex shrink-0 items-center justify-between xl:justify-start xl:gap-3">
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
              className="inline-flex items-center gap-1 text-[11px] font-bold uppercase tracking-[0.12em] text-white/75 transition-colors hover:text-white xl:hidden"
            >
              All Markets
              <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          {/* Responsive institutional market tape: compact 2-line tiles on mobile/tablet, single-line on xl+ */}
          <div className="grid flex-1 grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-6 xl:flex xl:items-center xl:justify-between xl:gap-5">
            {featured.map((token) => {
              const positive = token.change24h >= 0;
              const flash = priceFlash[token.id];

              return (
                <Link
                  key={token.id}
                  href={`/tokens/${token.id}`}
                  className="group flex flex-col gap-1 rounded-2xl border border-white/6 bg-canvas/55 px-3 py-2.5 transition-colors hover:border-white/20 xl:flex-row xl:items-baseline xl:gap-2 xl:rounded-none xl:border-0 xl:bg-transparent xl:p-0"
                >
                  <div className="flex items-center justify-between gap-2 xl:contents">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-ink-subtle transition-colors group-hover:text-white xl:text-xs">
                      {token.symbol}
                    </span>
                    <span
                      className={cn(
                        'tabular-nums text-[11px] font-semibold xl:order-3 xl:text-[12px]',
                        positive ? 'text-emerald-400' : 'text-rose-400'
                      )}
                    >
                      {positive ? '+' : ''}
                      {token.change24h.toFixed(2)}%
                    </span>
                  </div>
                  <span
                    className={cn(
                      'tabular-nums truncate text-[14px] font-bold transition-colors xl:order-2',
                      flash === 'up'
                        ? 'text-emerald-300'
                        : flash === 'down'
                          ? 'text-rose-300'
                          : 'text-white'
                    )}
                  >
                    {formatPrice(token.price)}
                  </span>
                </Link>
              );
            })}
          </div>

          <Link
            href="/tokens"
            className="hidden shrink-0 items-center gap-1 border-l border-white/10 pl-5 text-[11px] font-bold uppercase tracking-[0.12em] text-white/75 transition-colors hover:text-white xl:inline-flex"
          >
            All Markets
            <ArrowUpRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </div>
    </section>
  );
}
