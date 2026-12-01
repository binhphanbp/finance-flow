'use client';

import { useEffect, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { ArrowUp } from 'lucide-react';
import { NAV_ITEMS, SOCIAL_LINKS } from '@/data/site';
import { Button } from '@/components/ui/button';
import { AppleIcon, PlayStoreIcon } from '@/components/ui/icons';
import { useDownloadModal } from '@/components/layout/download-modal';
import { cn } from '@/lib/utils';

export function Footer() {
  const { openDownloadModal } = useDownloadModal();
  const [showBackTop, setShowBackTop] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      const scrollable =
        document.documentElement.scrollHeight - window.innerHeight;
      setShowBackTop(
        scrollable > 300 && window.scrollY > Math.min(500, scrollable * 0.4)
      );
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const leftMenu = NAV_ITEMS.slice(0, 4);
  const rightMenu = NAV_ITEMS.slice(4);

  return (
    <footer className="relative bg-surface pt-14 pb-20 sm:pb-9">
      <div className="ff-container">
        {/* Top bar: Logo + Native 36x36 Social Icons */}
        <div className="flex flex-col items-center justify-between gap-6 sm:flex-row">
          <Link
            href="/"
            className="inline-flex items-center transition-opacity hover:opacity-85"
            aria-label="FinanceFlow Home"
          >
            <Image
              src="/img/logo-financeflow.svg"
              alt="FinanceFlow"
              width={154}
              height={30}
              className="h-[30px] w-auto"
            />
          </Link>

          <div className="flex items-center gap-3">
            {SOCIAL_LINKS.map((social) => (
              <a
                key={social.name}
                href={social.href}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`Follow FinanceFlow on ${social.name}`}
                className="inline-flex transition-opacity duration-300 hover:opacity-75"
              >
                <Image
                  src={social.icon}
                  alt=""
                  width={36}
                  height={36}
                  className="h-9 w-9"
                />
              </a>
            ))}
          </div>
        </div>

        {/* Middle grid: Menu + Download Card */}
        <div className="mt-14 grid grid-cols-1 gap-12 lg:mt-20 lg:grid-cols-12 lg:gap-7">
          <div className="lg:col-span-4 xl:col-span-3">
            <h3 className="border-b border-white/80 pb-6 text-[18px] font-bold uppercase tracking-[0.06em] text-white">
              Menu
            </h3>
            <div className="mt-7 grid grid-cols-2 gap-x-10 gap-y-2">
              <ul className="space-y-3">
                {leftMenu.map((item) => (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      className="inline-block py-1 text-[14px] uppercase tracking-[0.1em] text-white/80 transition-colors hover:text-white"
                    >
                      {item.label}
                    </Link>
                  </li>
                ))}
              </ul>
              <ul className="space-y-3">
                {rightMenu.map((item) => (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      className="inline-block py-1 text-[14px] uppercase tracking-[0.1em] text-white/80 transition-colors hover:text-white"
                    >
                      {item.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Download Application Card */}
          <div className="rounded-[40px] bg-white/10 p-8 md:p-11 lg:col-span-7 lg:col-start-6 xl:col-span-6 xl:col-start-7">
            <h4 className="text-[18px] font-bold uppercase tracking-[0.06em] text-white">
              Download our Application
            </h4>
            <p className="mt-3 max-w-md text-[16px] leading-relaxed text-ink-muted">
              Manage your crypto holdings, monitor live markets, and earn daily
              rewards on iOS and Android.
            </p>
            <div className="mt-6 flex flex-col gap-4 sm:flex-row">
              <Button
                onClick={() => openDownloadModal('ios')}
                className="w-full sm:w-auto"
              >
                <AppleIcon className="h-5 w-5" />
                App Store
              </Button>
              <Button
                onClick={() => openDownloadModal('android')}
                className="w-full sm:w-auto"
              >
                <PlayStoreIcon className="h-5 w-5" />
                Play Store
              </Button>
            </div>
          </div>
        </div>

        {/* Bottom bar — copyright, legal/compliance links & transparent sandbox disclosure */}
        <div className="mt-16 border-t border-white/20 pt-7 lg:mt-24">
          <div className="flex flex-col items-center justify-between gap-4 text-center sm:flex-row sm:pr-16">
            <p className="text-[14px] text-ink-muted sm:text-[15px]">
              © {new Date().getFullYear()} FinanceFlow, Inc. All rights reserved.
            </p>
            <div className="flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-[12px] font-medium uppercase tracking-[0.08em] text-ink-subtle sm:text-[13px]">
              <Link href="/security" className="transition-colors hover:text-white">
                Security
              </Link>
              <Link
                href="/legal/privacy"
                className="transition-colors hover:text-white"
              >
                Privacy
              </Link>
              <Link
                href="/legal/terms"
                className="transition-colors hover:text-white"
              >
                Terms
              </Link>
              <a
                href="https://github.com/binhphanbp/finance-flow"
                target="_blank"
                rel="noopener noreferrer"
                className="transition-colors hover:text-white"
              >
                GitHub
              </a>
            </div>
          </div>

          <p className="mt-5 max-w-3xl text-center text-[12px] leading-relaxed text-ink-subtle/80 sm:text-left">
            Market prices stream from public CoinGecko &amp; Binance endpoints.
            The $10,000 paper-trading portfolio and staking calculator operate
            with simulated balances for analytical and educational workflows
            only—not financial advice.
          </p>
        </div>
      </div>

      {/* Floating Back to Top Button (z-30 so it stays beneath Drawer z-40 & Modals z-50) */}
      <button
        type="button"
        onClick={scrollToTop}
        aria-label="Scroll back to top"
        className={cn(
          'fixed right-4 z-30 flex h-10 w-10 items-center justify-center rounded-full border border-white/15 bg-brand/95 text-white shadow-lg backdrop-blur-sm transition-all duration-300 hover:bg-white hover:text-brand cursor-pointer md:right-8 md:h-12 md:w-12',
          showBackTop
            ? 'bottom-4 translate-y-0 opacity-100 md:bottom-6'
            : 'pointer-events-none -bottom-16 translate-y-4 opacity-0'
        )}
      >
        <ArrowUp className="h-4 w-4 md:h-5 md:w-5" />
      </button>
    </footer>
  );
}
