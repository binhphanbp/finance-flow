'use client';

import Image from 'next/image';
import { motion } from 'motion/react';
import { Wallet } from 'lucide-react';
import { LinkButton } from '@/components/ui/button';
import { Float } from '@/components/ui/motion';

const EASE = [0.22, 1, 0.36, 1] as const;

export function HeroSection() {
  return (
    <section className="relative flex min-h-[660px] items-center overflow-hidden pt-[116px] pb-12 md:min-h-[780px] md:pt-[120px] md:pb-16">
      {/* Top-left ambient radial glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-[360px] -left-[420px] -z-10 w-[1000px] opacity-85"
      >
        <Image
          src="/img/blur-hero.png"
          alt=""
          width={1100}
          height={1100}
          priority
          className="h-auto w-full object-contain"
        />
      </div>

      {/* Right planet radial aura */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-1/2 -right-[260px] -z-20 hidden w-[1120px] -translate-y-1/2 md:block"
      >
        <Image
          src="/img/blur-planet.png"
          alt=""
          width={1254}
          height={1254}
          priority
          className="h-auto w-full object-contain"
        />
      </div>

      <div className="ff-container relative">
        <div className="grid grid-cols-1 items-center gap-12 md:grid-cols-12">
          {/* Left copy column */}
          <div className="relative z-10 md:col-span-7 lg:col-span-7">
            <motion.div
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.65, ease: EASE }}
            >
              <div className="mb-6 inline-flex items-center gap-2.5 rounded-full border border-white/12 bg-surface/80 px-4 py-2 text-xs font-bold uppercase tracking-[0.14em] text-blue-200 backdrop-blur-sm">
                <span className="h-2 w-2 rounded-full bg-emerald-400 shadow-[0_0_10px_#34d399]" />
                Live Market Feed • $10K Paper Trading Sandbox
              </div>

              <h1 className="ff-h1 max-w-[710px] text-white">
                Buy, trade, and hold 350+ cryptocurrencies
              </h1>

              <p className="mt-5 max-w-[560px] text-[16px] leading-[1.7] text-ink-muted md:text-[18px]">
                Manage your digital wealth effortlessly with FinanceFlow. Stream
                live market prices, simulate trades risk-free, and forecast
                daily staking yields in real time.
              </p>

              <div className="mt-9 flex flex-col gap-4 sm:flex-row sm:items-center sm:gap-5">
                <LinkButton href="/portfolio" className="w-full sm:w-auto">
                  <Wallet className="h-5 w-5" />
                  Launch Live Portfolio
                </LinkButton>
                <LinkButton
                  href="/tokens"
                  variant="transparent"
                  className="w-full sm:w-auto"
                >
                  Explore Live Markets
                </LinkButton>
              </div>

              {/* Subtle key metrics */}
              <div className="mt-11 grid max-w-[520px] grid-cols-3 gap-6 border-t border-white/10 pt-7">
                <div>
                  <p className="text-xl font-bold text-white md:text-2xl">350+</p>
                  <p className="mt-0.5 text-xs uppercase tracking-wider text-ink-subtle">
                    Supported Assets
                  </p>
                </div>
                <div>
                  <p className="text-xl font-bold text-white md:text-2xl">$18B+</p>
                  <p className="mt-0.5 text-xs uppercase tracking-wider text-ink-subtle">
                    Quarterly Vol
                  </p>
                </div>
                <div>
                  <p className="text-xl font-bold text-white md:text-2xl">99.99%</p>
                  <p className="mt-0.5 text-xs uppercase tracking-wider text-ink-subtle">
                    Core Uptime
                  </p>
                </div>
              </div>
            </motion.div>
          </div>

          {/* Right 3D planet artwork */}
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.9, delay: 0.12, ease: EASE }}
            className="relative flex items-center justify-center md:col-span-5 lg:col-span-5"
          >
            <Float
              amplitude={16}
              duration={7.5}
              className="relative w-full max-w-[320px] md:max-w-[540px] lg:-mr-20 lg:w-[122%]"
            >
              <Image
                src="/img/planet.png"
                alt="3D glowing planetary visual representing global crypto liquidity"
                width={680}
                height={680}
                priority
                sizes="(max-width: 768px) 320px, 560px"
                className="h-auto w-full select-none drop-shadow-[0_24px_65px_rgba(3,40,238,0.45)]"
              />
            </Float>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
