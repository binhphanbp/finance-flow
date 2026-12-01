'use client';

import { useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from 'recharts';
import {
  ArrowDownLeft,
  ArrowUpRight,
  Bell,
  CheckCircle2,
  Download,
  RotateCcw,
  Star,
  Trash2,
  TrendingDown,
  TrendingUp,
} from 'lucide-react';
import { calculateTradeSummary, generatePortfolioCsv } from '@/lib/finance';
import { useMarketPortfolio } from '@/components/providers/market-portfolio-provider';
import { TokenAvatar } from '@/components/tokens/tokens-table';
import { AssetPicker } from '@/components/portfolio/asset-picker';
import { cn } from '@/lib/utils';

const CASH_COLOR = '#33417a';

export function PortfolioDashboard() {
  const {
    tokens,
    wsConnected,
    currency,
    formatPrice,
    portfolio,
    transactions,
    watchlist,
    alerts,
    removePriceAlert,
    executeTrade,
    resetDemoPortfolio,
    getTokenById,
  } = useMarketPortfolio();

  const [selectedTokenId, setSelectedTokenId] = useState<string>('bitcoin');
  const [side, setSide] = useState<'buy' | 'sell'>('buy');
  const [amountInput, setAmountInput] = useState<string>('500');
  const [feedback, setFeedback] = useState<{
    type: 'success' | 'error';
    message: string;
  } | null>(null);
  const quickOrderRef = useRef<HTMLDivElement>(null);

  const selectedToken = getTokenById(selectedTokenId) ?? tokens[0];
  const selectedHolding = portfolio.valuations.find(
    (h) => h.tokenId === selectedToken.id
  );

  const allocationData = useMemo(() => {
    const slices = portfolio.valuations.map((val) => {
      const token = getTokenById(val.tokenId);
      const color = token?.accentColor ?? '#0328ee';
      return {
        name: val.symbol,
        fullName: val.name,
        valueUsd: Number(val.marketValueUsd.toFixed(2)),
        percent: val.allocationPercent,
        color,
        fill: color,
      };
    });

    if (portfolio.cashUsd > 0.01) {
      slices.push({
        name: 'USDT',
        fullName: 'Paper Cash (USD)',
        valueUsd: Number(portfolio.cashUsd.toFixed(2)),
        percent:
          portfolio.totalEquityUsd > 0
            ? (portfolio.cashUsd / portfolio.totalEquityUsd) * 100
            : 100,
        color: CASH_COLOR,
        fill: CASH_COLOR,
      });
    }

    return slices;
  }, [portfolio, getTokenById]);

  const watchlistedTokens = useMemo(
    () =>
      watchlist
        .map((id) => getTokenById(id))
        .filter((t): t is NonNullable<typeof t> => Boolean(t)),
    [watchlist, getTokenById]
  );

  const amountUsd = Math.max(0, Number(amountInput) || 0);
  const tradeSummary = useMemo(
    () =>
      calculateTradeSummary({
        side,
        amountUsd,
        tokenPriceUsd: selectedToken.price,
      }),
    [side, amountUsd, selectedToken.price]
  );

  const maxOrderUsd =
    side === 'buy'
      ? portfolio.cashUsd
      : (selectedHolding?.quantity ?? 0) * selectedToken.price;

  const handleOrder = (e: React.FormEvent) => {
    e.preventDefault();
    const result = executeTrade({
      tokenId: selectedToken.id,
      side,
      amountUsd,
    });
    if (!result.ok) {
      setFeedback({ type: 'error', message: result.error ?? 'Order failed.' });
      return;
    }

    setFeedback({
      type: 'success',
      message: `${side === 'buy' ? 'Purchased' : 'Sold'} ${result.transaction!.quantity.toFixed(
        selectedToken.price > 100 ? 5 : 3
      )} ${selectedToken.symbol} at ${formatPrice(selectedToken.price)}.`,
    });
  };

  const handleExportCsv = () => {
    const csv = generatePortfolioCsv(portfolio, transactions);
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    const dateStamp = new Date().toISOString().slice(0, 10);
    anchor.href = url;
    anchor.download = `financeflow-portfolio-${dateStamp}.csv`;
    document.body.appendChild(anchor);
    anchor.click();
    document.body.removeChild(anchor);
    URL.revokeObjectURL(url);
    setFeedback({
      type: 'success',
      message: `Exported portfolio holdings & ${transactions.length} ledger rows to CSV.`,
    });
  };

  const pnlPositive = portfolio.unrealizedPnlUsd >= 0;

  return (
    <div className="pt-[108px] pb-20 md:pt-[144px] md:pb-32">
      <div className="ff-container">
        {/* Page Header — clean editorial FinTech layout */}
        <div className="flex flex-col items-start justify-between gap-5 md:flex-row md:items-end">
          <div className="min-w-0">
            <h1 className="ff-h1 text-white">Portfolio</h1>
            <p className="mt-3 max-w-xl text-[15px] leading-relaxed text-ink-muted sm:text-[16px]">
              Simulate spot trades against live market prices, track real-time
              unrealized PnL, and manage your asset allocation in a $10,000
              paper-trading sandbox.
            </p>
          </div>

          <div className="flex w-full shrink-0 flex-wrap items-center justify-between gap-2.5 md:w-auto md:justify-end">
            <span className="inline-flex shrink-0 items-center gap-2 whitespace-nowrap text-xs font-bold uppercase tracking-[0.1em] text-ink-subtle">
              <span
                className={cn(
                  'h-2 w-2 shrink-0 rounded-full',
                  wsConnected ? 'bg-emerald-400' : 'bg-blue-400'
                )}
              />
              {wsConnected ? 'Live stream' : 'Synced feed'}
            </span>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleExportCsv}
                className="inline-flex h-10 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full border border-white/15 bg-surface px-4 text-xs font-bold uppercase tracking-wider text-white transition-colors hover:border-brand hover:bg-brand sm:h-11 sm:px-5 cursor-pointer"
              >
                <Download className="h-3.5 w-3.5 shrink-0" />
                Export CSV
              </button>

              <button
                type="button"
                onClick={() => {
                  resetDemoPortfolio();
                  setFeedback({
                    type: 'success',
                    message: 'Demo portfolio reset to starter $10,000 allocation.',
                  });
                }}
                className="inline-flex h-10 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full border border-white/15 bg-surface px-4 text-xs font-bold uppercase tracking-wider text-white transition-colors hover:border-brand hover:bg-brand sm:h-11 sm:px-5 cursor-pointer"
              >
                <RotateCcw className="h-3.5 w-3.5 shrink-0" />
                Reset $10K
              </button>
            </div>
          </div>
        </div>

        {/* 4 Summary KPI Cards — crisp 2x2 on mobile/tablet, 4-col on desktop */}
        <div className="mt-8 grid grid-cols-2 gap-3 sm:mt-10 sm:gap-5 lg:grid-cols-4">
          <div className="ff-card p-4 sm:p-6">
            <span className="text-[11px] font-bold uppercase tracking-[0.08em] text-ink-subtle sm:text-xs">
              Total Equity
            </span>
            <p className="tabular-nums mt-2 truncate text-xl font-bold tracking-tight text-white sm:mt-2.5 sm:text-2xl xl:text-3xl">
              {formatPrice(portfolio.totalEquityUsd, {
                compact: currency === 'VND',
              })}
            </p>
            <p className="mt-1 text-[11px] text-ink-subtle sm:mt-1.5 sm:text-xs">
              Crypto + Paper Cash
            </p>
          </div>

          <div className="ff-card p-4 sm:p-6">
            <span className="text-[11px] font-bold uppercase tracking-[0.08em] text-ink-subtle sm:text-xs">
              Unrealized PnL
            </span>
            <div className="mt-2 flex items-baseline gap-2 sm:mt-2.5">
              <p
                className={cn(
                  'tabular-nums truncate text-xl font-bold tracking-tight sm:text-2xl xl:text-3xl',
                  pnlPositive ? 'text-emerald-400' : 'text-rose-400'
                )}
              >
                {pnlPositive ? '+' : ''}
                {formatPrice(portfolio.unrealizedPnlUsd, {
                  compact: currency === 'VND',
                })}
              </p>
            </div>
            <p
              className={cn(
                'tabular-nums mt-1 inline-flex items-center gap-1 text-[11px] font-bold sm:mt-1.5 sm:text-xs',
                pnlPositive ? 'text-emerald-300' : 'text-rose-300'
              )}
            >
              {pnlPositive ? (
                <TrendingUp className="h-3.5 w-3.5 shrink-0" />
              ) : (
                <TrendingDown className="h-3.5 w-3.5 shrink-0" />
              )}
              <span>
                {pnlPositive ? '+' : ''}
                {portfolio.unrealizedPnlPercent.toFixed(2)}%
                <span className="hidden sm:inline"> vs cost basis</span>
              </span>
            </p>
          </div>

          <div className="ff-card p-4 sm:p-6">
            <span className="text-[11px] font-bold uppercase tracking-[0.08em] text-ink-subtle sm:text-xs">
              Available Cash
            </span>
            <p className="tabular-nums mt-2 truncate text-xl font-bold tracking-tight text-white sm:mt-2.5 sm:text-2xl xl:text-3xl">
              {formatPrice(portfolio.cashUsd, {
                compact: currency === 'VND',
              })}
            </p>
            <p className="mt-1 text-[11px] text-ink-subtle sm:mt-1.5 sm:text-xs">
              Paper USD buying power
            </p>
          </div>

          <div className="ff-card p-4 sm:p-6">
            <span className="text-[11px] font-bold uppercase tracking-[0.08em] text-ink-subtle sm:text-xs">
              Invested Assets
            </span>
            <p className="tabular-nums mt-2 truncate text-xl font-bold tracking-tight text-white sm:mt-2.5 sm:text-2xl xl:text-3xl">
              {formatPrice(portfolio.holdingsValueUsd, {
                compact: currency === 'VND',
              })}
            </p>
            <p className="mt-1 text-[11px] text-ink-subtle sm:mt-1.5 sm:text-xs">
              {portfolio.valuations.length} open{' '}
              {portfolio.valuations.length === 1 ? 'position' : 'positions'}
            </p>
          </div>
        </div>

        {/* Main 12-Col Workspace */}
        <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12">
          {/* Left 7 Cols: Allocation Donut + Holdings Table */}
          <div className="space-y-8 lg:col-span-7">
            {/* Allocation Card */}
            <div className="ff-card p-6 md:p-8">
              <div className="flex items-center justify-between">
                <h2 className="text-xl font-bold text-white">
                  Asset Allocation
                </h2>
                <span className="text-xs font-bold uppercase tracking-wider text-ink-subtle">
                  Live Weighting
                </span>
              </div>

              <div className="mt-6 grid grid-cols-1 items-center gap-6 sm:grid-cols-12">
                <div className="h-[210px] w-full min-w-0 sm:col-span-5">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={allocationData}
                        dataKey="valueUsd"
                        nameKey="name"
                        cx="50%"
                        cy="50%"
                        innerRadius={58}
                        outerRadius={88}
                        paddingAngle={3}
                        stroke="none"
                        isAnimationActive={false}
                      >
                        {allocationData.map((entry) => (
                          <Cell key={entry.name} fill={entry.color} />
                        ))}
                      </Pie>
                      <Tooltip
                        content={({ active, payload }) => {
                          if (!active || !payload?.length) return null;
                          const item = payload[0].payload as {
                            fullName: string;
                            valueUsd: number;
                            percent: number;
                          };
                          return (
                            <div className="rounded-2xl border border-white/15 bg-canvas px-4 py-2.5 text-xs shadow-xl">
                              <p className="font-bold text-white">
                                {item.fullName}
                              </p>
                              <p className="mt-0.5 text-blue-300">
                                {formatPrice(item.valueUsd)} (
                                {item.percent.toFixed(1)}%)
                              </p>
                            </div>
                          );
                        }}
                      />
                    </PieChart>
                  </ResponsiveContainer>
                </div>

                <div className="space-y-3 sm:col-span-7">
                  {allocationData.map((slice) => (
                    <div
                      key={slice.name}
                      className="flex items-center justify-between gap-3 text-sm"
                    >
                      <div className="flex items-center gap-2.5">
                        <span
                          className="h-3 w-3 shrink-0 rounded-full"
                          style={{ backgroundColor: slice.color }}
                        />
                        <span className="font-bold text-white">
                          {slice.name}
                        </span>
                        <span className="hidden text-xs text-ink-subtle sm:inline">
                          {slice.fullName}
                        </span>
                      </div>
                      <div className="tabular-nums shrink-0 text-right">
                        <span className="font-bold text-white">
                          {slice.percent.toFixed(1)}%
                        </span>
                        <span className="ml-2 text-xs text-ink-subtle">
                          ({formatPrice(slice.valueUsd, { compact: true })})
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Open Positions Table */}
            <div className="ff-card p-6 md:p-8">
              <div className="flex items-center justify-between gap-3">
                <h2 className="text-xl font-bold text-white">Your Holdings</h2>
                <Link
                  href="/tokens"
                  className="shrink-0 whitespace-nowrap text-xs font-bold uppercase tracking-widest text-blue-300 hover:text-white"
                >
                  Browse Markets →
                </Link>
              </div>

              {portfolio.valuations.length === 0 ? (
                <div className="mt-6 rounded-3xl bg-canvas/60 p-8 text-center text-sm text-ink-muted">
                  You currently hold 100% paper cash. Use the Quick Trade box to
                  simulate buying BTC, ETH, or SOL!
                </div>
              ) : (
                <div className="mt-6 divide-y divide-white/10">
                  {portfolio.valuations.map((pos) => {
                    const token = getTokenById(pos.tokenId);
                    const up = pos.unrealizedPnlUsd >= 0;

                    return (
                      <div
                        key={pos.tokenId}
                        className="flex flex-col justify-between gap-4 py-5 sm:flex-row sm:items-center"
                      >
                        <Link
                          href={`/tokens/${pos.tokenId}`}
                          className="flex items-center gap-3.5 group"
                        >
                          {token ? <TokenAvatar token={token} /> : null}
                          <div>
                            <p className="text-base font-bold text-white group-hover:text-blue-300">
                              {pos.name}{' '}
                              <span className="text-xs font-normal text-ink-subtle">
                                {pos.symbol}
                              </span>
                            </p>
                            <p className="mt-0.5 text-xs text-ink-subtle">
                              {pos.quantity.toFixed(
                                pos.currentPriceUsd > 100 ? 5 : 3
                              )}{' '}
                              {pos.symbol} • Avg{' '}
                              {formatPrice(pos.avgBuyPriceUsd)}
                            </p>
                          </div>
                        </Link>

                        <div className="flex items-center justify-between gap-4 sm:justify-end">
                          <div className="tabular-nums text-left sm:text-right">
                            <p className="text-base font-bold text-white">
                              {formatPrice(pos.marketValueUsd)}
                            </p>
                            <p
                              className={cn(
                                'mt-0.5 text-xs font-bold',
                                up ? 'text-emerald-400' : 'text-rose-400'
                              )}
                            >
                              {up ? '+' : ''}
                              {formatPrice(pos.unrealizedPnlUsd)} ({up ? '+' : ''}
                              {pos.unrealizedPnlPercent.toFixed(2)}%)
                            </p>
                          </div>

                          <button
                            type="button"
                            onClick={() => {
                              setSelectedTokenId(pos.tokenId);
                              setFeedback(null);
                              if (window.innerWidth < 1024) {
                                quickOrderRef.current?.scrollIntoView({
                                  behavior: 'smooth',
                                  block: 'center',
                                });
                              }
                            }}
                            className="shrink-0 rounded-full border border-white/15 bg-canvas px-4 py-2 text-xs font-bold uppercase tracking-wider text-white transition-colors hover:border-brand hover:bg-brand cursor-pointer"
                          >
                            Trade
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>

          {/* Right 5 Cols: Quick Order Ticket + Recent Activity */}
          <div className="space-y-8 lg:col-span-5">
            {/* Quick Trade Ticket */}
            <div ref={quickOrderRef} className="ff-card p-6 md:p-8 scroll-mt-24">
              <div className="flex items-center justify-between gap-3">
                <h2 className="text-xl font-bold text-white">
                  Quick Order
                </h2>
                <Link
                  href={`/tokens/${selectedToken.id}`}
                  className="shrink-0 whitespace-nowrap text-xs font-bold text-blue-300 hover:text-white"
                >
                  Open Chart →
                </Link>
              </div>

              <div className="mt-5 grid grid-cols-2 gap-1.5 rounded-full bg-canvas p-1.5">
                <button
                  type="button"
                  onClick={() => {
                    setSide('buy');
                    setFeedback(null);
                  }}
                  className={cn(
                    'rounded-full py-2.5 text-xs font-bold uppercase tracking-widest transition-all cursor-pointer',
                    side === 'buy'
                      ? 'bg-emerald-500 text-canvas shadow'
                      : 'text-ink-muted hover:text-white'
                  )}
                >
                  Buy
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setSide('sell');
                    setFeedback(null);
                  }}
                  className={cn(
                    'rounded-full py-2.5 text-xs font-bold uppercase tracking-widest transition-all cursor-pointer',
                    side === 'sell'
                      ? 'bg-rose-500 text-white shadow'
                      : 'text-ink-muted hover:text-white'
                  )}
                >
                  Sell
                </button>
              </div>

              <form onSubmit={handleOrder} className="mt-5 space-y-4">
                <div>
                  <span className="mb-2 block text-xs font-bold uppercase tracking-wider text-ink-subtle">
                    Select Asset
                  </span>
                  <AssetPicker
                    tokens={tokens}
                    selected={selectedToken}
                    onSelect={(id) => {
                      setSelectedTokenId(id);
                      setFeedback(null);
                    }}
                    formatPrice={formatPrice}
                  />
                </div>

                <div>
                  <div className="mb-2 flex flex-wrap items-center justify-between gap-1 text-xs">
                    <label
                      htmlFor="portfolio-amount"
                      className="font-bold uppercase tracking-wider text-ink-subtle"
                    >
                      Amount (USD)
                    </label>
                    <span className="tabular-nums text-ink-muted">
                      Avail:{' '}
                      <strong className="text-white">
                        ${maxOrderUsd.toFixed(2)}
                      </strong>
                      {currency === 'VND' ? (
                        <span className="ml-1 text-[11px] text-ink-subtle">
                          (≈ {formatPrice(maxOrderUsd, { compact: true })})
                        </span>
                      ) : null}
                    </span>
                  </div>
                  <div className="relative">
                    <span className="pointer-events-none absolute top-1/2 left-4 -translate-y-1/2 text-base font-bold text-ink-subtle">
                      $
                    </span>
                    <input
                      id="portfolio-amount"
                      type="number"
                      min={0}
                      step="any"
                      value={amountInput}
                      onChange={(e) => {
                        setAmountInput(e.target.value);
                        setFeedback(null);
                      }}
                      className="tabular-nums h-[52px] w-full rounded-2xl border border-white/12 bg-canvas pr-16 pl-9 text-base font-bold text-white outline-none focus:border-brand"
                    />
                    <span className="pointer-events-none absolute top-1/2 right-4 -translate-y-1/2 text-xs font-bold text-ink-subtle">
                      USD
                    </span>
                  </div>
                  {currency === 'VND' && amountUsd > 0 ? (
                    <p className="tabular-nums mt-1.5 text-right text-[11px] text-ink-subtle">
                      ≈ {formatPrice(amountUsd)}
                    </p>
                  ) : null}
                  <div className="mt-2.5 grid grid-cols-4 gap-2">
                    {[0.25, 0.5, 0.75, 1].map((pct) => (
                      <button
                        key={pct}
                        type="button"
                        onClick={() => {
                          const v = Math.floor(maxOrderUsd * pct * 100) / 100;
                          setAmountInput(v > 0 ? v.toFixed(2) : '0');
                          setFeedback(null);
                        }}
                        className="rounded-full bg-canvas/80 py-1.5 text-xs font-bold text-ink-muted transition-colors hover:bg-brand hover:text-white cursor-pointer"
                      >
                        {pct === 1 ? 'MAX' : `${pct * 100}%`}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="rounded-2xl bg-canvas/70 p-4 text-xs space-y-2">
                  <div className="flex justify-between">
                    <span className="text-ink-subtle">Est. Quantity</span>
                    <span className="font-bold text-white">
                      {tradeSummary.quantity.toFixed(
                        selectedToken.price > 100 ? 6 : 4
                      )}{' '}
                      {selectedToken.symbol}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-ink-subtle">Fee (0.1%)</span>
                    <span className="text-ink-muted">
                      {formatPrice(tradeSummary.feeUsd)}
                    </span>
                  </div>
                </div>

                <button
                  type="submit"
                  className={cn(
                    'flex h-[54px] w-full items-center justify-center rounded-full text-sm font-bold uppercase tracking-widest transition-all cursor-pointer active:scale-[0.98]',
                    side === 'buy'
                      ? 'bg-emerald-500 text-canvas hover:bg-emerald-400'
                      : 'bg-rose-500 text-white hover:bg-rose-400'
                  )}
                >
                  Simulate {side === 'buy' ? 'Buy' : 'Sell'}{' '}
                  {selectedToken.symbol}
                </button>
              </form>

              {feedback ? (
                <div
                  role="status"
                  className={cn(
                    'mt-4 flex items-start gap-2 rounded-2xl border p-3.5 text-xs',
                    feedback.type === 'success'
                      ? 'border-emerald-400/30 bg-emerald-500/15 text-emerald-200'
                      : 'border-rose-400/30 bg-rose-500/15 text-rose-200'
                  )}
                >
                  {feedback.type === 'success' ? (
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
                  ) : null}
                  <span>{feedback.message}</span>
                </div>
              ) : null}
            </div>

            {/* Transaction History */}
            <div className="ff-card p-6 md:p-8">
              <h2 className="text-xl font-bold text-white">Recent Activity</h2>
              <div className="mt-5 max-h-[300px] space-y-3 overflow-y-auto pr-1">
                {transactions.slice(0, 8).map((tx) => (
                  <div
                    key={tx.id}
                    className="flex items-center justify-between rounded-2xl bg-canvas/65 px-4 py-3 text-xs"
                  >
                    <div className="flex items-center gap-3">
                      <span
                        className={cn(
                          'flex h-8 w-8 items-center justify-center rounded-full',
                          tx.side === 'buy'
                            ? 'bg-emerald-500/15 text-emerald-400'
                            : 'bg-rose-500/15 text-rose-400'
                        )}
                      >
                        {tx.side === 'buy' ? (
                          <ArrowDownLeft className="h-4 w-4" />
                        ) : (
                          <ArrowUpRight className="h-4 w-4" />
                        )}
                      </span>
                      <div>
                        <p className="font-bold text-white">
                          {tx.side === 'buy' ? 'Bought' : 'Sold'} {tx.symbol}
                        </p>
                        <p className="text-[11px] text-ink-subtle">
                          {tx.quantity.toFixed(tx.priceUsd > 100 ? 5 : 3)} @{' '}
                          {formatPrice(tx.priceUsd)}
                        </p>
                      </div>
                    </div>
                    <div className="tabular-nums text-right">
                      <p className="font-bold text-white">
                        {formatPrice(tx.grossUsd)}
                      </p>
                      <p className="text-[10px] text-ink-subtle">
                        {new Date(tx.timestamp).toLocaleDateString('en-US', {
                          month: 'short',
                          day: 'numeric',
                          timeZone: 'UTC',
                        })}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Watchlist Strip */}
        {watchlistedTokens.length > 0 ? (
          <div className="mt-10 ff-card p-6 md:p-8">
            <div className="flex items-center justify-between gap-3">
              <h2 className="flex items-center gap-2 text-xl font-bold text-white">
                <Star className="h-5 w-5 fill-amber-400 text-amber-400" />
                Watchlist
              </h2>
              <Link
                href="/tokens"
                className="shrink-0 whitespace-nowrap text-xs font-bold uppercase tracking-widest text-blue-300 hover:text-white"
              >
                Manage Watchlist →
              </Link>
            </div>

            <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {watchlistedTokens.map((token) => {
                const up = token.change24h >= 0;
                return (
                  <Link
                    key={token.id}
                    href={`/tokens/${token.id}`}
                    className="group rounded-3xl border border-white/8 bg-canvas/65 p-5 transition-all hover:border-brand"
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <TokenAvatar token={token} />
                        <div>
                          <p className="text-sm font-bold text-white group-hover:text-blue-300">
                            {token.name}
                          </p>
                          <p className="text-xs text-ink-subtle">
                            {token.symbol}
                          </p>
                        </div>
                      </div>
                      <span
                        className={cn(
                          'rounded-full px-2.5 py-0.5 text-[11px] font-bold',
                          up
                            ? 'bg-emerald-500/15 text-emerald-300'
                            : 'bg-rose-500/15 text-rose-300'
                        )}
                      >
                        {up ? '+' : ''}
                        {token.change24h.toFixed(2)}%
                      </span>
                    </div>
                    <p className="mt-4 text-xl font-bold text-white">
                      {formatPrice(token.price)}
                    </p>
                  </Link>
                );
              })}
            </div>
          </div>
        ) : null}

        {/* Active Price Alerts (rendered when user creates alerts on token detail pages) */}
        {alerts.length > 0 ? (
          <div className="mt-8 ff-card p-6 md:p-8">
            <div className="flex items-center justify-between gap-3">
              <h2 className="flex items-center gap-2 text-xl font-bold text-white">
                <Bell className="h-5 w-5 text-blue-300" />
                Price Alerts
              </h2>
              <span className="text-xs font-bold uppercase tracking-wider text-ink-subtle">
                {alerts.length} Active
              </span>
            </div>

            <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {alerts.map((alert) => (
                <div
                  key={alert.id}
                  className="flex items-center justify-between gap-3 rounded-2xl border border-white/8 bg-canvas/65 px-4 py-3.5 text-xs"
                >
                  <div className="min-w-0">
                    <Link
                      href={`/tokens/${alert.tokenId}`}
                      className="font-bold text-white hover:text-blue-300"
                    >
                      {alert.symbol}{' '}
                      <span className="font-normal text-ink-muted">
                        {alert.condition}
                      </span>{' '}
                      <span className="tabular-nums">
                        {formatPrice(alert.targetPriceUsd)}
                      </span>
                    </Link>
                    <p
                      className={cn(
                        'mt-1 text-[11px] font-semibold uppercase tracking-wider',
                        alert.triggeredAt ? 'text-emerald-400' : 'text-blue-300'
                      )}
                    >
                      {alert.triggeredAt ? 'Triggered' : 'Monitoring live feed'}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => removePriceAlert(alert.id)}
                    aria-label={`Remove ${alert.symbol} price alert`}
                    className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-ink-subtle transition-colors hover:bg-white/10 hover:text-rose-300 cursor-pointer"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        ) : null}
      </div>
    </div>
  );
}
