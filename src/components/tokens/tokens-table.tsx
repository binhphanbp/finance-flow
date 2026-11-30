'use client';

import { useMemo, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import {
  ArrowUpDown,
  BarChart3,
  ExternalLink,
  Radio,
  Search,
  Star,
  TrendingDown,
  TrendingUp,
} from 'lucide-react';
import type { TokenCategory, TokenItem } from '@/data/tokens';
import { useMarketPortfolio } from '@/components/providers/market-portfolio-provider';
import { cn } from '@/lib/utils';

type SortKey = 'marketCap' | 'volume24h' | 'price' | 'change24h';
type CategoryFilter = 'All' | 'Watchlist' | TokenCategory;

function Sparkline({ data, positive }: { data: number[]; positive: boolean }) {
  const min = Math.min(...data);
  const max = Math.max(...data);
  const range = max - min || 1;
  const width = 92;
  const height = 28;
  const points = data
    .map((val, idx) => {
      const x = (idx / Math.max(1, data.length - 1)) * width;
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

export function TokenAvatar({ token }: { token: TokenItem }) {
  if (token.icon) {
    return (
      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-surface-elevated">
        <Image
          src={token.icon}
          alt={token.name}
          width={40}
          height={40}
          className="h-10 w-10"
        />
      </div>
    );
  }

  return (
    <div
      className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-[11px] font-bold text-white shadow-inner"
      style={{ backgroundColor: token.accentColor }}
    >
      {token.symbol.slice(0, 4)}
    </div>
  );
}

const CATEGORIES: CategoryFilter[] = [
  'All',
  'Watchlist',
  'Layer 1',
  'Layer 2',
  'DeFi',
  'Payments',
  'Stablecoin',
];

export function TokensTable() {
  const {
    tokens,
    wsConnected,
    source,
    priceFlash,
    formatPrice,
    watchlist,
    isWatchlisted,
    toggleWatchlist,
  } = useMarketPortfolio();

  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<CategoryFilter>('All');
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

  const marketStats = useMemo(() => {
    const totalMarketCap = tokens.reduce((sum, t) => sum + t.marketCap, 0);
    const totalVolume = tokens.reduce((sum, t) => sum + t.volume24h, 0);
    let topGainer = tokens[0];
    for (const t of tokens) {
      if (t.change24h > topGainer.change24h) topGainer = t;
    }
    return { totalMarketCap, totalVolume, topGainer };
  }, [tokens]);

  const filteredTokens = useMemo(() => {
    const q = query.trim().toLowerCase();
    return tokens
      .filter((token) => {
        const matchesCategory =
          category === 'All'
            ? true
            : category === 'Watchlist'
              ? isWatchlisted(token.id)
              : token.category === category;
        const matchesQuery =
          !q ||
          token.name.toLowerCase().includes(q) ||
          token.symbol.toLowerCase().includes(q) ||
          token.description.toLowerCase().includes(q);
        return matchesCategory && matchesQuery;
      })
      .toSorted((a, b) => {
        const delta = a[sortKey] - b[sortKey];
        return sortAsc ? delta : -delta;
      });
  }, [tokens, query, category, sortKey, sortAsc, isWatchlisted]);

  return (
    <div className="mt-12">
      {/* Live Market KPI Bar */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-[26px] border border-white/10 bg-surface/85 p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-ink-subtle">
              Market Feed
            </span>
            <span
              className={cn(
                'inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-widest',
                wsConnected
                  ? 'bg-emerald-500/15 text-emerald-300'
                  : 'bg-blue-500/20 text-blue-200'
              )}
            >
              <Radio
                className={cn(
                  'h-3 w-3',
                  wsConnected && 'animate-pulse text-emerald-400'
                )}
              />
              {wsConnected ? 'Live WS' : source}
            </span>
          </div>
          <p className="mt-2.5 text-2xl font-bold text-white">
            {formatPrice(marketStats.totalMarketCap, { compact: true })}
          </p>
          <p className="mt-1 text-xs text-ink-subtle">
            Total tracked cap ({tokens.length} assets)
          </p>
        </div>

        <div className="rounded-[26px] border border-white/10 bg-surface/85 p-5">
          <span className="text-xs font-bold uppercase tracking-wider text-ink-subtle">
            24h Global Volume
          </span>
          <p className="mt-2.5 text-2xl font-bold text-white">
            {formatPrice(marketStats.totalVolume, { compact: true })}
          </p>
          <p className="mt-1 text-xs text-ink-subtle">
            Across tracked spot pairs
          </p>
        </div>

        <Link
          href={`/tokens/${marketStats.topGainer.id}`}
          className="group rounded-[26px] border border-white/10 bg-surface/85 p-5 transition-colors hover:border-brand"
        >
          <span className="text-xs font-bold uppercase tracking-wider text-ink-subtle">
            Top 24h Gainer
          </span>
          <div className="mt-2.5 flex items-baseline gap-2">
            <span className="text-2xl font-bold text-white group-hover:text-blue-300">
              {marketStats.topGainer.symbol}
            </span>
            <span className="text-sm font-bold text-emerald-400">
              +{marketStats.topGainer.change24h.toFixed(2)}%
            </span>
          </div>
          <p className="mt-1 text-xs text-ink-subtle">
            {formatPrice(marketStats.topGainer.price)} • View chart →
          </p>
        </Link>

        <button
          type="button"
          onClick={() =>
            setCategory((prev) => (prev === 'Watchlist' ? 'All' : 'Watchlist'))
          }
          className={cn(
            'rounded-[26px] border p-5 text-left transition-colors cursor-pointer',
            category === 'Watchlist'
              ? 'border-brand bg-brand/25'
              : 'border-white/10 bg-surface/85 hover:border-brand'
          )}
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-ink-subtle">
              Your Watchlist
            </span>
            <Star className="h-4 w-4 fill-amber-400 text-amber-400" />
          </div>
          <p className="mt-2.5 text-2xl font-bold text-white">
            {watchlist.length} Saved
          </p>
          <p className="mt-1 text-xs text-ink-subtle">
            {category === 'Watchlist'
              ? 'Showing starred assets only'
              : 'Click to filter watchlist'}
          </p>
        </button>
      </div>

      {/* Search & Category Controls */}
      <div className="mt-9 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="relative w-full lg:max-w-sm">
          <Search className="pointer-events-none absolute top-1/2 left-5 h-5 w-5 -translate-y-1/2 text-ink-subtle" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search token name or symbol..."
            aria-label="Search tokens"
            className="h-[52px] w-full rounded-full border border-white/12 bg-surface pr-5 pl-13 text-[15px] text-white placeholder:text-ink-subtle outline-none transition-colors focus:border-brand"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategory(cat)}
              className={cn(
                'inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-bold uppercase tracking-wider transition-all cursor-pointer',
                category === cat
                  ? 'bg-brand text-white shadow-md'
                  : 'bg-white/10 text-ink-muted hover:bg-white/15 hover:text-white'
              )}
            >
              {cat === 'Watchlist' ? (
                <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
              ) : null}
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Desktop Table Header */}
      <div className="mt-9 hidden grid-cols-12 items-center gap-4 border-b border-white/15 pb-4 text-xs font-bold uppercase tracking-[0.1em] text-ink-subtle lg:grid">
        <div className="col-span-3">Asset</div>
        <div className="col-span-2">
          <button
            type="button"
            onClick={() => handleSort('price')}
            className="inline-flex items-center gap-1.5 uppercase hover:text-white cursor-pointer"
          >
            Price
            <ArrowUpDown className="h-3.5 w-3.5" />
          </button>
        </div>
        <div className="col-span-1">
          <button
            type="button"
            onClick={() => handleSort('change24h')}
            className="inline-flex items-center gap-1 uppercase hover:text-white cursor-pointer"
          >
            24h
            <ArrowUpDown className="h-3.5 w-3.5" />
          </button>
        </div>
        <div className="col-span-2">
          <button
            type="button"
            onClick={() => handleSort('marketCap')}
            className="inline-flex items-center gap-1.5 uppercase hover:text-white cursor-pointer"
          >
            Market Cap
            <ArrowUpDown className="h-3.5 w-3.5" />
          </button>
        </div>
        <div className="col-span-1">
          <button
            type="button"
            onClick={() => handleSort('volume24h')}
            className="inline-flex items-center gap-1 uppercase hover:text-white cursor-pointer"
          >
            Vol
            <ArrowUpDown className="h-3.5 w-3.5" />
          </button>
        </div>
        <div className="col-span-1">7D Trend</div>
        <div className="col-span-2 text-right">Action</div>
      </div>

      {/* Token Rows */}
      <div className="divide-y divide-white/10 border-b border-white/10">
        {filteredTokens.length === 0 ? (
          <div className="py-16 text-center text-ink-muted">
            {category === 'Watchlist'
              ? 'Your watchlist is empty. Click the star next to any token to track it here.'
              : `No tokens matched “${query}”. Try BTC, ETH, SOL, or LINK.`}
          </div>
        ) : (
          filteredTokens.map((token) => {
            const positive = token.change24h >= 0;
            const starred = isWatchlisted(token.id);
            const flash = priceFlash[token.id];

            return (
              <div
                key={token.id}
                className={cn(
                  'group grid grid-cols-1 gap-4 py-6 transition-colors hover:bg-surface/55 lg:grid-cols-12 lg:items-center lg:px-3',
                  flash === 'up' && 'bg-emerald-500/8',
                  flash === 'down' && 'bg-rose-500/8'
                )}
              >
                {/* Asset + Star */}
                <div className="flex items-center gap-3.5 lg:col-span-3">
                  <button
                    type="button"
                    onClick={() => toggleWatchlist(token.id)}
                    aria-label={
                      starred
                        ? `Remove ${token.name} from watchlist`
                        : `Add ${token.name} to watchlist`
                    }
                    className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-ink-subtle transition-colors hover:bg-white/10 hover:text-amber-400 cursor-pointer"
                  >
                    <Star
                      className={cn(
                        'h-4 w-4',
                        starred && 'fill-amber-400 text-amber-400'
                      )}
                    />
                  </button>

                  <Link
                    href={`/tokens/${token.id}`}
                    className="flex min-w-0 items-center gap-3"
                  >
                    <TokenAvatar token={token} />
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="truncate text-[16px] font-bold text-white transition-colors group-hover:text-blue-300">
                          {token.name}
                        </span>
                        <span className="inline-flex h-5 items-center rounded-full border border-white/10 bg-surface px-2 text-[10px] font-bold uppercase tracking-wider text-blue-200">
                          {token.symbol}
                        </span>
                      </div>
                      <p className="mt-0.5 text-xs text-ink-subtle">
                        {token.category}
                        {token.stakingApy ? ` • ${token.stakingApy}% APY` : ''}
                      </p>
                    </div>
                  </Link>
                </div>

                {/* Price */}
                <div className="flex items-center justify-between lg:col-span-2 lg:block">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-ink-subtle lg:hidden">
                    Price
                  </span>
                  <p
                    className={cn(
                      'text-[16px] font-bold transition-colors',
                      flash === 'up'
                        ? 'text-emerald-300'
                        : flash === 'down'
                          ? 'text-rose-300'
                          : 'text-white'
                    )}
                  >
                    {formatPrice(token.price)}
                  </p>
                </div>

                {/* 24h % */}
                <div className="flex items-center justify-between lg:col-span-1 lg:block">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-ink-subtle lg:hidden">
                    24h Change
                  </span>
                  <span
                    className={cn(
                      'inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-bold',
                      positive
                        ? 'bg-emerald-500/15 text-emerald-300'
                        : 'bg-rose-500/15 text-rose-300'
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

                {/* Market Cap */}
                <div className="flex items-center justify-between lg:col-span-2 lg:block">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-ink-subtle lg:hidden">
                    Market Cap
                  </span>
                  <p className="text-[15px] font-semibold text-white">
                    {formatPrice(token.marketCap, { compact: true })}
                  </p>
                </div>

                {/* 24h Volume */}
                <div className="flex items-center justify-between lg:col-span-1 lg:block">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-ink-subtle lg:hidden">
                    24h Vol
                  </span>
                  <p className="text-xs font-medium text-ink-muted">
                    {formatPrice(token.volume24h, { compact: true })}
                  </p>
                </div>

                {/* 7D Sparkline */}
                <div className="hidden lg:col-span-1 lg:block">
                  <Sparkline data={token.sparkline} positive={positive} />
                </div>

                {/* Actions */}
                <div className="flex items-center justify-end gap-2 lg:col-span-2">
                  <Link
                    href={`/tokens/${token.id}`}
                    className="inline-flex h-10 flex-1 items-center justify-center gap-1.5 rounded-full bg-brand px-4 text-xs font-bold uppercase tracking-wider text-white transition-all hover:bg-white hover:text-brand lg:flex-none"
                  >
                    <BarChart3 className="h-3.5 w-3.5" />
                    Chart & Trade
                  </Link>
                  <a
                    href={token.website}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`Visit ${token.name} official website`}
                    title="Official website"
                    className="flex h-10 w-10 items-center justify-center rounded-full border border-white/12 bg-surface text-ink-muted transition-colors hover:border-white/40 hover:text-white"
                  >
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
