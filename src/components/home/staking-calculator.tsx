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
import { Calculator, Sparkles } from 'lucide-react';
import { STAKING_ASSETS } from '@/data/tokens';
import { calculateStakingProjection, convertUsd } from '@/lib/finance';
import { useMarketPortfolio } from '@/components/providers/market-portfolio-provider';
import { LinkButton } from '@/components/ui/button';
import { Reveal } from '@/components/ui/motion';
import { cn } from '@/lib/utils';

const DURATIONS = [
  { label: '30 Days', days: 30 },
  { label: '90 Days', days: 90 },
  { label: '1 Year', days: 365 },
  { label: '3 Years', days: 1095 },
] as const;

const PRESET_AMOUNTS = [1000, 5000, 10000, 50000] as const;

export function StakingCalculatorSection() {
  const { currency, formatPrice } = useMarketPortfolio();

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
        total: Number(convertUsd(pt.total, currency).toFixed(2)),
        principal: Number(convertUsd(pt.principal, currency).toFixed(2)),
        totalUsd: pt.total,
        earnedUsd: pt.earned,
      })),
    [projection.schedule, currency]
  );

  return (
    <section className="relative pb-24 md:pb-32">
      <div className="ff-container">
        <Reveal>
          <div className="ff-card relative overflow-hidden p-7 md:p-11 lg:p-12">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -top-28 -right-28 h-72 w-72 rounded-full bg-brand/30 blur-[100px]"
            />

            {/* Header */}
            <div className="flex flex-col items-start justify-between gap-4 md:flex-row md:items-end">
              <div>
                <span className="inline-flex items-center gap-2 rounded-full bg-brand/25 px-3.5 py-1.5 text-xs font-bold uppercase tracking-widest text-blue-200">
                  <Calculator className="h-3.5 w-3.5" />
                  Interactive Yield Simulator
                </span>
                <h2 className="ff-h2 mt-3 text-white">
                  Estimate your daily staking rewards
                </h2>
              </div>
              <p className="max-w-md text-[15px] leading-relaxed text-ink-muted md:text-[16px]">
                Compare live staking APYs across Proof-of-Stake networks and see
                how daily auto-compounding accelerates long-term growth.
              </p>
            </div>

            <div className="mt-10 grid grid-cols-1 gap-10 lg:grid-cols-12">
              {/* Controls */}
              <div className="space-y-7 lg:col-span-5">
                {/* Token selector */}
                <div>
                  <label className="mb-3 block text-xs font-bold uppercase tracking-widest text-ink-subtle">
                    1. Choose Staking Asset
                  </label>
                  <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
                    {STAKING_ASSETS.map((asset) => {
                      const active = asset.id === selectedAsset.id;
                      return (
                        <button
                          key={asset.id}
                          type="button"
                          onClick={() => setSelectedId(asset.id)}
                          className={cn(
                            'flex flex-col items-start rounded-2xl border p-3 text-left transition-all cursor-pointer',
                            active
                              ? 'border-brand bg-brand text-white shadow-[0_12px_30px_-8px_rgba(3,40,238,0.85)]'
                              : 'border-white/10 bg-canvas/65 text-white hover:border-white/25'
                          )}
                        >
                          <div className="flex w-full items-center justify-between">
                            <span className="text-sm font-bold">
                              {asset.symbol}
                            </span>
                            <span
                              className={cn(
                                'rounded-full px-2 py-0.5 text-[10px] font-bold',
                                active
                                  ? 'bg-white/20 text-white'
                                  : 'bg-emerald-500/15 text-emerald-300'
                              )}
                            >
                              {asset.stakingApy}% APY
                            </span>
                          </div>
                          <span
                            className={cn(
                              'mt-1 truncate text-[11px]',
                              active ? 'text-white/80' : 'text-ink-subtle'
                            )}
                          >
                            {asset.name}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Principal slider */}
                <div>
                  <div className="mb-2.5 flex items-center justify-between">
                    <label
                      htmlFor="staking-principal"
                      className="text-xs font-bold uppercase tracking-widest text-ink-subtle"
                    >
                      2. Staking Deposit
                    </label>
                    <span className="text-lg font-bold text-white">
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
                    className="h-2 w-full cursor-pointer appearance-none rounded-full bg-canvas accent-brand"
                  />
                  <div className="mt-3 flex flex-wrap gap-2">
                    {PRESET_AMOUNTS.map((preset) => (
                      <button
                        key={preset}
                        type="button"
                        onClick={() => setPrincipalUsd(preset)}
                        className={cn(
                          'rounded-full px-3.5 py-1.5 text-xs font-bold transition-colors cursor-pointer',
                          principalUsd === preset
                            ? 'bg-white text-brand'
                            : 'bg-canvas/70 text-ink-muted hover:text-white'
                        )}
                      >
                        ${(preset / 1000).toFixed(0)}K
                      </button>
                    ))}
                  </div>
                </div>

                {/* Duration & compounding */}
                <div className="space-y-4">
                  <div>
                    <span className="mb-2.5 block text-xs font-bold uppercase tracking-widest text-ink-subtle">
                      3. Lock / Hold Horizon
                    </span>
                    <div className="grid grid-cols-4 gap-2">
                      {DURATIONS.map((item) => (
                        <button
                          key={item.days}
                          type="button"
                          onClick={() => setDays(item.days)}
                          className={cn(
                            'rounded-full py-2.5 text-xs font-bold transition-all cursor-pointer',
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

                  <label className="flex items-center justify-between rounded-2xl border border-white/10 bg-canvas/55 px-4 py-3 cursor-pointer">
                    <div className="flex items-center gap-2.5">
                      <Sparkles className="h-4 w-4 text-blue-300" />
                      <span className="text-sm font-medium text-white">
                        Daily Auto-Compounding
                      </span>
                    </div>
                    <input
                      type="checkbox"
                      checked={compoundDaily}
                      onChange={(e) => setCompoundDaily(e.target.checked)}
                      className="h-4 w-4 accent-brand"
                    />
                  </label>
                </div>
              </div>

              {/* Right: Projection Metrics + Recharts Curve */}
              <div className="flex flex-col justify-between rounded-[30px] border border-white/10 bg-canvas/70 p-6 md:p-7 lg:col-span-7">
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                  <div className="rounded-2xl bg-surface/80 p-4">
                    <p className="text-[11px] font-bold uppercase tracking-wider text-ink-subtle">
                      Projected Balance
                    </p>
                    <p className="mt-1.5 text-xl font-bold text-white">
                      {formatPrice(projection.finalAmountUsd, { compact: currency === 'VND' })}
                    </p>
                  </div>
                  <div className="rounded-2xl bg-surface/80 p-4">
                    <p className="text-[11px] font-bold uppercase tracking-wider text-ink-subtle">
                      Total Earned
                    </p>
                    <p className="mt-1.5 text-xl font-bold text-emerald-400">
                      +{formatPrice(projection.totalEarnedUsd, { compact: currency === 'VND' })}
                    </p>
                  </div>
                  <div className="rounded-2xl bg-surface/80 p-4">
                    <p className="text-[11px] font-bold uppercase tracking-wider text-ink-subtle">
                      Est. Monthly Yield
                    </p>
                    <p className="mt-1.5 text-xl font-bold text-blue-300">
                      +{formatPrice(projection.monthlyEarningsUsd, { compact: currency === 'VND' })}
                    </p>
                  </div>
                </div>

                {/* Growth Chart */}
                <div className="mt-6 h-[240px] w-full">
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
                            stopOpacity={0.6}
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
                        stroke="rgba(255,255,255,0.08)"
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
                              <p className="font-bold text-ink-subtle">
                                {pt.label}
                              </p>
                              <p className="mt-1 text-sm font-bold text-white">
                                Balance: {formatPrice(pt.totalUsd)}
                              </p>
                              <p className="text-emerald-400">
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
                        strokeWidth={2.5}
                        fill="url(#stakingGradient)"
                      />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>

                <div className="mt-6 flex flex-col items-start justify-between gap-4 border-t border-white/10 pt-5 sm:flex-row sm:items-center">
                  <p className="text-xs text-ink-subtle">
                    Effective yield:{' '}
                    <span className="font-bold text-emerald-300">
                      +{projection.effectiveYieldPercent.toFixed(2)}%
                    </span>{' '}
                    over {days} days ({selectedAsset.symbol} @ {apy}% APY)
                  </p>
                  <LinkButton
                    href={`/tokens/${selectedAsset.id}`}
                    size="sm"
                    className="h-[46px] w-full px-6 text-xs sm:w-auto"
                  >
                    Trade {selectedAsset.symbol} Live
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
