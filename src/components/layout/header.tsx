'use client';

import { useEffect, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { AnimatePresence, motion } from 'motion/react';
import { NAV_ITEMS } from '@/data/site';
import { Button } from '@/components/ui/button';
import { useDownloadModal } from '@/components/layout/download-modal';
import { cn } from '@/lib/utils';

export function Header() {
  const pathname = usePathname();
  const { openDownloadModal } = useDownloadModal();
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
            ? 'bg-canvas border-b border-white/10'
            : scrolled
              ? 'bg-surface/92 shadow-[0_14px_34px_-10px_rgba(0,0,0,0.75)] backdrop-blur-lg border-b border-white/8'
              : 'bg-gradient-to-b from-surface/90 via-surface/35 to-transparent'
        )}
      >
        <div
          className={cn(
            'ff-container flex items-center justify-between transition-[height] duration-300',
            scrolled ? 'h-[76px]' : 'h-[76px] md:h-[100px]'
          )}
        >
          {/* Logo + Nav Links */}
          <div className="flex items-center gap-8 xl:gap-14">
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
                className="h-[28px] w-auto md:h-[30px]"
              />
            </Link>

            <nav
              aria-label="Primary navigation"
              className="relative hidden items-center lg:flex"
            >
              <span
                aria-hidden="true"
                className="mr-8 hidden h-12 w-px bg-white/12 xl:block"
              />
              <ul className="flex items-center gap-1 xl:gap-2">
                {NAV_ITEMS.map((item) => {
                  const active = isActive(item.href);
                  return (
                    <li key={item.href}>
                      <Link
                        href={item.href}
                        className={cn(
                          'group relative inline-flex items-center px-3.5 py-2 text-[14px] font-medium uppercase tracking-[0.1em] transition-colors duration-300',
                          active ? 'text-white' : 'text-white/80 hover:text-white'
                        )}
                      >
                        {item.label}
                        <span
                          className={cn(
                            'absolute bottom-1 left-3.5 right-3.5 h-[1.5px] origin-center rounded-full bg-white transition-transform duration-300',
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

          {/* Right CTA & Mobile Hamburger */}
          <div className="flex items-center gap-4">
            <Button
              size="sm"
              onClick={() => openDownloadModal('ios')}
              className="hidden lg:inline-flex"
            >
              Download App
            </Button>

            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={mobileOpen}
              className="relative flex h-[45px] w-[45px] items-center justify-center rounded-full bg-brand text-white transition-transform duration-300 hover:bg-blue-500 active:scale-95 lg:hidden cursor-pointer"
            >
              <span className="sr-only">Toggle Menu</span>
              <div className="flex h-4 w-6 flex-col items-center justify-between">
                <span
                  className={cn(
                    'block h-[2px] w-6 rounded-full bg-white transition-all duration-300',
                    mobileOpen && 'translate-y-[7px] rotate-45'
                  )}
                />
                <span
                  className={cn(
                    'block h-[2px] w-6 rounded-full bg-white transition-all duration-300',
                    mobileOpen && 'scale-x-0 opacity-0'
                  )}
                />
                <span
                  className={cn(
                    'block h-[2px] w-6 rounded-full bg-white transition-all duration-300',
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
            className="fixed inset-0 top-[76px] z-40 flex flex-col items-center justify-center overflow-hidden bg-[#010725] px-6 lg:hidden"
          >
            {/* Ambient radial glow matching original nav-mobile-blur */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 flex items-center justify-center opacity-70"
            >
              <Image
                src="/img/blur-menu-mobile.png"
                alt=""
                width={900}
                height={900}
                className="h-auto w-[150%] max-w-none object-contain"
              />
            </div>

            <motion.ul
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 10 }}
              transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
              className="relative z-10 flex w-full max-w-[320px] flex-col items-center gap-2"
            >
              {NAV_ITEMS.map((item) => {
                const active = isActive(item.href);
                return (
                  <li key={item.href} className="w-full text-center">
                    <Link
                      href={item.href}
                      onClick={() => setMobileOpen(false)}
                      className={cn(
                        'relative inline-block py-3.5 text-[24px] font-bold uppercase tracking-[0.08em] transition-colors',
                        active ? 'text-white' : 'text-white/75 hover:text-white'
                      )}
                    >
                      {item.label}
                      {active ? (
                        <span className="absolute right-0 bottom-2 left-0 h-[2px] rounded-full bg-brand" />
                      ) : null}
                    </Link>
                  </li>
                );
              })}

              <li className="mt-5 w-full">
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
