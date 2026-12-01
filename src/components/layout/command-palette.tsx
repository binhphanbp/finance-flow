'use client';

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import { useRouter } from 'next/navigation';
import { AnimatePresence, motion } from 'motion/react';
import {
  ArrowRight,
  Compass,
  DollarSign,
  FileText,
  RotateCcw,
  Search,
  Smartphone,
  TrendingDown,
  TrendingUp,
  Wallet,
  X,
} from 'lucide-react';
import { FOOTER_MENU_ITEMS } from '@/data/site';
import { BLOG_POSTS } from '@/data/posts';
import { useMarketPortfolio } from '@/components/providers/market-portfolio-provider';
import { useDownloadModal } from '@/components/layout/download-modal';
import { cn } from '@/lib/utils';

interface CommandPaletteContextValue {
  openPalette: () => void;
  closePalette: () => void;
}

const CommandPaletteContext = createContext<CommandPaletteContextValue | null>(
  null
);

export function useCommandPalette() {
  const ctx = useContext(CommandPaletteContext);
  if (!ctx) {
    throw new Error(
      'useCommandPalette must be used within CommandPaletteProvider'
    );
  }
  return ctx;
}

interface PaletteItem {
  id: string;
  group: 'Tokens' | 'Pages' | 'Quick Actions' | 'Articles';
  title: string;
  subtitle?: string;
  badge?: string;
  positive?: boolean;
  icon: ReactNode;
  onSelect: () => void;
}

export function CommandPaletteProvider({ children }: { children: ReactNode }) {
  const router = useRouter();
  const {
    tokens,
    currency,
    toggleCurrency,
    formatPrice,
    resetDemoPortfolio,
  } = useMarketPortfolio();
  const { openDownloadModal } = useDownloadModal();

  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [activeIndex, setActiveIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  const openPalette = useCallback(() => {
    setQuery('');
    setActiveIndex(0);
    setOpen(true);
  }, []);

  const closePalette = useCallback(() => {
    setOpen(false);
  }, []);

  // Global Cmd+K / Ctrl+K shortcut
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        setOpen((prev) => {
          if (!prev) {
            setQuery('');
            setActiveIndex(0);
          }
          return !prev;
        });
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  useEffect(() => {
    if (!open) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const focusTimer = window.setTimeout(() => inputRef.current?.focus(), 40);
    return () => {
      document.body.style.overflow = prev;
      window.clearTimeout(focusTimer);
    };
  }, [open]);

  const items = useMemo<PaletteItem[]>(() => {
    const q = query.trim().toLowerCase();

    const go = (href: string) => {
      setOpen(false);
      router.push(href);
    };

    const tokenItems: PaletteItem[] = tokens
      .filter(
        (t) =>
          !q ||
          t.name.toLowerCase().includes(q) ||
          t.symbol.toLowerCase().includes(q) ||
          t.category.toLowerCase().includes(q)
      )
      .slice(0, q ? 8 : 5)
      .map((token) => ({
        id: `token-${token.id}`,
        group: 'Tokens',
        title: `${token.name} (${token.symbol})`,
        subtitle: `${token.category} • Open live chart & trade simulator`,
        badge: `${formatPrice(token.price)} (${token.change24h >= 0 ? '+' : ''}${token.change24h.toFixed(2)}%)`,
        positive: token.change24h >= 0,
        icon:
          token.change24h >= 0 ? (
            <TrendingUp className="h-4 w-4 text-emerald-400" />
          ) : (
            <TrendingDown className="h-4 w-4 text-rose-400" />
          ),
        onSelect: () => go(`/tokens/${token.id}`),
      }));

    const rawActionItems: PaletteItem[] = [
      {
        id: 'action-currency',
        group: 'Quick Actions',
        title: `Switch display currency to ${currency === 'USD' ? 'VND (₫)' : 'USD ($)'}`,
        subtitle: `Currently displaying prices in ${currency}`,
        icon: <DollarSign className="h-4 w-4 text-blue-300" />,
        onSelect: () => {
          toggleCurrency();
          setOpen(false);
        },
      },
      {
        id: 'action-portfolio',
        group: 'Quick Actions',
        title: 'Open Live Paper-Trading Portfolio',
        subtitle: 'Trade with $10,000 simulated balance & live PnL',
        icon: <Wallet className="h-4 w-4 text-emerald-300" />,
        onSelect: () => go('/portfolio'),
      },
      {
        id: 'action-download',
        group: 'Quick Actions',
        title: 'Download Klero Mobile App',
        subtitle: 'Get iOS & Android QR install links',
        icon: <Smartphone className="h-4 w-4 text-blue-300" />,
        onSelect: () => {
          setOpen(false);
          openDownloadModal('ios');
        },
      },
      {
        id: 'action-reset',
        group: 'Quick Actions',
        title: 'Reset $10,000 Demo Portfolio',
        subtitle: 'Restore starter crypto positions and cash balance',
        icon: <RotateCcw className="h-4 w-4 text-amber-300" />,
        onSelect: () => {
          resetDemoPortfolio();
          setOpen(false);
          router.push('/portfolio');
        },
      },
    ];

    const actionItems = rawActionItems.filter(
      (item) =>
        !q ||
        item.title.toLowerCase().includes(q) ||
        (item.subtitle?.toLowerCase().includes(q) ?? false)
    );

    const allPages = [
      ...FOOTER_MENU_ITEMS.map((item) =>
        item.href === '/lab'
          ? { label: 'DCA Strategy Lab', href: item.href }
          : item
      ),
      { label: 'Security & Trust', href: '/security' },
      { label: 'Privacy Policy', href: '/legal/privacy' },
      { label: 'Terms of Service', href: '/legal/terms' },
    ];

    const pageItems: PaletteItem[] = allPages
      .filter((p) => !q || p.label.toLowerCase().includes(q))
      .map((page) => ({
        id: `page-${page.href}`,
        group: 'Pages',
        title: page.label,
        subtitle: page.href,
        icon: <Compass className="h-4 w-4 text-ink-subtle" />,
        onSelect: () => go(page.href),
      }));

    const articleItems: PaletteItem[] = BLOG_POSTS.filter(
      (post) =>
        !q ||
        post.title.toLowerCase().includes(q) ||
        post.category.toLowerCase().includes(q)
    )
      .slice(0, q ? 5 : 3)
      .map((post) => ({
        id: `post-${post.slug}`,
        group: 'Articles',
        title: post.title,
        subtitle: `${post.category} • ${post.readTime}`,
        icon: <FileText className="h-4 w-4 text-blue-300" />,
        onSelect: () => go(`/blog/${post.slug}`),
      }));

    return [...tokenItems, ...actionItems, ...pageItems, ...articleItems];
  }, [
    query,
    tokens,
    currency,
    formatPrice,
    toggleCurrency,
    openDownloadModal,
    resetDemoPortfolio,
    router,
  ]);

  const safeActiveIndex = Math.min(activeIndex, Math.max(0, items.length - 1));

  const handleKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'Escape') {
      setOpen(false);
      return;
    }
    if (event.key === 'ArrowDown') {
      event.preventDefault();
      setActiveIndex((prev) => (items.length ? (prev + 1) % items.length : 0));
      return;
    }
    if (event.key === 'ArrowUp') {
      event.preventDefault();
      setActiveIndex((prev) =>
        items.length ? (prev - 1 + items.length) % items.length : 0
      );
      return;
    }
    if (event.key === 'Enter' && items[safeActiveIndex]) {
      event.preventDefault();
      items[safeActiveIndex].onSelect();
    }
  };

  return (
    <CommandPaletteContext.Provider value={{ openPalette, closePalette }}>
      {children}

      <AnimatePresence>
        {open ? (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.16 }}
            onClick={closePalette}
            className="fixed inset-0 z-50 flex items-start justify-center bg-canvas/80 px-3 pt-[6vh] backdrop-blur-md sm:px-4 sm:pt-[10vh]"
            role="dialog"
            aria-modal="true"
            aria-label="Global command search"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: -12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.97, y: -8 }}
              transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-2xl overflow-hidden rounded-[28px] border border-white/15 bg-surface shadow-[0_32px_90px_-15px_rgba(3,40,238,0.65)]"
            >
              {/* Search bar */}
              <div className="flex items-center gap-3 border-b border-white/12 px-5 py-4">
                <Search className="h-5 w-5 shrink-0 text-blue-300" />
                <input
                  ref={inputRef}
                  type="text"
                  value={query}
                  onChange={(e) => {
                    setQuery(e.target.value);
                    setActiveIndex(0);
                  }}
                  onKeyDown={handleKeyDown}
                  placeholder="Search tokens, pages, or articles..."
                  className="w-full bg-transparent text-[15px] text-white placeholder:text-ink-subtle outline-none sm:text-[16px]"
                />
                <button
                  type="button"
                  onClick={closePalette}
                  aria-label="Close command palette"
                  className="flex h-8 w-8 items-center justify-center rounded-full bg-white/10 text-ink-muted transition-colors hover:bg-brand hover:text-white cursor-pointer"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              {/* Results */}
              <div className="max-h-[58vh] overflow-y-auto p-3">
                {items.length === 0 ? (
                  <p className="py-10 text-center text-sm text-ink-muted">
                    No results found for &ldquo;{query}&rdquo;.
                  </p>
                ) : (
                  <ul className="space-y-1">
                    {items.map((item, idx) => {
                      const prevGroup = idx > 0 ? items[idx - 1].group : null;
                      const showHeader = item.group !== prevGroup;
                      const isActive = idx === safeActiveIndex;

                      return (
                        <li key={item.id}>
                          {showHeader ? (
                            <p className="mt-2.5 mb-1.5 px-3 text-[11px] font-bold uppercase tracking-[0.12em] text-ink-subtle first:mt-0">
                              {item.group}
                            </p>
                          ) : null}

                          <button
                            type="button"
                            onMouseEnter={() => setActiveIndex(idx)}
                            onClick={item.onSelect}
                            className={cn(
                              'flex w-full items-center justify-between gap-3 rounded-2xl px-3.5 py-3 text-left transition-colors cursor-pointer',
                              isActive
                                ? 'bg-brand text-white'
                                : 'text-white/90 hover:bg-white/8'
                            )}
                          >
                            <div className="flex min-w-0 items-center gap-3">
                              <span
                                className={cn(
                                  'flex h-9 w-9 shrink-0 items-center justify-center rounded-xl',
                                  isActive ? 'bg-white/15' : 'bg-canvas/70'
                                )}
                              >
                                {item.icon}
                              </span>
                              <div className="min-w-0">
                                <p className="truncate text-sm font-bold">
                                  {item.title}
                                </p>
                                {item.subtitle ? (
                                  <p
                                    className={cn(
                                      'truncate text-xs',
                                      isActive
                                        ? 'text-white/80'
                                        : 'text-ink-subtle'
                                    )}
                                  >
                                    {item.subtitle}
                                  </p>
                                ) : null}
                              </div>
                            </div>

                            <div className="flex shrink-0 items-center gap-2">
                              {item.badge ? (
                                <span
                                  className={cn(
                                    'hidden rounded-full px-2.5 py-1 text-xs font-semibold sm:inline-flex',
                                    isActive
                                      ? 'bg-white/20 text-white'
                                      : item.positive
                                        ? 'bg-emerald-500/15 text-emerald-300'
                                        : 'bg-rose-500/15 text-rose-300'
                                  )}
                                >
                                  {item.badge}
                                </span>
                              ) : null}
                              <ArrowRight className="h-4 w-4 opacity-60" />
                            </div>
                          </button>
                        </li>
                      );
                    })}
                  </ul>
                )}
              </div>

              {/* Footer hints (desktop keyboard shortcuts only) */}
              <div className="hidden items-center justify-between border-t border-white/10 bg-canvas/50 px-5 py-2.5 text-[11px] text-ink-subtle sm:flex">
                <div className="flex items-center gap-4">
                  <span>↑↓ Navigate</span>
                  <span>↵ Select</span>
                  <span>Esc Close</span>
                </div>
                <span className="font-semibold text-blue-300">
                  Klero Command
                </span>
              </div>
            </motion.div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </CommandPaletteContext.Provider>
  );
}
