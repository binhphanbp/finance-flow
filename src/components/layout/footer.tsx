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
      const scrollable = document.documentElement.scrollHeight - window.innerHeight;
      setShowBackTop(scrollable > 300 && window.scrollY > Math.min(500, scrollable * 0.4));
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
    <footer className="relative bg-surface pt-14 pb-9 border-t border-white/6">
      <div className="ff-container">
        {/* Top bar: Logo + Socials */}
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
                className="flex h-10 w-10 items-center justify-center rounded-full bg-white/10 transition-all duration-300 hover:scale-105 hover:bg-brand"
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
          {/* Menu column */}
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
          <div className="rounded-[40px] border border-white/8 bg-white/10 p-8 backdrop-blur-sm md:p-10 lg:col-span-7 lg:col-start-6 xl:col-span-6 xl:col-start-7">
            <h4 className="text-[18px] font-bold uppercase tracking-[0.06em] text-white">
              Download our Application
            </h4>
            <p className="mt-3 max-w-md text-[16px] leading-relaxed text-ink-muted">
              Trade 350+ digital assets, automate daily rewards, and monitor real-time
              markets from anywhere in the world.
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

        {/* Bottom bar */}
        <div className="mt-16 flex flex-col items-center justify-between gap-4 border-t border-white/25 pt-7 text-center sm:flex-row sm:pr-16 lg:mt-28">
          <p className="text-[15px] text-ink-muted">
            © {new Date().getFullYear()} FinanceFlow, Inc. All rights reserved.
          </p>
          <p className="text-sm text-ink-subtle">
            Built with Next.js, TypeScript & Tailwind CSS
          </p>
        </div>
      </div>

      {/* Floating Back to Top Button */}
      <button
        type="button"
        onClick={scrollToTop}
        aria-label="Scroll back to top"
        className={cn(
          'fixed right-6 z-40 flex h-12 w-12 items-center justify-center rounded-full bg-brand text-white shadow-[0_12px_30px_-5px_rgba(3,40,238,0.85)] transition-all duration-300 hover:bg-white hover:text-brand cursor-pointer md:right-8',
          showBackTop
            ? 'bottom-6 translate-y-0 opacity-100'
            : 'pointer-events-none -bottom-16 translate-y-4 opacity-0'
        )}
      >
        <ArrowUp className="h-5 w-5" />
      </button>
    </footer>
  );
}
