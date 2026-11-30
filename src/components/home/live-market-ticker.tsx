'use client';

import Link from 'next/link';
import { ArrowUpRight, Radio, TrendingDown, TrendingUp } from 'lucide-react';
import { useMarketPortfolio } from '@/components/providers/market-portfolio-provider';
import { cn } from '@/lib/utils';

export function LiveMarketTicker() {
  const { tokens, wsConnected, priceFlash, formatPrice } = useMarketPortfolio();
  const featured = tokens.slice(0, 6);

  return (
    <section
      aria-label="Live cryptocurrency market prices"
      className="relative z-10 py-4"
    >
      <div className="ff-container">
        <div className="rounded-[28px] border border-white/10 bg-surface/80 p-4 backdrop-blur-md shadow-[0_20px_50px_-20px_rgba(3,40,238,0.45)] md:p-5">
          {/* Status bar */}
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3 border-b border-white/8 pb-3">
            <div className="flex items-center gap-2.5">
              <span
                className={cn(
                  'inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[11px] font-bold uppercase tracking-widest',
                  wsConnected
                    ? 'bg-emerald-500/15 text-emerald-300'
                    : 'bg-blue-500/20 text-blue-200'
                )}
              >
                <Radio
                  className={cn(
                    'h-3.5 w-3.5',
                    wsConnected && 'animate-pulse text-emerald-400'
                  )}
                />
                {wsConnected ? 'Live Stream' : 'Market Feed'}
              </span>
              <span className="text-xs text-ink-subtle">
                Click any asset to inspect interactive charts & simulate trades
              </span>
            </div>

            <Link
              href="/tokens"
              className="inline-flex items-center gap-1 text-xs font-bold uppercase tracking-widest text-blue-300 transition-colors hover:text-white"
            >
              All 18 Markets
              <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          {/* 6 Live Asset Tiles */}
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
            {featured.map((token) => {
              const positive = token.change24h >= 0;
              const flash = priceFlash[token.id];

              return (
                <Link
                  key={token.id}
                  href={`/tokens/${token.id}`}
                  className={cn(
                    'group rounded-2xl border border-white/6 bg-canvas/65 p-3.5 transition-all duration-300 hover:border-brand hover:bg-canvas',
                    flash === 'up' && 'border-emerald-400/50 bg-emerald-500/10',
                    flash === 'down' && 'border-rose-400/50 bg-rose-500/10'
                  )}
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span
                        className="h-2.5 w-2.5 rounded-full"
                        style={{ backgroundColor: token.accentColor }}
                      />
                      <span className="text-xs font-bold uppercase tracking-wider text-white">
                        {token.symbol}
                      </span>
                    </div>
                    <span
                      className={cn(
                        'inline-flex items-center gap-0.5 text-[11px] font-bold',
                        positive ? 'text-emerald-400' : 'text-rose-400'
                      )}
                    >
                      {positive ? (
                        <TrendingUp className="h-3 w-3" />
                      ) : (
                        <TrendingDown className="h-3 w-3" />
                      )}
                      {positive ? '+' : ''}
                      {token.change24h.toFixed(2)}%
                    </span>
                  </div>

                  <p
                    className={cn(
                      'mt-2 truncate text-[15px] font-bold transition-colors',
                      flash === 'up'
                        ? 'text-emerald-300'
                        : flash === 'down'
                          ? 'text-rose-300'
                          : 'text-white'
                    )}
                  >
                    {formatPrice(token.price)}
                  </p>
                  <p className="mt-0.5 truncate text-[11px] text-ink-subtle group-hover:text-ink-muted">
                    {token.name}
                  </p>
                </Link>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
