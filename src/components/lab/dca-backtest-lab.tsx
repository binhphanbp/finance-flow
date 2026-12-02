'use client';

import { useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import {
  Area,
  CartesianGrid,
  ComposedChart,
  Line,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  ArrowUpRight,
  CalendarRange,
  Loader2,
  ShieldAlert,
  TrendingDown,
  TrendingUp,
} from 'lucide-react';
import {
  runDcaBacktest,
  type DailyCandle,
  type DcaCadenceDays,
} from '@/lib/dca-engine';
import { convertUsd } from '@/lib/finance';
import { useMarketPortfolio } from '@/components/providers/market-portfolio-provider';
import { AssetPicker } from '@/components/portfolio/asset-picker';
import { LinkButton } from '@/components/ui/button';
import { cn } from '@/lib/utils';

const HORIZONS = [
  { label: '90 Days', days: 90 },
  { label: '180 Days', days: 180 },
  { label: '1 Year', days: 365 },
] as const;

const CADENCES: { label: string; days: DcaCadenceDays }[] = [
  { label: 'Daily', days: 1 },
  { label: 'Weekly', days: 7 },
  { label: 'Bi-Weekly', days: 14 },
  { label: 'Monthly', days: 30 },
];

const USD_PRESETS = [25, 50, 100, 250] as const;
const VND_PRESETS_MILLION = [0.5, 1, 2, 5] as const;

interface DcaBacktestLabProps {
  initialTokenId: string;
  initialCandles: DailyCandle[];
  initialSource: 'binance' | 'simulated';
}

export function DcaBacktestLab({
  initialTokenId,
  initialCandles,
  initialSource,
}: DcaBacktestLabProps) {
  const { tokens, currency, usdToVndRate, formatPrice, getTokenById } =
    useMarketPortfolio();

  const [selectedTokenId, setSelectedTokenId] = useState(initialTokenId);
  const [days, setDays] = useState<90 | 180 | 365>(365);
  const [cadenceDays, setCadenceDays] = useState<DcaCadenceDays>(7);
  const [contributionUsd, setContributionUsd] = useState<number>(100);
  const [showLumpSum, setShowLumpSum] = useState<boolean>(true);
  const [candles, setCandles] = useState<DailyCandle[]>(initialCandles);
  const [dataSource, setDataSource] = useState<'binance' | 'simulated'>(
    initialSource
  );
  const [loading, setLoading] = useState(false);
  const reqRef = useRef(0);

  const selectedToken = getTokenById(selectedTokenId) ?? tokens[0];

  const loadHistory = async (nextTokenId: string, nextDays: 90 | 180 | 365) => {
    reqRef.current += 1;
    const reqId = reqRef.current;

    if (nextTokenId === initialTokenId && nextDays === 365) {
      setCandles(initialCandles);
      setDataSource(initialSource);
      setLoading(false);
      return;
    }

    setLoading(true);
    try {
      const res = await fetch(
        `/api/market/${encodeURIComponent(nextTokenId)}/history?days=${nextDays}`
      );
      if (!res.ok) return;
      const json = (await res.json()) as {
        candles?: DailyCandle[];
        source?: 'binance' | 'simulated';
      };
      if (
        reqRef.current === reqId &&
        Array.isArray(json.candles) &&
        json.candles.length > 0
      ) {
        setCandles(json.candles);
        if (json.source) setDataSource(json.source);
      }
    } finally {
      if (reqRef.current === reqId) {
        setLoading(false);
      }
    }
  };

  const handleSelectToken = (nextId: string) => {
    setSelectedTokenId(nextId);
    void loadHistory(nextId, days);
  };

  const handleSelectHorizon = (nextDays: 90 | 180 | 365) => {
    setDays(nextDays);
    void loadHistory(selectedTokenId, nextDays);
  };

  const result = useMemo(
    () =>
      runDcaBacktest({
        candles,
        contributionUsd,
        cadenceDays,
      }),
    [candles, contributionUsd, cadenceDays]
  );

  const chartData = useMemo(
    () =>
      result.series.map((pt) => ({
        label: pt.label,
        dca: Number(
          convertUsd(pt.dcaValueUsd, currency, usdToVndRate).toFixed(
            currency === 'VND' ? 0 : 2
          )
        ),
        invested: Number(
          convertUsd(pt.investedUsd, currency, usdToVndRate).toFixed(
            currency === 'VND' ? 0 : 2
          )
        ),
        lumpSum: Number(
          convertUsd(pt.lumpSumValueUsd, currency, usdToVndRate).toFixed(
            currency === 'VND' ? 0 : 2
          )
        ),
        dcaUsd: pt.dcaValueUsd,
        investedUsd: pt.investedUsd,
        lumpSumUsd: pt.lumpSumValueUsd,
      })),
    [result.series, currency, usdToVndRate]
  );

  const dcaPositive = result.dcaProfitUsd >= 0;

  return (
    <section className="relative overflow-x-clip pt-[110px] pb-24 md:pt-[148px] md:pb-32">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-20 left-1/2 -z-10 h-[420px] w-[720px] -translate-x-1/2 rounded-full bg-brand/18 blur-[130px]"
      />

      <div className="ff-container">
        {/* Header */}
        <div className="flex flex-col items-start justify-between gap-5 md:flex-row md:items-end">
          <div className="max-w-2xl">
            <h1 className="ff-h1 text-white">DCA Strategy Lab</h1>
            <p className="mt-3 text-[15px] leading-relaxed text-ink-muted sm:text-[16px]">
              Backtest recurring Dollar-Cost Averaging in{' '}
              <strong className="text-white">USD or VND</strong> against real
              historical daily candles and compare ROI &amp; Max Drawdown
              against Lump-Sum investing.
            </p>
          </div>

          <span className="inline-flex shrink-0 items-center gap-2 whitespace-nowrap text-xs font-bold uppercase tracking-[0.1em] text-ink-subtle">
            <CalendarRange className="h-4 w-4 text-blue-300" />
            {dataSource === 'binance'
              ? 'Binance Historical Klines'
              : 'Modelled Daily Curve'}
          </span>
        </div>

        {/* 4 Summary KPI Cards */}
        <div className="mt-8 grid grid-cols-2 gap-3 sm:mt-10 sm:gap-5 lg:grid-cols-4">
          <div className="ff-card p-4 sm:p-6">
            <span className="text-[11px] font-bold uppercase tracking-[0.08em] text-ink-subtle sm:text-xs">
              Total Invested
            </span>
            <p className="tabular-nums mt-2 truncate text-xl font-bold text-white sm:text-2xl xl:text-3xl">
              {formatPrice(result.totalInvestedUsd, {
                compact: currency === 'VND',
              })}
            </p>
            <p className="tabular-nums mt-1 text-[11px] text-ink-subtle sm:text-xs">
              {result.purchasesCount} recurring buys
            </p>
          </div>

          <div className="ff-card p-4 sm:p-6">
            <span className="text-[11px] font-bold uppercase tracking-[0.08em] text-ink-subtle sm:text-xs">
              Final DCA Value
            </span>
            <p className="tabular-nums mt-2 truncate text-xl font-bold text-white sm:text-2xl xl:text-3xl">
              {formatPrice(result.finalDcaValueUsd, {
                compact: currency === 'VND',
              })}
            </p>
            <p
              className={cn(
                'tabular-nums mt-1 inline-flex items-center gap-1 text-[11px] font-bold sm:text-xs',
                dcaPositive ? 'text-emerald-400' : 'text-rose-400'
              )}
            >
              {dcaPositive ? (
                <TrendingUp className="h-3.5 w-3.5 shrink-0" />
              ) : (
                <TrendingDown className="h-3.5 w-3.5 shrink-0" />
              )}
              {dcaPositive ? '+' : ''}
              {result.dcaRoiPercent.toFixed(2)}% ROI
            </p>
          </div>

          <div className="ff-card p-4 sm:p-6">
            <span className="text-[11px] font-bold uppercase tracking-[0.08em] text-ink-subtle sm:text-xs">
              Avg Entry Price
            </span>
            <p className="tabular-nums mt-2 truncate text-xl font-bold text-white sm:text-2xl xl:text-3xl">
              {formatPrice(result.avgEntryPriceUsd, {
                compact: currency === 'VND',
              })}
            </p>
            <p className="tabular-nums mt-1 truncate text-[11px] text-ink-subtle sm:text-xs">
              Close:{' '}
              {formatPrice(result.currentSpotUsd, {
                compact: currency === 'VND',
              })}
            </p>
          </div>

          <div className="ff-card p-4 sm:p-6">
            <span className="text-[11px] font-bold uppercase tracking-[0.08em] text-ink-subtle sm:text-xs">
              DCA Max Drawdown
            </span>
            <p className="tabular-nums mt-2 text-xl font-bold text-amber-300 sm:text-2xl xl:text-3xl">
              -{result.dcaMaxDrawdownPercent.toFixed(1)}%
            </p>
            <p className="tabular-nums mt-1 text-[11px] text-ink-subtle sm:text-xs">
              vs -{result.lumpSumMaxDrawdownPercent.toFixed(1)}% Lump-Sum
            </p>
          </div>
        </div>

        {/* Main 12-Col Lab Grid */}
        <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12">
          {/* Controls Column */}
          <div className="ff-card space-y-6 p-6 md:p-8 lg:col-span-4">
            <div>
              <span className="mb-2 block text-xs font-bold uppercase tracking-[0.08em] text-ink-subtle">
                Asset to Backtest
              </span>
              <AssetPicker
                tokens={tokens}
                selected={selectedToken}
                onSelect={handleSelectToken}
                formatPrice={formatPrice}
              />
            </div>

            <div>
              <span className="mb-2 block text-xs font-bold uppercase tracking-[0.08em] text-ink-subtle">
                Historical Window
              </span>
              <div className="grid grid-cols-3 gap-2">
                {HORIZONS.map((h) => (
                  <button
                    key={h.days}
                    type="button"
                    onClick={() => handleSelectHorizon(h.days)}
                    className={cn(
                      'rounded-full py-2.5 text-xs font-bold uppercase tracking-wider transition-colors cursor-pointer',
                      days === h.days
                        ? 'bg-brand text-white'
                        : 'bg-canvas/75 text-ink-muted hover:text-white'
                    )}
                  >
                    {h.label}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <span className="mb-2 block text-xs font-bold uppercase tracking-[0.08em] text-ink-subtle">
                Purchase Cadence
              </span>
              <div className="grid grid-cols-2 gap-2">
                {CADENCES.map((c) => (
                  <button
                    key={c.days}
                    type="button"
                    onClick={() => setCadenceDays(c.days)}
                    className={cn(
                      'rounded-full py-2.5 text-xs font-bold uppercase tracking-wider transition-colors cursor-pointer',
                      cadenceDays === c.days
                        ? 'bg-brand text-white'
                        : 'bg-canvas/75 text-ink-muted hover:text-white'
                    )}
                  >
                    {c.label}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <div className="mb-2 flex items-baseline justify-between gap-2">
                <label
                  htmlFor="dca-contrib-usd"
                  className="text-xs font-bold uppercase tracking-[0.08em] text-ink-subtle"
                >
                  Per Purchase ({currency})
                </label>
                <span className="tabular-nums text-sm font-bold text-white">
                  {formatPrice(contributionUsd)}
                </span>
              </div>

              <input
                id="dca-contrib-usd"
                type="range"
                min={10}
                max={500}
                step={5}
                value={Math.min(500, Math.round(contributionUsd))}
                onChange={(e) => setContributionUsd(Number(e.target.value))}
                className="h-1.5 w-full cursor-pointer appearance-none rounded-full bg-canvas accent-brand"
              />

              <div className="mt-3 grid grid-cols-4 gap-2">
                {currency === 'VND'
                  ? VND_PRESETS_MILLION.map((mil) => {
                      const usdVal = Number(
                        ((mil * 1_000_000) / usdToVndRate).toFixed(6)
                      );
                      const active = Math.abs(contributionUsd - usdVal) < 2;
                      return (
                        <button
                          key={mil}
                          type="button"
                          onClick={() => setContributionUsd(usdVal)}
                          className={cn(
                            'tabular-nums rounded-full py-2 text-[11px] font-bold transition-colors cursor-pointer',
                            active
                              ? 'bg-white text-brand'
                              : 'bg-canvas/75 text-ink-muted hover:text-white'
                          )}
                        >
                          {mil < 1 ? `${mil * 1000}K ₫` : `${mil}M ₫`}
                        </button>
                      );
                    })
                  : USD_PRESETS.map((preset) => (
                      <button
                        key={preset}
                        type="button"
                        onClick={() => setContributionUsd(preset)}
                        className={cn(
                          'tabular-nums rounded-full py-2 text-xs font-bold transition-colors cursor-pointer',
                          Math.abs(contributionUsd - preset) < 1
                            ? 'bg-white text-brand'
                            : 'bg-canvas/75 text-ink-muted hover:text-white'
                        )}
                      >
                        ${preset}
                      </button>
                    ))}
              </div>
            </div>

            <label className="flex items-center justify-between rounded-2xl border border-white/8 bg-canvas/55 px-4 py-3 text-xs font-medium text-white cursor-pointer">
              <span>Overlay Lump-Sum benchmark</span>
              <input
                type="checkbox"
                checked={showLumpSum}
                onChange={(e) => setShowLumpSum(e.target.checked)}
                className="h-4 w-4 accent-brand"
              />
            </label>

            <div className="pt-2">
              <LinkButton
                href={`/tokens/${selectedToken.id}`}
                size="sm"
                className="w-full"
              >
                Practice {selectedToken.symbol} in Sandbox
                <ArrowUpRight className="h-4 w-4" />
              </LinkButton>
            </div>
          </div>

          {/* Chart + DCA vs Lump-Sum Comparison */}
          <div className="space-y-6 lg:col-span-8">
            <div className="ff-card p-5 sm:p-7 md:p-8">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="text-xl font-bold text-white">
                    {selectedToken.name} ({selectedToken.symbol}) Equity Curve
                  </h2>
                  <p className="mt-1 text-xs text-ink-subtle">
                    Accumulated{' '}
                    <strong className="tabular-nums text-white">
                      {result.totalCoins.toFixed(
                        selectedToken.price > 100 ? 5 : 2
                      )}{' '}
                      {selectedToken.symbol}
                    </strong>{' '}
                    across {result.purchasesCount} automated entries (0.1% fee
                    included)
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-4 text-[11px] font-bold uppercase tracking-wider">
                  <span className="inline-flex items-center gap-1.5 text-emerald-300">
                    <span className="h-2 w-2 rounded-full bg-emerald-400" />
                    DCA Value
                  </span>
                  <span className="inline-flex items-center gap-1.5 text-ink-subtle">
                    <span className="h-2 w-2 rounded-full bg-slate-400" />
                    Cost Basis
                  </span>
                  {showLumpSum ? (
                    <span className="inline-flex items-center gap-1.5 text-blue-300">
                      <span className="h-2 w-2 rounded-full bg-blue-400" />
                      Lump-Sum
                    </span>
                  ) : null}
                </div>
              </div>

              <div className="mt-6 h-[270px] w-full sm:h-[330px]">
                {loading ? (
                  <div className="flex h-full items-center justify-center rounded-3xl bg-canvas/55">
                    <Loader2 className="h-7 w-7 animate-spin text-brand" />
                  </div>
                ) : (
                  <ResponsiveContainer width="100%" height="100%">
                    <ComposedChart
                      data={chartData}
                      margin={{ top: 10, right: 8, left: 0, bottom: 0 }}
                    >
                      <defs>
                        <linearGradient id="dcaFill" x1="0" y1="0" x2="0" y2="1">
                          <stop
                            offset="0%"
                            stopColor="#16d99a"
                            stopOpacity={0.35}
                          />
                          <stop
                            offset="100%"
                            stopColor="#16d99a"
                            stopOpacity={0.01}
                          />
                        </linearGradient>
                      </defs>
                      <CartesianGrid
                        strokeDasharray="4 4"
                        stroke="rgba(255,255,255,0.06)"
                        vertical={false}
                      />
                      <XAxis
                        dataKey="label"
                        tick={{ fill: '#8d9bc9', fontSize: 11 }}
                        axisLine={false}
                        tickLine={false}
                        minTickGap={30}
                      />
                      <YAxis hide domain={['auto', 'auto']} />
                      <Tooltip
                        content={({ active, payload }) => {
                          if (!active || !payload?.length) return null;
                          const pt = payload[0].payload as {
                            label: string;
                            dcaUsd: number;
                            investedUsd: number;
                            lumpSumUsd: number;
                          };
                          return (
                            <div className="rounded-2xl border border-white/15 bg-canvas px-4 py-3 text-xs shadow-2xl space-y-1">
                              <p className="font-bold text-ink-subtle">
                                {pt.label}
                              </p>
                              <p className="tabular-nums font-bold text-emerald-300">
                                DCA Value: {formatPrice(pt.dcaUsd)}
                              </p>
                              <p className="tabular-nums text-white/80">
                                Invested: {formatPrice(pt.investedUsd)}
                              </p>
                              {showLumpSum ? (
                                <p className="tabular-nums text-blue-300">
                                  Lump-Sum: {formatPrice(pt.lumpSumUsd)}
                                </p>
                              ) : null}
                            </div>
                          );
                        }}
                      />
                      <Area
                        type="monotone"
                        dataKey="dca"
                        stroke="#16d99a"
                        strokeWidth={2.4}
                        fill="url(#dcaFill)"
                        isAnimationActive={false}
                      />
                      <Line
                        type="monotone"
                        dataKey="invested"
                        stroke="#8d9bc9"
                        strokeWidth={1.6}
                        strokeDasharray="5 4"
                        dot={false}
                        isAnimationActive={false}
                      />
                      {showLumpSum ? (
                        <Line
                          type="monotone"
                          dataKey="lumpSum"
                          stroke="#60a5fa"
                          strokeWidth={1.8}
                          dot={false}
                          isAnimationActive={false}
                        />
                      ) : null}
                    </ComposedChart>
                  </ResponsiveContainer>
                )}
              </div>
            </div>

            {/* DCA vs Lump-Sum Quantitative Benchmark Card */}
            <div className="ff-card p-6 md:p-8">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h3 className="text-lg font-bold text-white">
                  DCA vs Lump-Sum Benchmark
                </h3>
                <span className="rounded-full bg-brand/25 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-blue-200">
                  {result.dcaMaxDrawdownPercent <=
                  result.lumpSumMaxDrawdownPercent
                    ? `DCA cut peak drawdown by ${(
                        result.lumpSumMaxDrawdownPercent -
                        result.dcaMaxDrawdownPercent
                      ).toFixed(1)}%`
                    : 'Momentum favored early entry'}
                </span>
              </div>

              <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="rounded-2xl border border-emerald-400/25 bg-canvas/65 p-5">
                  <p className="text-xs font-bold uppercase tracking-wider text-emerald-300">
                    Recurring DCA ({CADENCES.find((c) => c.days === cadenceDays)?.label})
                  </p>
                  <p className="tabular-nums mt-2 text-2xl font-bold text-white">
                    {formatPrice(result.finalDcaValueUsd, {
                      compact: currency === 'VND',
                    })}
                  </p>
                  <div className="tabular-nums mt-3 space-y-1.5 text-xs text-ink-muted">
                    <p>
                      Net PnL:{' '}
                      <strong
                        className={
                          result.dcaProfitUsd >= 0
                            ? 'text-emerald-400'
                            : 'text-rose-400'
                        }
                      >
                        {result.dcaProfitUsd >= 0 ? '+' : ''}
                        {formatPrice(result.dcaProfitUsd, {
                          compact: currency === 'VND',
                        })}{' '}
                        ({result.dcaRoiPercent >= 0 ? '+' : ''}
                        {result.dcaRoiPercent.toFixed(2)}%)
                      </strong>
                    </p>
                    <p>
                      Peak-to-Trough Drawdown:{' '}
                      <strong className="text-white">
                        -{result.dcaMaxDrawdownPercent.toFixed(1)}%
                      </strong>
                    </p>
                  </div>
                </div>

                <div className="rounded-2xl border border-white/10 bg-canvas/65 p-5">
                  <p className="text-xs font-bold uppercase tracking-wider text-blue-300">
                    All-In Lump Sum (Day 1)
                  </p>
                  <p className="tabular-nums mt-2 text-2xl font-bold text-white">
                    {formatPrice(result.lumpSumFinalValueUsd, {
                      compact: currency === 'VND',
                    })}
                  </p>
                  <div className="tabular-nums mt-3 space-y-1.5 text-xs text-ink-muted">
                    <p>
                      Net PnL:{' '}
                      <strong
                        className={
                          result.lumpSumProfitUsd >= 0
                            ? 'text-emerald-400'
                            : 'text-rose-400'
                        }
                      >
                        {result.lumpSumProfitUsd >= 0 ? '+' : ''}
                        {formatPrice(result.lumpSumProfitUsd, {
                          compact: currency === 'VND',
                        })}{' '}
                        ({result.lumpSumRoiPercent >= 0 ? '+' : ''}
                        {result.lumpSumRoiPercent.toFixed(2)}%)
                      </strong>
                    </p>
                    <p>
                      Peak-to-Trough Drawdown:{' '}
                      <strong className="text-white">
                        -{result.lumpSumMaxDrawdownPercent.toFixed(1)}%
                      </strong>
                    </p>
                  </div>
                </div>
              </div>

              <div className="mt-5 flex items-start gap-2.5 rounded-2xl bg-canvas/50 px-4 py-3 text-xs leading-relaxed text-ink-subtle">
                <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-blue-300" />
                <p>
                  Historical backtesting illustrates volatility smoothing and
                  drawdown discipline—past returns do not guarantee future
                  performance. Ready to test entries live?{' '}
                  <Link
                    href="/portfolio"
                    className="font-bold text-blue-300 underline underline-offset-4 hover:text-white"
                  >
                    Open Paper Portfolio
                  </Link>
                  .
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
