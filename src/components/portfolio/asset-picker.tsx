'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Check, ChevronDown, Search } from 'lucide-react';
import type { TokenItem } from '@/data/tokens';
import { TokenAvatar } from '@/components/tokens/tokens-table';
import { cn } from '@/lib/utils';

interface AssetPickerProps {
  tokens: TokenItem[];
  selected: TokenItem;
  onSelect: (tokenId: string) => void;
  formatPrice: (usd: number) => string;
}

export function AssetPicker({
  tokens,
  selected,
  onSelect,
  formatPrice,
}: AssetPickerProps) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const containerRef = useRef<HTMLDivElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!open) return;

    const handleClickOutside = (event: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setOpen(false);
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    window.addEventListener('keydown', handleKeyDown);
    const timer = window.setTimeout(() => searchInputRef.current?.focus(), 40);

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      window.removeEventListener('keydown', handleKeyDown);
      window.clearTimeout(timer);
    };
  }, [open]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return tokens;
    return tokens.filter(
      (t) =>
        t.name.toLowerCase().includes(q) || t.symbol.toLowerCase().includes(q)
    );
  }, [tokens, query]);

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        onClick={() => {
          setOpen((prev) => {
            if (!prev) setQuery('');
            return !prev;
          });
        }}
        aria-haspopup="listbox"
        aria-expanded={open}
        className={cn(
          'flex h-[58px] w-full items-center justify-between gap-3 rounded-2xl border bg-canvas px-4 text-left transition-colors cursor-pointer',
          open
            ? 'border-brand'
            : 'border-white/12 hover:border-white/30'
        )}
      >
        <div className="flex min-w-0 items-center gap-3">
          <div className="scale-90">
            <TokenAvatar token={selected} />
          </div>
          <div className="min-w-0">
            <p className="truncate text-sm font-bold text-white">
              {selected.name}{' '}
              <span className="font-normal text-ink-subtle">
                ({selected.symbol})
              </span>
            </p>
            <p className="tabular-nums text-xs text-ink-muted">
              {formatPrice(selected.price)}
            </p>
          </div>
        </div>

        <ChevronDown
          className={cn(
            'h-4 w-4 shrink-0 text-ink-subtle transition-transform duration-200',
            open && 'rotate-180 text-white'
          )}
        />
      </button>

      <AnimatePresence>
        {open ? (
          <motion.div
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 4 }}
            transition={{ duration: 0.16 }}
            role="listbox"
            aria-label="Select cryptocurrency asset"
            className="absolute top-full left-0 right-0 z-30 mt-2 overflow-hidden rounded-2xl border border-white/15 bg-[#030b33] shadow-[0_24px_60px_-12px_rgba(0,0,0,0.85)]"
          >
            {/* Search input */}
            <div className="flex items-center gap-2.5 border-b border-white/10 px-3.5 py-2.5">
              <Search className="h-4 w-4 shrink-0 text-ink-subtle" />
              <input
                ref={searchInputRef}
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Filter asset (BTC, ETH, SOL...)"
                className="w-full bg-transparent text-xs text-white placeholder:text-ink-subtle outline-none"
              />
            </div>

            {/* Scrollable options list */}
            <div className="max-h-[260px] overflow-y-auto p-1.5">
              {filtered.length === 0 ? (
                <p className="py-6 text-center text-xs text-ink-subtle">
                  No matching assets
                </p>
              ) : (
                filtered.map((token) => {
                  const isSelected = token.id === selected.id;
                  const positive = token.change24h >= 0;

                  return (
                    <button
                      key={token.id}
                      type="button"
                      role="option"
                      aria-selected={isSelected}
                      onClick={() => {
                        onSelect(token.id);
                        setOpen(false);
                      }}
                      className={cn(
                        'flex w-full items-center justify-between gap-3 rounded-xl px-3 py-2.5 text-left transition-colors cursor-pointer',
                        isSelected
                          ? 'bg-brand text-white'
                          : 'text-white hover:bg-white/8'
                      )}
                    >
                      <div className="flex min-w-0 items-center gap-2.5">
                        <span
                          className="h-2.5 w-2.5 shrink-0 rounded-full"
                          style={{ backgroundColor: token.accentColor }}
                        />
                        <div className="min-w-0">
                          <p className="truncate text-xs font-bold">
                            {token.name}
                          </p>
                          <p
                            className={cn(
                              'text-[11px]',
                              isSelected ? 'text-white/75' : 'text-ink-subtle'
                            )}
                          >
                            {token.symbol}
                          </p>
                        </div>
                      </div>

                      <div className="flex shrink-0 items-center gap-2.5 text-right">
                        <div>
                          <p className="tabular-nums text-xs font-bold">
                            {formatPrice(token.price)}
                          </p>
                          <p
                            className={cn(
                              'tabular-nums text-[10px] font-semibold',
                              isSelected
                                ? 'text-white/85'
                                : positive
                                  ? 'text-emerald-400'
                                  : 'text-rose-400'
                            )}
                          >
                            {positive ? '+' : ''}
                            {token.change24h.toFixed(2)}%
                          </p>
                        </div>
                        {isSelected ? (
                          <Check className="h-3.5 w-3.5 shrink-0 text-white" />
                        ) : null}
                      </div>
                    </button>
                  );
                })
              )}
            </div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </div>
  );
}
