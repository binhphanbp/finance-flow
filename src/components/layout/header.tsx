'use client';

import { useEffect, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { AnimatePresence, motion } from 'motion/react';
import { Search } from 'lucide-react';
import { NAV_ITEMS } from '@/data/site';
import { Button } from '@/components/ui/button';
import { useDownloadModal } from '@/components/layout/download-modal';
import { useCommandPalette } from '@/components/layout/command-palette';
import { useMarketPortfolio } from '@/components/providers/market-portfolio-provider';
import { cn } from '@/lib/utils';

export function Header() {
  const pathname = usePathname();
  const { openDownloadModal } = useDownloadModal();
  const { openPalette } = useCommandPalette();
  const { currency, toggleCurrency } = useMarketPortfolio();
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 40);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    const onResize = () => {
      if (window.innerWidth >= 1024) {
        setMobileOpen(false);
      }
    };
    window.addEventListener('resize', onResize, { passive: true });
    return () => window.removeEventListener('resize', onResize);
  }, []);

  useEffect(() => {
    if (!mobileOpen) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prev;
    };
  }, [mobileOpen]);

  const isActive = (href: string) => {
    if (href === '/') return pathname === '/';
    return pathname === href || pathname.startsWith(`${href}/`);
  };

  return (
    <>
      <header
        className={cn(
          'fixed top-0 left-0 right-0 z-50 transition-all duration-300',
          mobileOpen
            ? 'bg-[#010725] border-b border-white/10'
            : scrolled
              ? 'bg-surface/92 shadow-[0_14px_34px_-10px_rgba(0,0,0,0.75)] backdrop-blur-lg border-b border-white/8'
              : 'bg-gradient-to-b from-surface/90 via-surface/35 to-transparent'
        )}
      >
        <div
          className={cn(
            'ff-container flex items-center justify-between gap-4 transition-[height] duration-300',
            scrolled ? 'h-[76px]' : 'h-[76px] md:h-[100px]'
          )}
        >
          {/* Logo + Nav Links */}
          <div className="flex min-w-0 items-center gap-4 xl:gap-7">
            <Link
              href="/"
              onClick={() => setMobileOpen(false)}
              className="relative z-10 flex shrink-0 items-center transition-opacity hover:opacity-90"
              aria-label="FinanceFlow Home"
            >
              <Image
                src="/img/logo-financeflow.svg"
                alt="FinanceFlow"
                width={154}
                height={30}
                priority
                className="h-[25px] w-auto xl:h-[28px]"
              />
            </Link>

            <nav
              aria-label="Primary navigation"
              className="relative hidden items-center lg:flex"
            >
              <span
                aria-hidden="true"
                className="mr-5 hidden h-9 w-px bg-white/12 2xl:block"
              />
              <ul className="flex items-center gap-0.5 xl:gap-1">
                {NAV_ITEMS.map((item) => {
                  const active = isActive(item.href);
                  return (
                    <li key={item.href}>
                      <Link
                        href={item.href}
                        className={cn(
                          'group relative inline-flex items-center gap-1 whitespace-nowrap px-2 py-2 text-[12px] font-medium uppercase tracking-[0.08em] transition-colors duration-300 xl:px-2.5 xl:text-[13px]',
                          active ? 'text-white' : 'text-white/80 hover:text-white'
                        )}
                      >
                        <span>{item.label}</span>
                        {item.badge ? (
                          <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/20 px-1.5 py-0.5 text-[9px] font-bold tracking-wider text-emerald-300">
                            <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                            {item.badge}
                          </span>
                        ) : null}
                        <span
                          className={cn(
                            'absolute bottom-1 left-2 right-2 h-[1.5px] origin-center rounded-full bg-white transition-transform duration-300 xl:left-2.5 xl:right-2.5',
                            active
                              ? 'scale-x-100'
                              : 'scale-x-0 group-hover:scale-x-100'
                          )}
                        />
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </nav>
          </div>

          {/* Right Utilities (Search Ctrl+K, USD/VND, Download App) & Mobile Hamburger */}
          <div className="flex shrink-0 items-center gap-2">
            {/* Command Palette trigger */}
            <button
              type="button"
              onClick={openPalette}
              aria-label="Open quick search (Ctrl+K)"
              className="hidden h-[40px] items-center gap-1.5 rounded-full border border-white/12 bg-white/8 px-3 text-xs font-medium text-ink-muted backdrop-blur-sm transition-all hover:border-brand hover:bg-surface hover:text-white md:inline-flex cursor-pointer"
            >
              <Search className="h-3.5 w-3.5" />
              <span className="hidden 2xl:inline">Search</span>
              <kbd className="rounded bg-canvas/80 px-1.5 py-0.5 font-mono text-[10px] text-white/80">
                ⌘K
              </kbd>
            </button>

            {/* Currency Switcher */}
            <button
              type="button"
              onClick={toggleCurrency}
              aria-label={`Switch display currency (currently ${currency})`}
              title="Toggle USD / VND currency"
              className="hidden h-[40px] items-center whitespace-nowrap rounded-full border border-white/12 bg-white/8 px-3 text-xs font-bold tracking-wider text-white backdrop-blur-sm transition-all hover:border-brand hover:bg-brand sm:inline-flex cursor-pointer"
            >
              {currency === 'USD' ? '$ USD' : '₫ VND'}
            </button>

            <Button
              size="sm"
              onClick={() => openDownloadModal('ios')}
              className="hidden h-[42px] px-4 text-[12px] lg:inline-flex xl:px-5"
            >
              Download App
            </Button>

            {/* Mobile Search */}
            <button
              type="button"
              onClick={openPalette}
              aria-label="Search tokens and pages"
              className="flex h-[42px] w-[42px] items-center justify-center rounded-full border border-white/12 bg-white/10 text-white md:hidden cursor-pointer"
            >
              <Search className="h-4 w-4" />
            </button>

            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              aria-label={
                mobileOpen ? 'Close navigation menu' : 'Open navigation menu'
              }
              aria-expanded={mobileOpen}
              className="relative flex h-[44px] w-[44px] items-center justify-center rounded-full bg-brand text-white transition-transform duration-300 hover:bg-blue-500 active:scale-95 lg:hidden cursor-pointer"
            >
              <span className="sr-only">Toggle Menu</span>
              <div className="flex h-4 w-5 flex-col items-center justify-between">
                <span
                  className={cn(
                    'block h-[2px] w-5 rounded-full bg-white transition-all duration-300',
                    mobileOpen && 'translate-y-[7px] rotate-45'
                  )}
                />
                <span
                  className={cn(
                    'block h-[2px] w-5 rounded-full bg-white transition-all duration-300',
                    mobileOpen && 'scale-x-0 opacity-0'
                  )}
                />
                <span
                  className={cn(
                    'block h-[2px] w-5 rounded-full bg-white transition-all duration-300',
                    mobileOpen && '-translate-y-[7px] -rotate-45'
                  )}
                />
              </div>
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Fullscreen Drawer */}
      <AnimatePresence>
        {mobileOpen ? (
          <motion.nav
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            aria-label="Mobile navigation"
            className="fixed inset-0 top-[76px] z-40 flex flex-col items-center justify-center overflow-y-auto bg-[#010725] px-6 py-8 lg:hidden"
          >
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 flex items-center justify-center opacity-55"
            >
              <Image
                src="/img/blur-menu-mobile.png"
                alt=""
                width={900}
                height={900}
                className="h-auto w-[140%] max-w-none object-contain"
              />
            </div>

            <motion.ul
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 10 }}
              transition={{ duration: 0.26, ease: [0.22, 1, 0.36, 1] }}
              className="relative z-10 flex w-full max-w-[320px] flex-col items-center gap-1"
            >
              {NAV_ITEMS.map((item) => {
                const active = isActive(item.href);
                return (
                  <li key={item.href} className="w-full text-center">
                    <Link
                      href={item.href}
                      onClick={() => setMobileOpen(false)}
                      className={cn(
                        'relative inline-flex items-center gap-2 py-3 text-[22px] font-bold uppercase tracking-[0.08em] transition-colors',
                        active ? 'text-white' : 'text-white/75 hover:text-white'
                      )}
                    >
                      <span>{item.label}</span>
                      {item.badge ? (
                        <span className="rounded-full bg-emerald-500/20 px-2 py-0.5 text-[10px] font-bold text-emerald-300">
                          {item.badge}
                        </span>
                      ) : null}
                      {active ? (
                        <span className="absolute right-0 bottom-1.5 left-0 h-[2px] rounded-full bg-brand" />
                      ) : null}
                    </Link>
                  </li>
                );
              })}

              <li className="mt-4 flex w-full items-center gap-3">
                <button
                  type="button"
                  onClick={toggleCurrency}
                  className="flex h-12 flex-1 items-center justify-center rounded-full border border-white/15 bg-surface text-xs font-bold uppercase tracking-widest text-white cursor-pointer"
                >
                  Currency: {currency}
                </button>
              </li>

              <li className="mt-3 w-full">
                <Button
                  className="w-full"
                  onClick={() => {
                    setMobileOpen(false);
                    openDownloadModal('ios');
                  }}
                >
                  Download App
                </Button>
              </li>
            </motion.ul>
          </motion.nav>
        ) : null}
      </AnimatePresence>
    </>
  );
}
