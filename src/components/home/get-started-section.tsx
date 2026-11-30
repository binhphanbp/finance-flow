'use client';

import { useEffect, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { AnimatePresence, motion } from 'motion/react';
import {
  ArrowRight,
  BarChart3,
  Pause,
  Play,
  RotateCcw,
  ShieldCheck,
  TrendingUp,
  Wallet,
  X,
} from 'lucide-react';
import { GET_STARTED_STEPS } from '@/data/content';
import { useMarketPortfolio } from '@/components/providers/market-portfolio-provider';
import { Reveal } from '@/components/ui/motion';
import { cn } from '@/lib/utils';

const CHAPTERS = [
  {
    id: 'markets',
    durationLabel: '0:00 – 0:15',
    shortTitle: 'Markets',
    title: 'Real-Time WebSocket Markets',
    description:
      'Stream live pricing across 18+ assets with sub-second feeds, 7D trendlines, and instant USD / VND conversion.',
    ctaHref: '/tokens',
    ctaLabel: 'Explore Live Markets',
  },
  {
    id: 'charts',
    durationLabel: '0:15 – 0:30',
    shortTitle: 'Charts',
    title: 'Multi-Timeframe Charts & Paper Trade',
    description:
      'Inspect 24H to 1Y price curves, circulating supply ratios, and execute zero-risk simulated orders in one click.',
    ctaHref: '/tokens/bitcoin',
    ctaLabel: 'Open BTC Chart',
  },
  {
    id: 'portfolio',
    durationLabel: '0:30 – 0:45',
    shortTitle: 'Portfolio',
    title: 'Live Portfolio Allocation & Staking',
    description:
      'Track unrealized PnL live against your $10,000 paper balance with allocation charts and daily compound yield tools.',
    ctaHref: '/portfolio',
    ctaLabel: 'Launch Portfolio',
  },
] as const;

const CHAPTER_DURATION_MS = 6500;

export function GetStartedSection() {
  const { tokens, formatPrice, portfolio } = useMarketPortfolio();
  const [playerOpen, setPlayerOpen] = useState(false);
  const [chapterIndex, setChapterIndex] = useState(0);
  const [playing, setPlaying] = useState(true);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    if (!playerOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setPlayerOpen(false);
      if (e.key === ' ') {
        e.preventDefault();
        setPlaying((prev) => !prev);
      }
    };
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [playerOpen]);

  useEffect(() => {
    if (!playerOpen || !playing) return;
    const tickMs = 80;
    const step = (tickMs / CHAPTER_DURATION_MS) * 100;

    const timer = window.setInterval(() => {
      setProgress((prev) => {
        if (prev + step >= 100) {
          setChapterIndex((c) => (c + 1) % CHAPTERS.length);
          return 0;
        }
        return prev + step;
      });
    }, tickMs);

    return () => window.clearInterval(timer);
  }, [playerOpen, playing]);

  const openPlayer = () => {
    setChapterIndex(0);
    setProgress(0);
    setPlaying(true);
    setPlayerOpen(true);
  };

  const selectChapter = (idx: number) => {
    setChapterIndex(idx);
    setProgress(0);
    setPlaying(true);
  };

  const activeChapter = CHAPTERS[chapterIndex];
  const topThree = tokens.slice(0, 3);
  const btc = tokens[0];

  return (
    <>
      <section className="py-24 md:py-36">
        <div className="ff-container">
          <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12 lg:gap-7">
            {/* Left steps — native 46x46 SVG icons */}
            <Reveal className="lg:col-span-5">
              <h2 className="ff-h2 text-white">Get started today</h2>
              <p className="mt-5 text-[16px] leading-[1.7] text-ink-muted md:text-[18px]">
                Explore institutional-grade cryptocurrency trading in minutes.
                Watch our interactive walkthrough or launch the live sandbox
                immediately.
              </p>

              <ol className="mt-10 space-y-5">
                {GET_STARTED_STEPS.map((step) => (
                  <li
                    key={step.label}
                    className="flex items-center gap-4 text-[16px] font-medium text-white md:text-[18px]"
                  >
                    <Image
                      src={step.icon}
                      alt=""
                      width={46}
                      height={46}
                      className="h-[46px] w-[46px] shrink-0"
                    />
                    <span>{step.label}</span>
                  </li>
                ))}
              </ol>
            </Reveal>

            {/* Right bespoke studio walkthrough preview */}
            <Reveal delay={0.1} className="lg:col-span-7 lg:pl-4">
              <button
                type="button"
                onClick={openPlayer}
                aria-label="Play FinanceFlow interactive product walkthrough"
                className="group relative block aspect-[16/10] w-full overflow-hidden rounded-[28px] border border-white/10 bg-surface text-left cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white md:rounded-[40px]"
              >
                <Image
                  src="/img/walkthrough-cover.jpg"
                  alt="FinanceFlow desktop and mobile platform walkthrough preview"
                  fill
                  sizes="(max-width: 1024px) 100vw, 60vw"
                  className="object-cover transition-transform duration-500 ease-out group-hover:scale-105"
                />

                <span
                  aria-hidden="true"
                  className="absolute inset-0 bg-gradient-to-t from-canvas/85 via-canvas/35 to-canvas/20 transition-opacity duration-300 group-hover:opacity-80"
                />

                {/* Center Play button */}
                <span className="absolute top-1/2 left-1/2 flex h-16 w-16 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border border-white/25 bg-white/15 text-white backdrop-blur-md transition-all duration-300 group-hover:scale-105 group-hover:border-brand group-hover:bg-brand sm:h-[84px] sm:w-[84px] md:h-[96px] md:w-[96px]">
                  <Play className="ml-0.5 h-6 w-6 fill-current sm:ml-1 sm:h-8 sm:w-8" />
                </span>

                {/* Subtle duration caption */}
                <span className="absolute right-4 bottom-4 left-4 flex items-center justify-between gap-2 text-[10px] font-bold uppercase tracking-[0.1em] text-white/90 sm:right-6 sm:bottom-6 sm:left-6 sm:text-xs sm:tracking-[0.12em]">
                  <span className="truncate">Interactive Platform Tour</span>
                  <span className="shrink-0 rounded-full bg-canvas/75 px-2.5 py-1 backdrop-blur-sm sm:px-3">
                    0:45 • 3 Chapters
                  </span>
                </span>
              </button>
            </Reveal>
          </div>
        </div>
      </section>

      {/* Interactive Branded FinanceFlow Product Tour Modal */}
      <AnimatePresence>
        {playerOpen ? (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={() => setPlayerOpen(false)}
            className="fixed inset-0 z-50 flex items-center justify-center bg-canvas/90 p-4 backdrop-blur-md"
            role="dialog"
            aria-modal="true"
            aria-label="FinanceFlow interactive product walkthrough"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.97, y: 8 }}
              transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
              onClick={(e) => e.stopPropagation()}
              className="relative flex max-h-[90dvh] w-full max-w-4xl flex-col overflow-hidden rounded-[24px] border border-white/15 bg-surface shadow-2xl sm:rounded-[32px]"
            >
              {/* Top chrome */}
              <div className="flex shrink-0 items-center justify-between border-b border-white/10 px-5 py-3.5 sm:px-6 sm:py-4">
                <div className="flex items-center gap-3">
                  <Image
                    src="/img/logo-financeflow.svg"
                    alt="FinanceFlow"
                    width={120}
                    height={24}
                    className="h-5 w-auto"
                  />
                  <span className="hidden text-xs font-semibold text-ink-subtle sm:inline">
                    / Interactive Product Walkthrough
                  </span>
                </div>

                <button
                  type="button"
                  onClick={() => setPlayerOpen(false)}
                  aria-label="Close product tour"
                  className="flex h-9 w-9 items-center justify-center rounded-full bg-white/10 text-white transition-colors hover:bg-brand cursor-pointer"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              {/* 16:9 Live Animated Product Stage */}
              <div className="relative flex flex-1 flex-col justify-between overflow-y-auto bg-gradient-to-br from-[#010725] via-[#04104a] to-[#010725] p-5 sm:min-h-[390px] sm:p-8 md:p-10">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={activeChapter.id}
                    initial={{ opacity: 0, y: 14 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    transition={{ duration: 0.3 }}
                    className="grid grid-cols-1 items-center gap-8 md:grid-cols-12"
                  >
                    {/* Narrative column */}
                    <div className="md:col-span-5">
                      <p className="text-xs font-bold uppercase tracking-[0.14em] text-blue-300">
                        Chapter 0{chapterIndex + 1} • {activeChapter.durationLabel}
                      </p>
                      <h3 className="mt-3 text-2xl font-bold leading-snug text-white sm:text-3xl">
                        {activeChapter.title}
                      </h3>
                      <p className="mt-3 text-sm leading-relaxed text-ink-muted sm:text-base">
                        {activeChapter.description}
                      </p>

                      <Link
                        href={activeChapter.ctaHref}
                        onClick={() => setPlayerOpen(false)}
                        className="mt-6 inline-flex items-center gap-2 rounded-full bg-brand px-5 py-2.5 text-xs font-bold uppercase tracking-widest text-white transition-colors hover:bg-white hover:text-brand"
                      >
                        {activeChapter.ctaLabel}
                        <ArrowRight className="h-3.5 w-3.5" />
                      </Link>
                    </div>

                    {/* Live Data UI Preview Stage */}
                    <div className="md:col-span-7">
                      {activeChapter.id === 'markets' ? (
                        <div className="space-y-3 rounded-3xl border border-white/10 bg-canvas/80 p-5">
                          <div className="flex items-center justify-between text-xs text-ink-subtle">
                            <span className="font-bold uppercase tracking-wider">
                              Live Spot Feed
                            </span>
                            <span className="inline-flex items-center gap-1.5 text-emerald-400">
                              <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                              WebSocket Active
                            </span>
                          </div>
                          {topThree.map((t) => (
                            <div
                              key={t.id}
                              className="flex items-center justify-between rounded-2xl bg-surface/80 px-4 py-3"
                            >
                              <div className="flex items-center gap-3">
                                <span
                                  className="h-3 w-3 rounded-full"
                                  style={{ backgroundColor: t.accentColor }}
                                />
                                <div>
                                  <p className="text-sm font-bold text-white">
                                    {t.name}
                                  </p>
                                  <p className="text-[11px] text-ink-subtle">
                                    {t.symbol} • {t.category}
                                  </p>
                                </div>
                              </div>
                              <div className="text-right">
                                <p className="tabular-nums text-sm font-bold text-white">
                                  {formatPrice(t.price)}
                                </p>
                                <p
                                  className={cn(
                                    'tabular-nums text-xs font-semibold',
                                    t.change24h >= 0
                                      ? 'text-emerald-400'
                                      : 'text-rose-400'
                                  )}
                                >
                                  {t.change24h >= 0 ? '+' : ''}
                                  {t.change24h.toFixed(2)}%
                                </p>
                              </div>
                            </div>
                          ))}
                        </div>
                      ) : activeChapter.id === 'charts' ? (
                        <div className="rounded-3xl border border-white/10 bg-canvas/80 p-5">
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-2.5">
                              <BarChart3 className="h-5 w-5 text-blue-400" />
                              <span className="text-sm font-bold text-white">
                                {btc.name} ({btc.symbol})
                              </span>
                            </div>
                            <span className="tabular-nums text-base font-bold text-white">
                              {formatPrice(btc.price)}
                            </span>
                          </div>
                          {/* Crisp vector price curve */}
                          <svg
                            viewBox="0 0 360 110"
                            className="mt-4 h-28 w-full"
                            aria-hidden="true"
                          >
                            <defs>
                              <linearGradient
                                id="tourArea"
                                x1="0"
                                y1="0"
                                x2="0"
                                y2="1"
                              >
                                <stop
                                  offset="0%"
                                  stopColor="#16d99a"
                                  stopOpacity="0.4"
                                />
                                <stop
                                  offset="100%"
                                  stopColor="#16d99a"
                                  stopOpacity="0"
                                />
                              </linearGradient>
                            </defs>
                            <path
                              d="M0,88 L42,74 L84,80 L126,56 L168,62 L210,40 L252,46 L294,24 L360,14 L360,110 L0,110 Z"
                              fill="url(#tourArea)"
                            />
                            <path
                              d="M0,88 L42,74 L84,80 L126,56 L168,62 L210,40 L252,46 L294,24 L360,14"
                              fill="none"
                              stroke="#16d99a"
                              strokeWidth="3"
                              strokeLinecap="round"
                            />
                          </svg>
                          <div className="mt-3 flex items-center justify-between border-t border-white/10 pt-3 text-xs text-ink-subtle">
                            <span>24H • 7D • 30D • 1Y</span>
                            <span className="font-semibold text-emerald-400">
                              Instant Paper Execution (0.1% fee)
                            </span>
                          </div>
                        </div>
                      ) : (
                        <div className="rounded-3xl border border-white/10 bg-canvas/80 p-5">
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-ink-subtle">
                              <Wallet className="h-4 w-4 text-blue-400" />
                              Live Sandbox Equity
                            </div>
                            <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-400">
                              <ShieldCheck className="h-4 w-4" />
                              MPC Protected
                            </span>
                          </div>
                          <p className="tabular-nums mt-3 text-3xl font-bold text-white">
                            {formatPrice(portfolio.totalEquityUsd)}
                          </p>
                          <p className="tabular-nums mt-1 inline-flex items-center gap-1 text-xs font-bold text-emerald-400">
                            <TrendingUp className="h-3.5 w-3.5" />
                            Unrealized PnL:{' '}
                            {portfolio.unrealizedPnlUsd >= 0 ? '+' : ''}
                            {formatPrice(portfolio.unrealizedPnlUsd)}
                          </p>
                          <div className="mt-5 grid grid-cols-2 gap-3 text-xs">
                            <div className="rounded-2xl bg-surface/80 p-3">
                              <p className="text-ink-subtle">Available Cash</p>
                              <p className="tabular-nums mt-1 font-bold text-white">
                                {formatPrice(portfolio.cashUsd)}
                              </p>
                            </div>
                            <div className="rounded-2xl bg-surface/80 p-3">
                              <p className="text-ink-subtle">Open Positions</p>
                              <p className="mt-1 font-bold text-white">
                                {portfolio.valuations.length} Active Assets
                              </p>
                            </div>
                          </div>
                        </div>
                      )}
                    </div>
                  </motion.div>
                </AnimatePresence>

                {/* Playback Controls & Chapter Scrubber */}
                <div className="mt-8 border-t border-white/10 pt-5">
                  <div className="grid grid-cols-3 gap-3">
                    {CHAPTERS.map((chap, idx) => {
                      const fill =
                        idx < chapterIndex
                          ? 100
                          : idx === chapterIndex
                            ? progress
                            : 0;
                      return (
                        <button
                          key={chap.id}
                          type="button"
                          onClick={() => selectChapter(idx)}
                          className="group text-left cursor-pointer"
                        >
                          <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/15">
                            <div
                              className="h-full rounded-full bg-brand transition-[width] duration-75"
                              style={{ width: `${fill}%` }}
                            />
                          </div>
                          <p
                            className={cn(
                              'mt-2 truncate text-xs font-semibold transition-colors',
                              idx === chapterIndex
                                ? 'text-white'
                                : 'text-ink-subtle group-hover:text-white'
                            )}
                          >
                            <span className="sm:hidden">
                              0{idx + 1}. {chap.shortTitle}
                            </span>
                            <span className="hidden sm:inline">
                              0{idx + 1}. {chap.title}
                            </span>
                          </p>
                        </button>
                      );
                    })}
                  </div>

                  <div className="mt-4 flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => setPlaying((p) => !p)}
                        className="inline-flex h-9 items-center gap-1.5 rounded-full bg-white/10 px-4 text-xs font-bold uppercase tracking-wider text-white transition-colors hover:bg-brand cursor-pointer"
                      >
                        {playing ? (
                          <>
                            <Pause className="h-3.5 w-3.5" />
                            Pause
                          </>
                        ) : (
                          <>
                            <Play className="h-3.5 w-3.5" />
                            Play
                          </>
                        )}
                      </button>
                      <button
                        type="button"
                        onClick={() => selectChapter(0)}
                        aria-label="Restart walkthrough"
                        className="flex h-9 w-9 items-center justify-center rounded-full bg-white/10 text-ink-muted transition-colors hover:bg-white/20 hover:text-white cursor-pointer"
                      >
                        <RotateCcw className="h-3.5 w-3.5" />
                      </button>
                    </div>

                    <span className="hidden text-[11px] text-ink-subtle sm:inline">
                      Space to pause • Esc to close
                    </span>
                  </div>
                </div>
              </div>
            </motion.div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </>
  );
}
