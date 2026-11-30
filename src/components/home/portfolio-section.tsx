'use client';

import Image from 'next/image';
import { PORTFOLIO_FEATURES } from '@/data/content';
import { Button } from '@/components/ui/button';
import { Reveal, StaggerContainer, StaggerItem } from '@/components/ui/motion';
import { useDownloadModal } from '@/components/layout/download-modal';

export function PortfolioSection() {
  const { openDownloadModal } = useDownloadModal();

  const [sendReceive, secureWallet, mobileApp, tradingCharts, realTimeTrading] =
    PORTFOLIO_FEATURES;

  return (
    <section className="relative overflow-hidden py-20 md:py-32">
      {/* Background radial blur */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-1/2 left-1/2 -z-10 w-[85%] max-w-[1050px] -translate-x-1/2 -translate-y-1/2 opacity-75"
      >
        <Image
          src="/img/blur-planet.png"
          alt=""
          width={1100}
          height={1100}
          className="h-auto w-full object-contain"
        />
      </div>

      <div className="ff-container relative">
        <Reveal>
          <div className="mx-auto max-w-[540px] text-left md:text-center">
            <h2 className="ff-h2 text-white">Build your crypto portfolio</h2>
            <p className="mt-4 text-[16px] leading-relaxed text-ink-muted md:text-[18px]">
              Manage your cryptocurrency investments effortlessly with our
              comprehensive, security-first platform.
            </p>
          </div>
        </Reveal>

        {/* Iconic 3-column asymmetric FinanceFlow bento grid — native 68x68 SVGs */}
        <StaggerContainer className="mt-12 grid grid-cols-1 gap-7 md:mt-16 md:grid-cols-2 lg:grid-cols-[0.68fr_1fr_0.68fr]">
          {/* Column 1 - Top */}
          <StaggerItem className="lg:col-start-1 lg:row-start-1">
            <div className="ff-card ff-card-hover flex h-full flex-col justify-between p-8 md:px-7 md:py-12">
              <Image
                src={sendReceive.icon!}
                alt=""
                width={68}
                height={68}
                className="h-[68px] w-[68px]"
              />
              <div className="mt-6">
                <h3 className="text-[18px] font-bold uppercase tracking-[0.05em] text-white">
                  {sendReceive.title}
                </h3>
                <p className="mt-2.5 text-[16px] leading-[1.65] text-ink-muted">
                  {sendReceive.description}
                </p>
              </div>
            </div>
          </StaggerItem>

          {/* Column 1 - Bottom */}
          <StaggerItem className="lg:col-start-1 lg:row-start-2">
            <div className="ff-card ff-card-hover flex h-full flex-col justify-between p-8 md:px-7 md:py-12">
              <Image
                src={secureWallet.icon!}
                alt=""
                width={68}
                height={68}
                className="h-[68px] w-[68px]"
              />
              <div className="mt-6">
                <h3 className="text-[18px] font-bold uppercase tracking-[0.05em] text-white">
                  {secureWallet.title}
                </h3>
                <p className="mt-2.5 text-[16px] leading-[1.65] text-ink-muted">
                  {secureWallet.description}
                </p>
              </div>
            </div>
          </StaggerItem>

          {/* Column 2 - Tall Featured Royal Blue Card (horizontal 2-col on Tablet, tall vertical on Desktop) */}
          <StaggerItem className="md:col-span-2 lg:col-span-1 lg:col-start-2 lg:row-start-1 lg:row-span-2">
            <div className="group flex h-full flex-col justify-between overflow-hidden rounded-[28px] bg-brand px-6 pt-9 pb-0 sm:px-8 md:grid md:grid-cols-12 md:items-center md:gap-6 md:rounded-[40px] md:px-9 md:pt-10 lg:flex lg:flex-col lg:items-stretch lg:justify-between lg:pt-12">
              <div className="md:col-span-6 md:pb-10 lg:pb-0">
                <h3 className="text-[20px] font-bold uppercase tracking-[0.05em] text-white">
                  {mobileApp.title}
                </h3>
                <p className="mt-4 max-w-[390px] text-[16px] leading-[1.65] text-white/90">
                  {mobileApp.description}
                </p>
              </div>

              <div className="mt-8 flex justify-center md:col-span-6 md:mt-0 md:self-end lg:mt-14 lg:self-auto">
                <Image
                  src={mobileApp.mockupImage!}
                  alt="FinanceFlow iOS and Android app preview"
                  width={360}
                  height={460}
                  sizes="(max-width: 768px) 260px, 340px"
                  className="h-auto w-[240px] transition-transform duration-500 ease-out group-hover:-translate-y-2 sm:w-[280px] md:w-[270px] lg:w-[320px]"
                />
              </div>
            </div>
          </StaggerItem>

          {/* Column 3 - Top */}
          <StaggerItem className="lg:col-start-3 lg:row-start-1">
            <div className="ff-card ff-card-hover flex h-full flex-col justify-between p-8 md:px-7 md:py-12">
              <Image
                src={tradingCharts.icon!}
                alt=""
                width={68}
                height={68}
                className="h-[68px] w-[68px]"
              />
              <div className="mt-6">
                <h3 className="text-[18px] font-bold uppercase tracking-[0.05em] text-white">
                  {tradingCharts.title}
                </h3>
                <p className="mt-2.5 text-[16px] leading-[1.65] text-ink-muted">
                  {tradingCharts.description}
                </p>
              </div>
            </div>
          </StaggerItem>

          {/* Column 3 - Bottom */}
          <StaggerItem className="lg:col-start-3 lg:row-start-2">
            <div className="ff-card ff-card-hover flex h-full flex-col justify-between p-8 md:px-7 md:py-12">
              <Image
                src={realTimeTrading.icon!}
                alt=""
                width={68}
                height={68}
                className="h-[68px] w-[68px]"
              />
              <div className="mt-6">
                <h3 className="text-[18px] font-bold uppercase tracking-[0.05em] text-white">
                  {realTimeTrading.title}
                </h3>
                <p className="mt-2.5 text-[16px] leading-[1.65] text-ink-muted">
                  {realTimeTrading.description}
                </p>
              </div>
            </div>
          </StaggerItem>
        </StaggerContainer>

        <Reveal delay={0.12} className="mt-12 flex justify-center">
          <Button onClick={() => openDownloadModal('ios')}>Download App</Button>
        </Reveal>
      </div>
    </section>
  );
}
