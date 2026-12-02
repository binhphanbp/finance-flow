'use client';

import { useMemo, useState } from 'react';
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { STAKING_ASSETS } from '@/data/tokens';
import { calculateStakingProjection, convertUsd } from '@/lib/finance';
import { useMarketPortfolio } from '@/components/providers/market-portfolio-provider';
import { LinkButton } from '@/components/ui/button';
import { Reveal } from '@/components/ui/motion';
import { cn } from '@/lib/utils';

const DURATIONS = [
  { label: '30D', days: 30 },
  { label: '90D', days: 90 },
  { label: '1Y', days: 365 },
  { label: '3Y', days: 1095 },
] as const;

const PRESET_AMOUNTS = [1000, 5000, 10000, 50000] as const;
const VND_STAKING_PRESETS_MILLION = [25, 100, 250, 1000] as const;

export function StakingCalculatorSection() {
  const { currency, usdToVndRate, formatPrice } = useMarketPortfolio();

  const [selectedId, setSelectedId] = useState<string>(
    STAKING_ASSETS[1]?.id ?? STAKING_ASSETS[0].id
  );
  const [principalUsd, setPrincipalUsd] = useState<number>(10000);
  const [days, setDays] = useState<number>(365);
  const [compoundDaily, setCompoundDaily] = useState<boolean>(true);

  const selectedAsset =
    STAKING_ASSETS.find((a) => a.id === selectedId) ?? STAKING_ASSETS[0];
  const apy = selectedAsset.stakingApy ?? 5.5;

  const projection = useMemo(
    () =>
      calculateStakingProjection({
        principalUsd,
        apyPercent: apy,
        days,
        compoundDaily,
      }),
    [principalUsd, apy, days, compoundDaily]
  );

  const chartData = useMemo(
    () =>
      projection.schedule.map((pt) => ({
        label: pt.label,
        total: Number(convertUsd(pt.total, currency, usdToVndRate).toFixed(2)),
        totalUsd: pt.total,
        earnedUsd: pt.earned,
      })),
    [projection.schedule, currency, usdToVndRate]
  );

  return (
    <section className="relative pb-24 md:pb-32">
      <div className="ff-container">
        <Reveal>
          <div className="ff-card p-5 sm:p-7 md:p-11 lg:p-12">
            {/* Clean editorial header — zero pill badges or sparkle icons */}
            <div className="flex flex-col items-start justify-between gap-4 md:flex-row md:items-end">
              <h2 className="ff-h2 max-w-lg text-white">
                Calculate your staking rewards
              </h2>
              <p className="max-w-md text-[16px] leading-relaxed text-ink-muted">
                Preview estimated Proof-of-Stake yields across supported
                networks with optional daily auto-compounding.
              </p>
            </div>

            <div className="mt-10 grid grid-cols-1 gap-10 lg:grid-cols-12">
              {/* Left controls */}
              <div className="space-y-7 lg:col-span-5">
                <div>
                  <span className="mb-3 block text-xs font-bold uppercase tracking-[0.1em] text-ink-subtle">
                    Asset
                  </span>
                  <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
                    {STAKING_ASSETS.map((asset) => {
                      const active = asset.id === selectedAsset.id;
                      return (
                        <button
                          key={asset.id}
                          type="button"
                          onClick={() => setSelectedId(asset.id)}
                          className={cn(
                            'flex flex-col items-start rounded-2xl border p-3.5 text-left transition-colors cursor-pointer',
                            active
                              ? 'border-brand bg-brand text-white'
                              : 'border-white/8 bg-canvas/60 text-white hover:border-white/20'
                          )}
                        >
                          <div className="flex w-full items-center justify-between gap-1">
                            <span className="text-sm font-bold">
                              {asset.symbol}
                            </span>
                            <span
                              className={cn(
                                'tabular-nums text-[11px] font-bold',
                                active ? 'text-white/90' : 'text-emerald-400'
                              )}
                            >
                              {asset.stakingApy}%
                            </span>
                          </div>
                          <span
                            className={cn(
                              'mt-1 w-full truncate text-[12px]',
                              active ? 'text-white/75' : 'text-ink-subtle'
                            )}
                          >
                            {asset.name}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div>
                  <div className="mb-2.5 flex items-baseline justify-between">
                    <label
                      htmlFor="staking-principal"
                      className="text-xs font-bold uppercase tracking-[0.1em] text-ink-subtle"
                    >
                      Deposit Amount
                    </label>
                    <span className="tabular-nums text-lg font-bold text-white">
                      {formatPrice(principalUsd)}
                    </span>
                  </div>
                  <input
                    id="staking-principal"
                    type="range"
                    min={500}
                    max={100000}
                    step={500}
                    value={principalUsd}
                    onChange={(e) => setPrincipalUsd(Number(e.target.value))}
                    className="h-1.5 w-full cursor-pointer appearance-none rounded-full bg-canvas accent-brand"
                  />
                  <div className="mt-3 flex flex-wrap gap-2">
                    {currency === 'VND'
                      ? VND_STAKING_PRESETS_MILLION.map((mil) => {
                          const usdVal = Number(
                            ((mil * 1_000_000) / usdToVndRate).toFixed(6)
                          );
                          const active = Math.abs(principalUsd - usdVal) < 25;
                          return (
                            <button
                              key={mil}
                              type="button"
                              onClick={() => setPrincipalUsd(usdVal)}
                              className={cn(
                                'tabular-nums rounded-full px-3.5 py-1.5 text-xs font-bold transition-colors cursor-pointer',
                                active
                                  ? 'bg-white text-brand'
                                  : 'bg-canvas/70 text-ink-muted hover:text-white'
                              )}
                            >
                              {mil >= 1000 ? `${mil / 1000}B ₫` : `${mil}M ₫`}
                            </button>
                          );
                        })
                      : PRESET_AMOUNTS.map((preset) => (
                          <button
                            key={preset}
                            type="button"
                            onClick={() => setPrincipalUsd(preset)}
                            className={cn(
                              'tabular-nums rounded-full px-3.5 py-1.5 text-xs font-bold transition-colors cursor-pointer',
                              Math.abs(principalUsd - preset) < 5
                                ? 'bg-white text-brand'
                                : 'bg-canvas/70 text-ink-muted hover:text-white'
                            )}
                          >
                            ${(preset / 1000).toFixed(0)}K
                          </button>
                        ))}
                  </div>
                </div>

                <div className="space-y-4">
                  <div>
                    <span className="mb-2.5 block text-xs font-bold uppercase tracking-[0.1em] text-ink-subtle">
                      Duration
                    </span>
                    <div className="grid grid-cols-4 gap-2">
                      {DURATIONS.map((item) => (
                        <button
                          key={item.days}
                          type="button"
                          onClick={() => setDays(item.days)}
                          className={cn(
                            'rounded-full py-2.5 text-xs font-bold tracking-wider transition-colors cursor-pointer',
                            days === item.days
                              ? 'bg-brand text-white'
                              : 'bg-canvas/70 text-ink-muted hover:text-white'
                          )}
                        >
                          {item.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  <label className="flex items-center justify-between rounded-2xl border border-white/8 bg-canvas/55 px-4 py-3.5 cursor-pointer">
                    <span className="text-sm font-medium text-white">
                      Daily auto-compounding
                    </span>
                    <input
                      type="checkbox"
                      checked={compoundDaily}
                      onChange={(e) => setCompoundDaily(e.target.checked)}
                      className="h-4 w-4 accent-brand"
                    />
                  </label>
                </div>
              </div>

              {/* Right: Clean Projections & Recharts Curve */}
              <div className="flex flex-col justify-between rounded-[24px] border border-white/8 bg-canvas/70 p-4 sm:p-6 md:rounded-[30px] md:p-8 lg:col-span-7">
                <div className="grid grid-cols-2 gap-4 border-b border-white/10 pb-5 sm:grid-cols-3 sm:gap-6 sm:pb-6">
                  <div className="col-span-2 sm:col-span-1">
                    <p className="text-[11px] font-bold uppercase tracking-[0.08em] text-ink-subtle sm:text-xs">
                      Projected Balance
                    </p>
                    <p className="tabular-nums mt-1 text-2xl font-bold text-white">
                      {formatPrice(projection.finalAmountUsd, {
                        compact: currency === 'VND',
                      })}
                    </p>
                  </div>
                  <div>
                    <p className="text-[11px] font-bold uppercase tracking-[0.08em] text-ink-subtle sm:text-xs">
                      Total Earned
                    </p>
                    <p className="tabular-nums mt-1 text-xl font-bold text-emerald-400 sm:text-2xl">
                      +
                      {formatPrice(projection.totalEarnedUsd, {
                        compact: currency === 'VND',
                      })}
                    </p>
                  </div>
                  <div>
                    <p className="text-[11px] font-bold uppercase tracking-[0.08em] text-ink-subtle sm:text-xs">
                      Est. Monthly
                    </p>
                    <p className="tabular-nums mt-1 text-xl font-bold text-white sm:text-2xl">
                      +
                      {formatPrice(projection.monthlyEarningsUsd, {
                        compact: currency === 'VND',
                      })}
                    </p>
                  </div>
                </div>

                <div className="mt-6 h-[230px] w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart
                      data={chartData}
                      margin={{ top: 8, right: 8, left: 0, bottom: 0 }}
                    >
                      <defs>
                        <linearGradient
                          id="stakingGradient"
                          x1="0"
                          y1="0"
                          x2="0"
                          y2="1"
                        >
                          <stop
                            offset="0%"
                            stopColor="#0328ee"
                            stopOpacity={0.5}
                          />
                          <stop
                            offset="100%"
                            stopColor="#0328ee"
                            stopOpacity={0.02}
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
                      />
                      <YAxis
                        hide
                        domain={['dataMin * 0.96', 'dataMax * 1.02']}
                      />
                      <Tooltip
                        content={({ active, payload }) => {
                          if (!active || !payload?.length) return null;
                          const pt = payload[0].payload as {
                            label: string;
                            totalUsd: number;
                            earnedUsd: number;
                          };
                          return (
                            <div className="rounded-2xl border border-white/15 bg-surface px-4 py-3 text-xs shadow-xl">
                              <p className="font-semibold text-ink-subtle">
                                {pt.label}
                              </p>
                              <p className="tabular-nums mt-1 text-sm font-bold text-white">
                                Balance: {formatPrice(pt.totalUsd)}
                              </p>
                              <p className="tabular-nums text-emerald-400">
                                Rewards: +{formatPrice(pt.earnedUsd)}
                              </p>
                            </div>
                          );
                        }}
                      />
                      <Area
                        type="monotone"
                        dataKey="total"
                        stroke="#3b82f6"
                        strokeWidth={2.2}
                        fill="url(#stakingGradient)"
                        isAnimationActive={false}
                      />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>

                <div className="mt-6 flex flex-col items-start justify-between gap-4 border-t border-white/10 pt-5 sm:flex-row sm:items-center">
                  <p className="tabular-nums text-xs text-ink-subtle">
                    Effective return:{' '}
                    <span className="font-bold text-emerald-400">
                      +{projection.effectiveYieldPercent.toFixed(2)}%
                    </span>{' '}
                    ({selectedAsset.symbol} at {apy}% APY over {days} days)
                  </p>
                  <LinkButton
                    href={`/tokens/${selectedAsset.id}`}
                    size="sm"
                    className="h-[46px] w-full px-6 text-xs sm:w-auto"
                  >
                    Inspect {selectedAsset.symbol}
                  </LinkButton>
                </div>
              </div>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
