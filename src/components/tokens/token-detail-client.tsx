'use client';

import { useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  ArrowLeft,
  Bell,
  CheckCircle2,
  ExternalLink,
  Loader2,
  Star,
  Trash2,
  TrendingDown,
  TrendingUp,
} from 'lucide-react';
import type { TokenItem } from '@/data/tokens';
import type { ChartSource } from '@/lib/market-service';
import {
  calculateRangePosition,
  calculateTradeSummary,
  convertUsd,
  type AlertCondition,
  type ChartPoint,
  type ChartTimeframe,
} from '@/lib/finance';
import {
  STRATEGY_TAGS,
  type OrderType,
  type TradeStrategyTag,
} from '@/lib/trading-engine';
import { useMarketPortfolio } from '@/components/providers/market-portfolio-provider';
import { TokenAvatar } from '@/components/tokens/tokens-table';
import { cn } from '@/lib/utils';

const TIMEFRAMES: { label: string; value: ChartTimeframe }[] = [
  { label: '24H', value: '1' },
  { label: '7D', value: '7' },
  { label: '30D', value: '30' },
  { label: '1Y', value: '365' },
];

interface TokenDetailClientProps {
  initialToken: TokenItem;
  initialPoints: ChartPoint[];
  initialChartSource: ChartSource;
}

export function TokenDetailClient({
  initialToken,
  initialPoints,
  initialChartSource,
}: TokenDetailClientProps) {
  const {
    getTokenById,
    wsConnected,
    currency,
    usdToVndRate,
    formatPrice,
    portfolio,
    reservedCashUsd,
    getReservedAssetQty,
    alerts,
    isWatchlisted,
    toggleWatchlist,
    addPriceAlert,
    removePriceAlert,
    executeTrade,
  } = useMarketPortfolio();

  const token = getTokenById(initialToken.id) ?? initialToken;
  const starred = isWatchlisted(token.id);
  const holding = portfolio.valuations.find((v) => v.tokenId === token.id);
  const tokenAlerts = alerts.filter((a) => a.tokenId === token.id);
  const unreservedCashUsd = Math.max(0, portfolio.cashUsd - reservedCashUsd);
  const unreservedTokenQty = Math.max(
    0,
    (holding?.quantity ?? 0) - getReservedAssetQty(token.id)
  );

  // Chart state
  const [timeframe, setTimeframe] = useState<ChartTimeframe>('7');
  const [points, setPoints] = useState<ChartPoint[]>(initialPoints);
  const [chartSource, setChartSource] = useState<ChartSource>(initialChartSource);
  const [loadingChart, setLoadingChart] = useState(false);
  const requestIdRef = useRef(0);

  // Paper Trade Simulator state
  const [side, setSide] = useState<'buy' | 'sell'>('buy');
  const [orderType, setOrderType] = useState<OrderType>('market');
  const [triggerPriceInput, setTriggerPriceInput] = useState(() =>
    (initialToken.price * 0.97).toFixed(initialToken.price < 1 ? 4 : 2)
  );
  const [amountInput, setAmountInput] = useState('500');
  const [strategyTag, setStrategyTag] = useState<TradeStrategyTag>('DCA');
  const [tradeFeedback, setTradeFeedback] = useState<{
    type: 'success' | 'error';
    message: string;
  } | null>(null);

  // Live Price Alert form state
  const [alertCondition, setAlertCondition] = useState<AlertCondition>('above');
  const [alertTargetInput, setAlertTargetInput] = useState(() =>
    (initialToken.price * 1.03).toFixed(initialToken.price < 1 ? 4 : 2)
  );
  const [alertFeedback, setAlertFeedback] = useState<string | null>(null);

  const handleTimeframeChange = async (nextTf: ChartTimeframe) => {
    setTimeframe(nextTf);
    requestIdRef.current += 1;
    const reqId = requestIdRef.current;

    if (nextTf === '7') {
      setPoints(initialPoints);
      setChartSource(initialChartSource);
      setLoadingChart(false);
      return;
    }

    setLoadingChart(true);
    try {
      const res = await fetch(
        `/api/market/${encodeURIComponent(token.id)}/chart?days=${nextTf}`
      );
      if (!res.ok) return;
      const json = (await res.json()) as {
        points?: ChartPoint[];
        source?: ChartSource;
      };
      if (
        requestIdRef.current === reqId &&
        Array.isArray(json.points) &&
        json.points.length > 0
      ) {
        setPoints(json.points);
        if (json.source) setChartSource(json.source);
      }
    } finally {
      if (requestIdRef.current === reqId) {
        setLoadingChart(false);
      }
    }
  };

  const chartStats = useMemo(() => {
    if (points.length < 2) {
      return {
        periodChange: token.change24h,
        periodHigh: token.high24h,
        periodLow: token.low24h,
      };
    }
    const first = points[0].price;
    const last = points[points.length - 1].price;
    const periodChange = first > 0 ? ((last - first) / first) * 100 : 0;
    let periodHigh = points[0].price;
    let periodLow = points[0].price;
    for (const p of points) {
      if (p.price > periodHigh) periodHigh = p.price;
      if (p.price < periodLow) periodLow = p.price;
    }
    return { periodChange, periodHigh, periodLow };
  }, [points, token.change24h, token.high24h, token.low24h]);

  const positive = chartStats.periodChange >= 0;

  const displayChartData = useMemo(
    () =>
      points.map((pt) => ({
        label: pt.label,
        price: Number(
          convertUsd(pt.price, currency, usdToVndRate).toFixed(
            currency === 'VND' ? 0 : 4
          )
        ),
        priceUsd: pt.price,
      })),
    [points, currency, usdToVndRate]
  );

  const rangePosition = calculateRangePosition(
    token.price,
    token.low24h,
    token.high24h
  );

  const handleCreateAlert = (e: React.FormEvent) => {
    e.preventDefault();
    const target = Number(alertTargetInput);
    const res = addPriceAlert({
      tokenId: token.id,
      condition: alertCondition,
      targetPriceUsd: target,
    });
    if (!res.ok) {
      setAlertFeedback(res.error ?? 'Could not create alert.');
      return;
    }
    setAlertFeedback(
      `Alert set: notify when ${token.symbol} moves ${alertCondition} ${formatPrice(target)}.`
    );
  };

  const amountUsd = Math.max(0, Number(amountInput) || 0);
  const effectivePriceUsd =
    orderType === 'market'
      ? token.price
      : Math.max(0.0001, Number(triggerPriceInput) || token.price);

  const tradeSummary = useMemo(() => {
    if (side === 'sell' && orderType !== 'market') {
      const lockedQty = token.price > 0 ? amountUsd / token.price : 0;
      const triggerGross = lockedQty * effectivePriceUsd;
      const feeUsd = Number((triggerGross * 0.001).toFixed(2));
      return {
        grossUsd: Number(triggerGross.toFixed(2)),
        feeUsd,
        netUsd: Math.max(0, Number((triggerGross - feeUsd).toFixed(2))),
        quantity: lockedQty,
      };
    }
    return calculateTradeSummary({
      side,
      amountUsd,
      tokenPriceUsd: effectivePriceUsd,
    });
  }, [side, orderType, amountUsd, token.price, effectivePriceUsd]);

  const maxAvailableUsd =
    side === 'buy'
      ? unreservedCashUsd
      : unreservedTokenQty * token.price;

  const applyPercent = (pct: number) => {
    const val = Math.floor(maxAvailableUsd * pct * 100) / 100;
    setAmountInput(val > 0 ? val.toFixed(2) : '0');
    setTradeFeedback(null);
  };

  const handleTradeSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const res = executeTrade({
      tokenId: token.id,
      side,
      amountUsd,
      orderType,
      triggerPriceUsd:
        orderType === 'market' ? undefined : Number(triggerPriceInput) || 0,
      strategyTag,
    });
    if (!res.ok) {
      setTradeFeedback({
        type: 'error',
        message: res.error ?? 'Order failed.',
      });
      return;
    }

    if (res.openOrder) {
      setTradeFeedback({
        type: 'success',
        message: `${res.openOrder.type.replace('_', ' ').toUpperCase()} ${res.openOrder.side.toUpperCase()} ${token.symbol} queued at ${formatPrice(
          res.openOrder.triggerPriceUsd
        )}!`,
      });
      return;
    }

    setTradeFeedback({
      type: 'success',
      message: `${side === 'buy' ? 'Bought' : 'Sold'} ${res.transaction!.quantity.toFixed(
        token.price > 100 ? 5 : 3
      )} ${token.symbol} at ${formatPrice(token.price)}!`,
    });
  };

  const supplyPercent = token.maxSupply
    ? Math.min(100, (token.circulatingSupply / token.maxSupply) * 100)
    : null;
  const athDrawdown = ((token.price - token.allTimeHigh) / token.allTimeHigh) * 100;

  return (
    <div className="pt-[120px] pb-24 md:pt-[148px] md:pb-32">
      <div className="ff-container">
        {/* Top Breadcrumb */}
        <div className="flex flex-wrap items-center justify-between gap-4">
          <Link
            href="/tokens"
            className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-ink-muted transition-colors hover:text-white"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Live Markets
          </Link>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => toggleWatchlist(token.id)}
              className={cn(
                'inline-flex h-10 items-center gap-2 rounded-full border px-4 text-xs font-bold uppercase tracking-wider transition-colors cursor-pointer',
                starred
                  ? 'border-amber-400/50 bg-amber-400/15 text-amber-300'
                  : 'border-white/12 bg-surface text-white hover:border-brand'
              )}
            >
              <Star
                className={cn(
                  'h-3.5 w-3.5',
                  starred && 'fill-amber-400 text-amber-400'
                )}
              />
              {starred ? 'Watchlisted' : 'Watchlist'}
            </button>
            <a
              href={token.website}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex h-10 items-center gap-1.5 rounded-full border border-white/12 bg-surface px-4 text-xs font-bold uppercase tracking-wider text-white transition-colors hover:border-brand"
            >
              Website
              <ExternalLink className="h-3.5 w-3.5" />
            </a>
          </div>
        </div>

        {/* Main 12-Col Layout */}
        <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12">
          {/* Left 8 Cols: Price Header + Interactive Chart + Fundamentals */}
          <div className="space-y-8 lg:col-span-8">
            <div className="ff-card p-6 md:p-9">
              {/* Token Identity & Live Price */}
              <div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-end">
                <div className="flex items-center gap-4">
                  <TokenAvatar token={token} />
                  <div>
                    <div className="flex flex-wrap items-center gap-2.5">
                      <h1 className="text-2xl font-bold text-white md:text-3xl">
                        {token.name}
                      </h1>
                      <span className="rounded-full border border-white/15 bg-canvas px-3 py-1 text-xs font-bold uppercase tracking-wider text-blue-200">
                        {token.symbol}
                      </span>
                      <span className="rounded-full bg-brand/25 px-3 py-1 text-xs font-semibold text-blue-200">
                        {token.category}
                      </span>
                    </div>

                    <div className="mt-3 flex flex-wrap items-baseline gap-3">
                      <span className="tabular-nums text-3xl font-bold tracking-tight text-white md:text-4xl">
                        {formatPrice(token.price)}
                      </span>
                      <span
                        className={cn(
                          'tabular-nums inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-bold',
                          positive
                            ? 'bg-emerald-500/15 text-emerald-300'
                            : 'bg-rose-500/15 text-rose-300'
                        )}
                      >
                        {positive ? (
                          <TrendingUp className="h-3.5 w-3.5" />
                        ) : (
                          <TrendingDown className="h-3.5 w-3.5" />
                        )}
                        {positive ? '+' : ''}
                        {chartStats.periodChange.toFixed(2)}% ({TIMEFRAMES.find((t) => t.value === timeframe)?.label})
                      </span>
                      {wsConnected ? (
                        <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-widest text-ink-subtle">
                          <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                          Live
                        </span>
                      ) : null}
                    </div>
                  </div>
                </div>

                {/* Timeframe Switcher */}
                <div
                  role="tablist"
                  aria-label="Chart timeframe"
                  className="grid w-full grid-cols-4 rounded-full border border-white/10 bg-canvas p-1 sm:inline-flex sm:w-auto sm:self-end"
                >
                  {TIMEFRAMES.map((tf) => (
                    <button
                      key={tf.value}
                      type="button"
                      role="tab"
                      aria-selected={timeframe === tf.value}
                      onClick={() => handleTimeframeChange(tf.value)}
                      className={cn(
                        'rounded-full px-3 py-2 text-xs font-bold uppercase tracking-wider transition-all sm:px-4 cursor-pointer',
                        timeframe === tf.value
                          ? 'bg-brand text-white shadow'
                          : 'text-ink-muted hover:text-white'
                      )}
                    >
                      {tf.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Recharts Interactive Area Chart */}
              <div className="relative mt-7 h-[240px] w-full sm:mt-8 sm:h-[310px] md:h-[360px]">
                {loadingChart ? (
                  <div className="flex h-full items-center justify-center rounded-3xl bg-canvas/50">
                    <Loader2 className="h-7 w-7 animate-spin text-brand" />
                  </div>
                ) : (
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart
                      data={displayChartData}
                      margin={{ top: 10, right: 16, left: 4, bottom: 0 }}
                    >
                      <defs>
                        <linearGradient
                          id="tokenPriceGrad"
                          x1="0"
                          y1="0"
                          x2="0"
                          y2="1"
                        >
                          <stop
                            offset="0%"
                            stopColor={positive ? '#16d99a' : '#ff3b5c'}
                            stopOpacity={0.38}
                          />
                          <stop
                            offset="100%"
                            stopColor={positive ? '#16d99a' : '#ff3b5c'}
                            stopOpacity={0.01}
                          />
                        </linearGradient>
                      </defs>
                      <CartesianGrid
                        strokeDasharray="4 4"
                        stroke="rgba(255,255,255,0.07)"
                        vertical={false}
                      />
                      <XAxis
                        dataKey="label"
                        tick={{ fill: '#8d9bc9', fontSize: 11 }}
                        axisLine={false}
                        tickLine={false}
                        minTickGap={52}
                        padding={{ left: 6, right: 10 }}
                      />
                      <YAxis
                        hide
                        domain={['dataMin * 0.985', 'dataMax * 1.015']}
                      />
                      <Tooltip
                        content={({ active, payload }) => {
                          if (!active || !payload?.length) return null;
                          const pt = payload[0].payload as {
                            label: string;
                            priceUsd: number;
                          };
                          return (
                            <div className="rounded-2xl border border-white/15 bg-canvas px-4 py-3 text-xs shadow-2xl">
                              <p className="font-semibold text-ink-subtle">
                                {pt.label}
                              </p>
                              <p className="mt-1 text-base font-bold text-white">
                                {formatPrice(pt.priceUsd)}
                              </p>
                            </div>
                          );
                        }}
                      />
                      <Area
                        type="monotone"
                        dataKey="price"
                        stroke={positive ? '#16d99a' : '#ff3b5c'}
                        strokeWidth={2.5}
                        fill="url(#tokenPriceGrad)"
                        isAnimationActive={false}
                      />
                    </AreaChart>
                  </ResponsiveContainer>
                )}
              </div>

              <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-4 text-xs text-ink-subtle">
                <div className="tabular-nums flex flex-wrap items-center gap-x-5 gap-y-1.5">
                  <span>
                    Period High:{' '}
                    <strong className="text-white">
                      {formatPrice(chartStats.periodHigh)}
                    </strong>
                  </span>
                  <span>
                    Period Low:{' '}
                    <strong className="text-white">
                      {formatPrice(chartStats.periodLow)}
                    </strong>
                  </span>
                </div>
                <span className="uppercase tracking-wider">
                  Chart source:{' '}
                  {chartSource === 'coingecko'
                    ? 'CoinGecko Market API'
                    : chartSource === 'binance'
                      ? 'Binance Market API'
                      : 'Modelled Live Curve'}
                </span>
              </div>

              {/* 24H Intraday Range Bar */}
              <div className="mt-4 rounded-2xl border border-white/8 bg-canvas/55 px-4 py-3">
                <div className="tabular-nums flex items-center justify-between text-[11px] text-ink-subtle">
                  <span>
                    24H Low:{' '}
                    <strong className="text-white">
                      {formatPrice(token.low24h)}
                    </strong>
                  </span>
                  <span className="font-semibold uppercase tracking-wider text-blue-300">
                    24H Range
                  </span>
                  <span>
                    24H High:{' '}
                    <strong className="text-white">
                      {formatPrice(token.high24h)}
                    </strong>
                  </span>
                </div>
                <div className="relative mt-2 h-1.5 w-full rounded-full bg-surface-elevated">
                  <div
                    className="h-full rounded-full bg-brand"
                    style={{ width: `${rangePosition}%` }}
                  />
                  <span
                    aria-hidden="true"
                    className="absolute top-1/2 h-3 w-3 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-canvas bg-white shadow"
                    style={{ left: `${rangePosition}%` }}
                  />
                </div>
              </div>
            </div>

            {/* Market Fundamentals Grid — zero orphan gaps on mobile (2-col), tablet (2-col), & desktop (3-col) */}
            <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-3">
              <div className="ff-card p-4 sm:p-6">
                <p className="text-[11px] font-bold uppercase tracking-wider text-ink-subtle sm:text-xs">
                  Market Cap
                </p>
                <p className="tabular-nums mt-2 text-lg font-bold text-white sm:text-xl">
                  {formatPrice(token.marketCap, { compact: true })}
                </p>
              </div>

              <div className="ff-card p-4 sm:p-6">
                <p className="text-[11px] font-bold uppercase tracking-wider text-ink-subtle sm:text-xs">
                  24h Volume
                </p>
                <p className="tabular-nums mt-2 text-lg font-bold text-white sm:text-xl">
                  {formatPrice(token.volume24h, { compact: true })}
                </p>
              </div>

              <div className="ff-card p-4 sm:p-6">
                <p className="text-[11px] font-bold uppercase tracking-wider text-ink-subtle sm:text-xs">
                  All-Time High
                </p>
                <p className="tabular-nums mt-2 text-lg font-bold text-white sm:text-xl">
                  {formatPrice(token.allTimeHigh)}
                </p>
                <p className="tabular-nums mt-1 text-[11px] text-ink-subtle sm:text-xs">
                  {athDrawdown.toFixed(1)}% from peak
                </p>
              </div>

              <div className="ff-card p-4 sm:p-6">
                <p className="text-[11px] font-bold uppercase tracking-wider text-ink-subtle sm:text-xs">
                  Staking Yield
                </p>
                <p className="tabular-nums mt-2 text-lg font-bold text-emerald-400 sm:text-xl">
                  {token.stakingApy ? `${token.stakingApy}% APY` : 'Spot Only'}
                </p>
                <p className="mt-1 text-[11px] text-ink-subtle sm:text-xs">
                  {token.stakingApy
                    ? 'Daily compounding enabled'
                    : 'Zero-fee cold custody'}
                </p>
              </div>

              <div className="ff-card col-span-2 p-4 sm:p-6">
                <div className="flex items-center justify-between gap-2">
                  <p className="text-[11px] font-bold uppercase tracking-wider text-ink-subtle sm:text-xs">
                    Circulating Supply
                  </p>
                  {supplyPercent !== null ? (
                    <span className="tabular-nums text-xs font-bold text-blue-300">
                      {supplyPercent.toFixed(1)}% Mined
                    </span>
                  ) : null}
                </div>
                <p className="tabular-nums mt-2 text-lg font-bold text-white sm:text-xl">
                  {new Intl.NumberFormat('en-US', {
                    notation: 'compact',
                    maximumFractionDigits: 2,
                  }).format(token.circulatingSupply)}{' '}
                  {token.symbol}
                  {token.maxSupply ? (
                    <span className="ml-2 text-xs font-normal text-ink-subtle sm:text-sm">
                      / {new Intl.NumberFormat('en-US', { notation: 'compact' }).format(token.maxSupply)} max
                    </span>
                  ) : null}
                </p>
                {supplyPercent !== null ? (
                  <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-canvas">
                    <div
                      className="h-full rounded-full bg-brand"
                      style={{ width: `${supplyPercent}%` }}
                    />
                  </div>
                ) : null}
              </div>
            </div>

            {/* About Asset */}
            <div className="ff-card p-7 md:p-9">
              <h2 className="text-xl font-bold text-white">
                About {token.name}
              </h2>
              <p className="mt-3 text-[16px] leading-[1.75] text-ink-muted">
                {token.description}
              </p>
            </div>
          </div>

          {/* Right 4 Cols: Instant Paper Trade Simulator + Live Price Alert */}
          <div className="lg:col-span-4">
            <div className="sticky top-28 space-y-6">
              <div className="ff-card p-6 md:p-7">
                <div>
                  <p className="text-xs font-bold uppercase tracking-[0.1em] text-ink-subtle">
                    Paper Trading
                  </p>
                  <h2 className="mt-1.5 text-xl font-bold text-white">
                    Trade {token.symbol}
                  </h2>
                </div>

                {/* Live Position Snapshot when user holds this asset */}
                {holding ? (
                  <div className="mt-4 flex items-center justify-between gap-3 rounded-2xl border border-brand/35 bg-canvas/75 px-4 py-3 text-xs">
                    <div className="min-w-0">
                      <p className="text-[10px] font-bold uppercase tracking-wider text-blue-300">
                        Your Position
                      </p>
                      <p className="tabular-nums mt-0.5 truncate font-bold text-white">
                        {holding.quantity.toFixed(token.price > 100 ? 5 : 3)}{' '}
                        {token.symbol}
                      </p>
                    </div>
                    <div className="tabular-nums shrink-0 text-right">
                      <p className="font-bold text-white">
                        {formatPrice(holding.marketValueUsd)}
                      </p>
                      <p
                        className={cn(
                          'mt-0.5 font-semibold',
                          holding.unrealizedPnlUsd >= 0
                            ? 'text-emerald-400'
                            : 'text-rose-400'
                        )}
                      >
                        {holding.unrealizedPnlUsd >= 0 ? '+' : ''}
                        {holding.unrealizedPnlPercent.toFixed(2)}% PnL
                      </p>
                    </div>
                  </div>
                ) : null}

                {/* Order Type Pills */}
                <div className="mt-4 grid grid-cols-3 gap-1.5 rounded-2xl bg-canvas p-1">
                  {(
                    [
                      { id: 'market', label: 'Market' },
                      { id: 'limit', label: 'Limit' },
                      { id: 'stop_loss', label: 'Stop-Loss' },
                    ] as const
                  ).map((ot) => (
                    <button
                      key={ot.id}
                      type="button"
                      onClick={() => {
                        const nextSide = ot.id === 'stop_loss' ? 'sell' : side;
                        setOrderType(ot.id);
                        setSide(nextSide);
                        if (ot.id !== 'market') {
                          const mult =
                            ot.id === 'stop_loss'
                              ? 0.94
                              : nextSide === 'buy'
                                ? 0.97
                                : 1.05;
                          setTriggerPriceInput(
                            (token.price * mult).toFixed(token.price < 1 ? 4 : 2)
                          );
                        }
                        setTradeFeedback(null);
                      }}
                      className={cn(
                        'rounded-xl py-2 text-[11px] font-bold uppercase tracking-wider transition-colors cursor-pointer',
                        orderType === ot.id
                          ? 'bg-brand text-white'
                          : 'text-ink-muted hover:text-white'
                      )}
                    >
                      {ot.label}
                    </button>
                  ))}
                </div>

                {/* Buy / Sell Tabs */}
                <div className="mt-3 grid grid-cols-2 gap-1.5 rounded-full bg-canvas p-1.5">
                  <button
                    type="button"
                    disabled={orderType === 'stop_loss'}
                    onClick={() => {
                      setSide('buy');
                      if (orderType === 'limit') {
                        setTriggerPriceInput(
                          (token.price * 0.97).toFixed(token.price < 1 ? 4 : 2)
                        );
                      }
                      setTradeFeedback(null);
                    }}
                    className={cn(
                      'rounded-full py-2.5 text-xs font-bold uppercase tracking-widest transition-all cursor-pointer disabled:opacity-35 disabled:cursor-not-allowed',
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
                      if (orderType === 'limit') {
                        setTriggerPriceInput(
                          (token.price * 1.05).toFixed(token.price < 1 ? 4 : 2)
                        );
                      }
                      setTradeFeedback(null);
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

                {/* Available Balance */}
                <div className="mt-4 flex items-center justify-between rounded-2xl bg-canvas/70 px-4 py-3 text-xs">
                  <span className="text-ink-subtle">
                    {side === 'buy'
                      ? 'Unreserved Cash'
                      : `Available ${token.symbol}`}
                  </span>
                  <span className="tabular-nums font-bold text-white">
                    {side === 'buy'
                      ? formatPrice(unreservedCashUsd)
                      : `${unreservedTokenQty.toFixed(token.price > 100 ? 5 : 3)} ${token.symbol}`}
                  </span>
                </div>

                <form onSubmit={handleTradeSubmit} className="mt-4 space-y-4">
                  {orderType !== 'market' ? (
                    <div>
                      <label
                        htmlFor="trade-trigger-usd"
                        className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-ink-subtle"
                      >
                        {orderType === 'stop_loss'
                          ? 'Stop Trigger (USD)'
                          : 'Limit Price (USD)'}
                      </label>
                      <div className="relative">
                        <span className="pointer-events-none absolute top-1/2 left-4 -translate-y-1/2 text-sm font-bold text-ink-subtle">
                          $
                        </span>
                        <input
                          id="trade-trigger-usd"
                          type="number"
                          min={0}
                          step="any"
                          value={triggerPriceInput}
                          onChange={(e) => {
                            setTriggerPriceInput(e.target.value);
                            setTradeFeedback(null);
                          }}
                          className="tabular-nums h-[48px] w-full rounded-2xl border border-white/12 bg-canvas pr-14 pl-9 text-sm font-bold text-white outline-none focus:border-brand"
                        />
                        <span className="pointer-events-none absolute top-1/2 right-4 -translate-y-1/2 text-xs font-bold text-ink-subtle">
                          USD
                        </span>
                      </div>
                    </div>
                  ) : null}
                <div>
                  <label
                    htmlFor="trade-amount-usd"
                    className="mb-2 block text-xs font-bold uppercase tracking-wider text-ink-subtle"
                  >
                    Order Amount (USD Base)
                  </label>
                  <div className="relative">
                    <span className="pointer-events-none absolute top-1/2 left-5 -translate-y-1/2 text-base font-bold text-ink-subtle">
                      $
                    </span>
                    <input
                      id="trade-amount-usd"
                      type="number"
                      min={0}
                      step="any"
                      value={amountInput}
                      onChange={(e) => {
                        setAmountInput(e.target.value);
                        setTradeFeedback(null);
                      }}
                      className="h-[56px] w-full rounded-2xl border border-white/12 bg-canvas pr-16 pl-10 text-lg font-bold text-white outline-none transition-colors focus:border-brand"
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

                  {/* Quick percentage pills */}
                  <div className="mt-3 grid grid-cols-4 gap-2">
                    {[0.25, 0.5, 0.75, 1].map((pct) => (
                      <button
                        key={pct}
                        type="button"
                        onClick={() => applyPercent(pct)}
                        className="rounded-full bg-canvas/80 py-1.5 text-xs font-bold text-ink-muted transition-colors hover:bg-brand hover:text-white cursor-pointer"
                      >
                        {pct === 1 ? 'MAX' : `${pct * 100}%`}
                      </button>
                    ))}
                  </div>
                </div>

                  {/* Strategy Tag */}
                  <div>
                    <span className="mb-1.5 block text-[11px] font-bold uppercase tracking-wider text-ink-subtle">
                      Journal Tag
                    </span>
                    <div className="flex flex-wrap gap-1.5">
                      {STRATEGY_TAGS.map((tag) => (
                        <button
                          key={tag}
                          type="button"
                          onClick={() => setStrategyTag(tag)}
                          className={cn(
                            'rounded-full px-2.5 py-1 text-[10px] font-bold transition-colors cursor-pointer',
                            strategyTag === tag
                              ? tag === 'FOMO'
                                ? 'bg-amber-500 text-canvas'
                                : 'bg-brand text-white'
                              : 'bg-canvas/75 text-ink-subtle hover:text-white'
                          )}
                        >
                          {tag}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Order Preview Breakdown */}
                <div className="space-y-2.5 rounded-2xl border border-white/8 bg-canvas/65 p-4 text-xs">
                  <div className="flex justify-between">
                    <span className="text-ink-subtle">
                      {orderType === 'market' ? 'Live Market Price' : 'Target Trigger'}
                    </span>
                    <span className="tabular-nums font-semibold text-white">
                      {formatPrice(effectivePriceUsd)}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-ink-subtle">
                      Est. {token.symbol} {side === 'buy' ? 'Received' : 'Sold'}
                    </span>
                    <span className="tabular-nums font-bold text-white">
                      {tradeSummary.quantity.toFixed(effectivePriceUsd > 100 ? 6 : 4)}{' '}
                      {token.symbol}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-ink-subtle">Platform Fee (0.1%)</span>
                    <span className="tabular-nums text-ink-muted">
                      {formatPrice(tradeSummary.feeUsd)}
                    </span>
                  </div>
                  <div className="flex justify-between border-t border-white/10 pt-2.5 text-sm">
                    <span className="font-bold text-white">
                      {side === 'buy' ? 'Total Cost' : 'Net Proceeds'}
                    </span>
                    <span className="tabular-nums font-bold text-white">
                      {formatPrice(tradeSummary.netUsd)}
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
                  {orderType === 'market'
                    ? `Simulate ${side === 'buy' ? 'Buy' : 'Sell'} ${token.symbol}`
                    : `Place ${orderType === 'stop_loss' ? 'Stop-Loss' : `Limit ${side === 'buy' ? 'Buy' : 'Sell'}`} ${token.symbol}`}
                </button>
              </form>

              {tradeFeedback ? (
                <div
                  role="status"
                  className={cn(
                    'mt-4 rounded-2xl border p-4 text-xs leading-relaxed',
                    tradeFeedback.type === 'success'
                      ? 'border-emerald-400/30 bg-emerald-500/15 text-emerald-200'
                      : 'border-rose-400/30 bg-rose-500/15 text-rose-200'
                  )}
                >
                  <div className="flex items-start gap-2">
                    {tradeFeedback.type === 'success' ? (
                      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
                    ) : null}
                    <div>
                      <p className="font-semibold">{tradeFeedback.message}</p>
                      {tradeFeedback.type === 'success' ? (
                        <Link
                          href="/portfolio"
                          className="mt-1.5 inline-block font-bold text-white underline underline-offset-4"
                        >
                          View updated Portfolio & PnL →
                        </Link>
                      ) : null}
                    </div>
                  </div>
                </div>
              ) : null}

                <div className="mt-5 border-t border-white/10 pt-4 text-center">
                  <Link
                    href="/portfolio"
                    className="text-xs font-bold uppercase tracking-widest text-blue-300 transition-colors hover:text-white"
                  >
                    Open Full Portfolio Workspace →
                  </Link>
                </div>
              </div>

              {/* Live WebSocket Price Alert Card */}
              <div className="ff-card p-6">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="flex items-center gap-2 text-base font-bold text-white">
                    <Bell className="h-4 w-4 text-blue-300" />
                    Price Alert
                  </h3>
                  <span className="text-[11px] font-semibold uppercase tracking-wider text-ink-subtle">
                    Live Trigger
                  </span>
                </div>

                <form onSubmit={handleCreateAlert} className="mt-4 space-y-3">
                  <div className="grid grid-cols-2 gap-1.5 rounded-full bg-canvas p-1">
                    {(['above', 'below'] as const).map((cond) => (
                      <button
                        key={cond}
                        type="button"
                        onClick={() => {
                          setAlertCondition(cond);
                          setAlertFeedback(null);
                        }}
                        className={cn(
                          'rounded-full py-2 text-[11px] font-bold uppercase tracking-wider transition-colors cursor-pointer',
                          alertCondition === cond
                            ? 'bg-brand text-white'
                            : 'text-ink-muted hover:text-white'
                        )}
                      >
                        Price {cond}
                      </button>
                    ))}
                  </div>

                  <div className="flex gap-2">
                    <div className="relative flex-1">
                      <span className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-xs font-bold text-ink-subtle">
                        $
                      </span>
                      <input
                        type="number"
                        step="any"
                        min={0}
                        aria-label={`Target price in USD for ${token.symbol}`}
                        value={alertTargetInput}
                        onChange={(e) => {
                          setAlertTargetInput(e.target.value);
                          setAlertFeedback(null);
                        }}
                        className="tabular-nums h-11 w-full rounded-full border border-white/12 bg-canvas pr-3 pl-7 text-sm font-bold text-white outline-none focus:border-brand"
                      />
                    </div>
                    <button
                      type="submit"
                      className="h-11 shrink-0 rounded-full bg-white/10 px-4 text-xs font-bold uppercase tracking-wider text-white transition-colors hover:bg-brand cursor-pointer"
                    >
                      Set Alert
                    </button>
                  </div>
                  {currency === 'VND' && Number(alertTargetInput) > 0 ? (
                    <p className="tabular-nums text-[11px] text-ink-subtle">
                      Target in USD ≈ {formatPrice(Number(alertTargetInput))}
                    </p>
                  ) : null}
                </form>

                {alertFeedback ? (
                  <p role="status" className="mt-3 text-xs text-blue-200">
                    {alertFeedback}
                  </p>
                ) : null}

                {tokenAlerts.length > 0 ? (
                  <ul className="mt-4 space-y-2 border-t border-white/10 pt-3">
                    {tokenAlerts.map((alert) => (
                      <li
                        key={alert.id}
                        className="flex items-center justify-between gap-2 rounded-xl bg-canvas/65 px-3 py-2 text-xs"
                      >
                        <span className="tabular-nums text-white">
                          {alert.condition === 'above' ? '≥' : '≤'}{' '}
                          <strong>{formatPrice(alert.targetPriceUsd)}</strong>
                          {alert.triggeredAt ? (
                            <span className="ml-2 text-[10px] font-bold uppercase text-emerald-400">
                              Triggered
                            </span>
                          ) : null}
                        </span>
                        <button
                          type="button"
                          onClick={() => {
                            removePriceAlert(alert.id);
                            setAlertFeedback(null);
                          }}
                          aria-label="Delete price alert"
                          className="text-ink-subtle transition-colors hover:text-rose-300 cursor-pointer"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </li>
                    ))}
                  </ul>
                ) : null}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
