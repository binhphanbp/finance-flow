'use client';

import Image from 'next/image';
import { motion } from 'motion/react';
import { LinkButton } from '@/components/ui/button';
import { Float } from '@/components/ui/motion';

const EASE = [0.22, 1, 0.36, 1] as const;

export function HeroSection() {
  return (
    <section className="relative flex min-h-[580px] items-center overflow-x-clip pt-[104px] pb-12 md:min-h-[700px] md:pt-[116px] md:pb-16 lg:min-h-[760px]">
      {/* Top-left ambient radial glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-[380px] -left-[440px] -z-10 w-[1040px] opacity-85"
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
        className="pointer-events-none absolute top-1/2 -right-[280px] -z-20 hidden w-[1160px] -translate-y-1/2 md:block"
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
        <div className="grid grid-cols-1 items-center gap-10 md:grid-cols-12">
          {/* Left editorial copy column — pure FinanceFlow hierarchy, zero pill clutter */}
          <div className="relative z-10 md:col-span-7">
            <motion.div
              initial={{ opacity: 0, y: 22 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.65, ease: EASE }}
            >
              <h1 className="ff-h1 max-w-[710px] text-white">
                Buy, trade, and hold 350+ cryptocurrencies
              </h1>

              <p className="mt-5 max-w-[550px] text-[16px] leading-[1.7] text-ink-muted md:text-[18px]">
                Manage your digital assets effortlessly with FinanceFlow. Track
                live markets, simulate spot trades, and forecast staking rewards
                in one unified workspace.
              </p>

              <div className="mt-10 flex flex-col gap-4 sm:flex-row sm:items-center sm:gap-7">
                <LinkButton href="/portfolio" className="w-full sm:w-auto">
                  Launch Portfolio
                </LinkButton>
                <LinkButton
                  href="/tokens"
                  variant="transparent"
                  className="w-full sm:w-auto"
                >
                  Explore Markets
                </LinkButton>
              </div>
            </motion.div>
          </div>

          {/* Right 3D planet artwork */}
          <motion.div
            initial={{ opacity: 0, scale: 0.92 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.9, delay: 0.1, ease: EASE }}
            className="relative flex items-center justify-center md:col-span-5"
          >
            <Float
              amplitude={14}
              duration={8}
              className="relative w-full max-w-[270px] sm:max-w-[330px] md:max-w-[360px] lg:max-w-[430px] xl:-mr-6 xl:max-w-[520px]"
            >
              <Image
                src="/img/planet.png"
                alt="3D glowing planetary visual representing global crypto liquidity"
                width={680}
                height={680}
                priority
                sizes="(max-width: 640px) 270px, (max-width: 1024px) 360px, 520px"
                className="h-auto w-full select-none"
              />
            </Float>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
