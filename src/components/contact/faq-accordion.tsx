'use client';

import { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { FAQ_ITEMS } from '@/data/content';
import { cn } from '@/lib/utils';

export function FaqAccordion() {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <div className="mx-auto mt-14 max-w-[840px] divide-y divide-white/20 border-t border-b border-white/20">
      {FAQ_ITEMS.map((item, idx) => {
        const isOpen = openIndex === idx;
        return (
          <div key={item.question}>
            <button
              type="button"
              onClick={() => setOpenIndex(isOpen ? null : idx)}
              aria-expanded={isOpen}
              className="flex w-full items-center justify-between gap-6 py-7 text-left text-[19px] font-bold leading-snug text-white transition-colors hover:text-blue-300 md:py-8 md:text-[26px] cursor-pointer"
            >
              <span>{item.question}</span>

              {/* Signature FinanceFlow minimalist + / - animated bar icon */}
              <span
                aria-hidden="true"
                className="relative flex h-7 w-7 shrink-0 items-center justify-center"
              >
                <span className="block h-[2px] w-6 rounded-full bg-white transition-transform duration-300" />
                <span
                  className={cn(
                    'absolute block h-[2px] w-6 rounded-full bg-white transition-all duration-300',
                    isOpen ? 'rotate-0 opacity-0' : 'rotate-90 opacity-100'
                  )}
                />
              </span>
            </button>

            <AnimatePresence initial={false}>
              {isOpen ? (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: 'auto', opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
                  className="overflow-hidden"
                >
                  <p className="pb-7 text-[16px] leading-[1.75] text-ink-muted md:text-[18px]">
                    {item.answer}
                  </p>
                </motion.div>
              ) : null}
            </AnimatePresence>
          </div>
        );
      })}
    </div>
  );
}
