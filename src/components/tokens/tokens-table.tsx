'use client';

import { useMemo, useState } from 'react';
import Image from 'next/image';
import { ArrowUpDown, ExternalLink, Search, TrendingDown, TrendingUp } from 'lucide-react';
import { TOKENS, type TokenItem } from '@/data/tokens';
import { cn, formatCurrency, formatLargeUsd } from '@/lib/utils';

type SortKey = 'marketCap' | 'volume24h' | 'price' | 'change24h';

function Sparkline({ data, positive }: { data: number[]; positive: boolean }) {
  const min = Math.min(...data);
  const max = Math.max(...data);
  const range = max - min || 1;
  const width = 92;
  const height = 28;
  const points = data
    .map((val, idx) => {
      const x = (idx / (data.length - 1)) * width;
      const y = height - ((val - min) / range) * (height - 6) - 3;
      return `${x.toFixed(1)},${y.toFixed(1)}`;
    })
    .join(' ');

  return (
    <svg
      width={width}
      height={height}
      viewBox={`0 0 ${width} ${height}`}
      className="overflow-visible"
      aria-hidden="true"
    >
      <polyline
        fill="none"
        stroke={positive ? '#16d99a' : '#ff3b5c'}
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        points={points}
      />
    </svg>
  );
}

function TokenBadge({ token }: { token: TokenItem }) {
  if (token.icon) {
    return (
      <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-surface-elevated">
        <Image
          src={token.icon}
          alt={token.name}
          width={44}
          height={44}
          className="h-11 w-11"
        />
      </div>
    );
  }

  return (
    <div
      className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-xs font-bold text-white shadow-inner"
      style={{ backgroundColor: token.accentColor }}
    >
      {token.symbol}
    </div>
  );
}

export function TokensTable() {
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<'All' | TokenItem['category']>('All');
  const [sortKey, setSortKey] = useState<SortKey>('marketCap');
  const [sortAsc, setSortAsc] = useState(false);

  const handleSort = (key: SortKey) => {
    if (sortKey === key) {
      setSortAsc((prev) => !prev);
    } else {
      setSortKey(key);
      setSortAsc(false);
    }
  };

  const filteredTokens = useMemo(() => {
    const q = query.trim().toLowerCase();
    return TOKENS.filter((token) => {
      const matchesCategory = category === 'All' || token.category === category;
      const matchesQuery =
        !q ||
        token.name.toLowerCase().includes(q) ||
        token.symbol.toLowerCase().includes(q) ||
        token.description.toLowerCase().includes(q);
      return matchesCategory && matchesQuery;
    }).toSorted((a, b) => {
      const delta = a[sortKey] - b[sortKey];
      return sortAsc ? delta : -delta;
    });
  }, [query, category, sortKey, sortAsc]);

  return (
    <div className="mt-14">
      {/* Search & Category Controls */}
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div className="relative w-full md:max-w-sm">
          <Search className="pointer-events-none absolute top-1/2 left-5 h-5 w-5 -translate-y-1/2 text-ink-subtle" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search token name or symbol..."
            aria-label="Search tokens"
            className="h-[54px] w-full rounded-full border border-white/12 bg-surface pr-5 pl-13 text-[15px] text-white placeholder:text-ink-subtle outline-none transition-colors focus:border-brand"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {(['All', 'Layer 1', 'Payments', 'DeFi'] as const).map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategory(cat)}
              className={cn(
                'rounded-full px-5 py-2.5 text-sm font-medium transition-all cursor-pointer',
                category === cat
                  ? 'bg-brand text-white'
                  : 'bg-white/10 text-ink-muted hover:bg-white/15 hover:text-white'
              )}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Desktop Table Header */}
      <div className="mt-10 hidden grid-cols-12 items-center gap-4 border-b border-white/15 pb-5 text-xs font-bold uppercase tracking-[0.1em] text-ink-subtle lg:grid">
        <div className="col-span-3">Name</div>
        <div className="col-span-3">Description</div>
        <div className="col-span-2">
          <button
            type="button"
            onClick={() => handleSort('price')}
            className="inline-flex items-center gap-1.5 uppercase hover:text-white cursor-pointer"
          >
            Price / 24h
            <ArrowUpDown className="h-3.5 w-3.5" />
          </button>
        </div>
        <div className="col-span-2">
          <button
            type="button"
            onClick={() => handleSort('marketCap')}
            className="inline-flex items-center gap-1.5 uppercase hover:text-white cursor-pointer"
          >
            Market Cap & Vol
            <ArrowUpDown className="h-3.5 w-3.5" />
          </button>
        </div>
        <div className="col-span-1">7D Trend</div>
        <div className="col-span-1 text-right">Website</div>
      </div>

      {/* Token Rows */}
      <div className="divide-y divide-white/10 border-b border-white/10">
        {filteredTokens.length === 0 ? (
          <div className="py-16 text-center text-ink-muted">
            No tokens matched &ldquo;{query}&rdquo;. Try another symbol like BTC, ETH, or SOL.
          </div>
        ) : (
          filteredTokens.map((token) => {
            const positive = token.change24h >= 0;
            return (
              <div
                key={token.id}
                className="group grid grid-cols-1 gap-5 py-8 transition-colors hover:bg-surface/45 lg:grid-cols-12 lg:items-center lg:gap-4 lg:px-3"
              >
                {/* Name & Symbol */}
                <div className="flex items-center gap-4 lg:col-span-3">
                  <TokenBadge token={token} />
                  <div className="flex flex-wrap items-center gap-2.5">
                    <span className="text-[18px] font-bold text-white">
                      {token.name}
                    </span>
                    <span className="inline-flex h-6 items-center rounded-full bg-surface px-2.5 text-[11px] font-bold uppercase tracking-wider text-blue-200 border border-white/10">
                      {token.symbol}
                    </span>
                  </div>
                </div>

                {/* Description */}
                <div className="text-[15px] leading-relaxed text-ink-muted lg:col-span-3">
                  <span className="mb-1 block text-[11px] font-bold uppercase tracking-wider text-ink-subtle lg:hidden">
                    Description
                  </span>
                  {token.description}
                </div>

                {/* Price + 24h Change */}
                <div className="flex items-center justify-between lg:col-span-2 lg:block">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-ink-subtle lg:hidden">
                    Price / 24h
                  </span>
                  <div className="text-right lg:text-left">
                    <p className="text-[17px] font-bold text-white">
                      {formatCurrency(token.price)}
                    </p>
                    <p
                      className={cn(
                        'mt-1 inline-flex items-center gap-1 text-xs font-bold',
                        positive ? 'text-emerald-400' : 'text-rose-400'
                      )}
                    >
                      {positive ? (
                        <TrendingUp className="h-3.5 w-3.5" />
                      ) : (
                        <TrendingDown className="h-3.5 w-3.5" />
                      )}
                      {positive ? '+' : ''}
                      {token.change24h.toFixed(2)}%
                    </p>
                  </div>
                </div>

                {/* Market Cap & Volume */}
                <div className="space-y-1 text-[14px] lg:col-span-2">
                  <div className="flex items-center justify-between lg:block">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-ink-subtle lg:hidden">
                      Market Cap
                    </span>
                    <p className="font-semibold text-white">
                      {formatCurrency(token.marketCap, true)}
                    </p>
                  </div>
                  <div className="flex items-center justify-between lg:block">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-ink-subtle lg:hidden">
                      24h Volume
                    </span>
                    <p
                      className="text-xs text-ink-subtle"
                      title={formatLargeUsd(token.volume24h)}
                    >
                      Vol: {formatCurrency(token.volume24h, true)}
                    </p>
                  </div>
                </div>

                {/* 7D Sparkline */}
                <div className="hidden lg:col-span-1 lg:block">
                  <Sparkline data={token.sparkline} positive={positive} />
                </div>

                {/* Website Link */}
                <div className="lg:col-span-1 lg:text-right">
                  <a
                    href={token.website}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 border-b border-white/70 pb-0.5 text-[14px] font-medium text-white transition-colors hover:border-brand hover:text-blue-300"
                  >
                    Visit
                    <ExternalLink className="h-3.5 w-3.5" />
                  </a>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
