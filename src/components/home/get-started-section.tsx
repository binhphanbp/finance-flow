'use client';

import { useEffect, useState } from 'react';
import Image from 'next/image';
import { AnimatePresence, motion } from 'motion/react';
import { Play, X } from 'lucide-react';
import { GET_STARTED_STEPS } from '@/data/content';
import { SITE_CONFIG } from '@/data/site';
import { Reveal } from '@/components/ui/motion';

export function GetStartedSection() {
  const [videoOpen, setVideoOpen] = useState(false);

  useEffect(() => {
    if (!videoOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setVideoOpen(false);
    };
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [videoOpen]);

  return (
    <>
      <section className="py-24 md:py-36">
        <div className="ff-container">
          <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12 lg:gap-7">
            {/* Left steps */}
            <Reveal className="lg:col-span-5">
              <h2 className="ff-h2 text-white">Get started today</h2>
              <p className="mt-5 text-[16px] leading-[1.7] text-ink-muted md:text-[18px]">
                Explore the world of modern cryptocurrency trading. Create your
                account in minutes and unlock global market opportunities.
              </p>

              <ol className="mt-10 space-y-5">
                {GET_STARTED_STEPS.map((step) => (
                  <li
                    key={step.label}
                    className="flex items-center gap-4 text-[16px] font-medium text-white md:text-[18px]"
                  >
                    <span className="flex h-[46px] w-[46px] shrink-0 items-center justify-center rounded-[13px] bg-brand shadow-[0_8px_24px_-6px_rgba(3,40,238,0.8)]">
                      <Image
                        src={step.icon}
                        alt=""
                        width={46}
                        height={46}
                        className="h-[46px] w-[46px]"
                      />
                    </span>
                    <span>{step.label}</span>
                  </li>
                ))}
              </ol>
            </Reveal>

            {/* Right interactive video card */}
            <Reveal delay={0.12} className="lg:col-span-7 lg:pl-4">
              <button
                type="button"
                onClick={() => setVideoOpen(true)}
                aria-label="Play FinanceFlow product walkthrough video"
                className="group relative block aspect-[16/10] w-full overflow-hidden rounded-[40px] border border-white/10 bg-brand-hover text-left shadow-[0_28px_70px_-20px_rgba(1,7,37,0.85)] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
              >
                <Image
                  src="/img/video-1.jpg"
                  alt="Watch FinanceFlow walkthrough video"
                  fill
                  sizes="(max-width: 1024px) 100vw, 60vw"
                  className="object-cover transition-transform duration-500 ease-out group-hover:scale-105"
                />

                {/* Dark navy overlay */}
                <span
                  aria-hidden="true"
                  className="absolute inset-0 bg-canvas/55 transition-colors duration-300 group-hover:bg-canvas/40"
                />

                {/* Play button */}
                <span className="absolute top-1/2 left-1/2 flex h-[92px] w-[92px] -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border border-white/20 bg-white/20 text-white backdrop-blur-md transition-all duration-300 group-hover:scale-110 group-hover:border-brand group-hover:bg-brand md:h-[104px] md:w-[104px]">
                  <Play className="ml-1 h-9 w-9 fill-current" />
                </span>
              </button>
            </Reveal>
          </div>
        </div>
      </section>

      {/* Accessible Video Modal */}
      <AnimatePresence>
        {videoOpen ? (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={() => setVideoOpen(false)}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 p-4 backdrop-blur-md"
            role="dialog"
            aria-modal="true"
            aria-label="FinanceFlow walkthrough video"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.94 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.96 }}
              transition={{ duration: 0.25 }}
              onClick={(e) => e.stopPropagation()}
              className="relative w-full max-w-5xl"
            >
              <button
                type="button"
                onClick={() => setVideoOpen(false)}
                aria-label="Close video modal"
                className="absolute -top-12 right-0 flex h-10 w-10 items-center justify-center rounded-full bg-white/15 text-white transition-colors hover:bg-brand cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>

              <div className="relative aspect-video w-full overflow-hidden rounded-3xl border-2 border-white/20 bg-black shadow-2xl">
                <iframe
                  className="h-full w-full"
                  src={`https://www.youtube.com/embed/${SITE_CONFIG.youtubeDemoId}?rel=0&autoplay=1`}
                  title="FinanceFlow platform overview"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                  referrerPolicy="strict-origin-when-cross-origin"
                  allowFullScreen
                />
              </div>
            </motion.div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </>
  );
}
