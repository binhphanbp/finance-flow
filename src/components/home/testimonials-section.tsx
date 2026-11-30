'use client';

import { useCallback, useEffect, useState } from 'react';
import Image from 'next/image';
import useEmblaCarousel from 'embla-carousel-react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { TESTIMONIALS } from '@/data/content';
import { Button } from '@/components/ui/button';
import { Reveal } from '@/components/ui/motion';
import { useDownloadModal } from '@/components/layout/download-modal';
import { cn } from '@/lib/utils';

export function TestimonialsSection() {
  const { openDownloadModal } = useDownloadModal();
  const [emblaRef, emblaApi] = useEmblaCarousel({
    loop: true,
    align: 'center',
    slidesToScroll: 1,
  });

  const [selectedIndex, setSelectedIndex] = useState(0);
  const [scrollSnaps, setScrollSnaps] = useState<number[]>([]);

  const scrollPrev = useCallback(() => emblaApi?.scrollPrev(), [emblaApi]);
  const scrollNext = useCallback(() => emblaApi?.scrollNext(), [emblaApi]);
  const scrollTo = useCallback(
    (index: number) => emblaApi?.scrollTo(index),
    [emblaApi]
  );

  useEffect(() => {
    if (!emblaApi) return;

    const onSelect = () => {
      setSelectedIndex(emblaApi.selectedScrollSnap());
    };

    const onInit = () => {
      setScrollSnaps(emblaApi.scrollSnapList());
      onSelect();
    };

    onInit();
    emblaApi.on('select', onSelect);
    emblaApi.on('reInit', onInit);

    return () => {
      emblaApi.off('select', onSelect);
      emblaApi.off('reInit', onInit);
    };
  }, [emblaApi]);

  return (
    <section className="relative overflow-hidden pt-28 pb-20 md:pt-48 md:pb-24">
      {/* Ambient radial glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-32 left-1/2 -z-10 w-[960px] -translate-x-1/2 opacity-65"
      >
        <Image
          src="/img/blur-planet.png"
          alt=""
          width={1100}
          height={1100}
          className="h-auto w-full object-contain"
        />
      </div>

      <div className="ff-container">
        <Reveal>
          <div className="flex flex-col items-start justify-between gap-6 sm:flex-row sm:items-center">
            <h2 className="ff-h2 text-white">What our users say?</h2>
            <div className="flex w-full items-center justify-between gap-4 sm:w-auto">
              <div className="hidden items-center gap-2.5 md:flex">
                <button
                  type="button"
                  onClick={scrollPrev}
                  aria-label="Previous testimonial"
                  className="flex h-12 w-12 items-center justify-center rounded-full border border-white/15 bg-surface text-white transition-all hover:border-brand hover:bg-brand cursor-pointer"
                >
                  <ChevronLeft className="h-5 w-5" />
                </button>
                <button
                  type="button"
                  onClick={scrollNext}
                  aria-label="Next testimonial"
                  className="flex h-12 w-12 items-center justify-center rounded-full border border-white/15 bg-surface text-white transition-all hover:border-brand hover:bg-brand cursor-pointer"
                >
                  <ChevronRight className="h-5 w-5" />
                </button>
              </div>
              <Button
                onClick={() => openDownloadModal('ios')}
                className="w-full sm:w-auto"
              >
                Download App
              </Button>
            </div>
          </div>
        </Reveal>
      </div>

      {/* Embla Carousel Viewport */}
      <div className="mt-10 md:mt-12">
        <div
          ref={emblaRef}
          className="cursor-grab overflow-hidden active:cursor-grabbing"
          aria-roledescription="carousel"
          aria-label="User testimonials"
        >
          <div className="flex">
            {TESTIMONIALS.map((item, idx) => {
              const isSelected = idx === selectedIndex;
              return (
                <div
                  key={item.id}
                  className="min-w-0 flex-[0_0_88%] px-3 sm:flex-[0_0_72%] md:flex-[0_0_52%] lg:flex-[0_0_46%] xl:flex-[0_0_42%]"
                >
                  <article
                    className={cn(
                      'flex h-full flex-col justify-between rounded-[40px] border bg-surface px-7 py-10 transition-all duration-500 md:px-12 md:py-14',
                      isSelected
                        ? 'border-white/15 opacity-100 shadow-[0_26px_70px_-24px_rgba(3,40,238,0.5)]'
                        : 'border-white/5 opacity-35 hover:opacity-65'
                    )}
                  >
                    <p className="text-[16px] leading-[1.75] text-white/95 md:text-[18px]">
                      {item.quote}
                    </p>

                    <div className="mt-8 flex items-center gap-4">
                      <div className="relative h-[60px] w-[60px] shrink-0 overflow-hidden rounded-full ring-2 ring-white/15">
                        <Image
                          src={item.avatar}
                          alt={item.author}
                          fill
                          sizes="60px"
                          className="object-cover"
                        />
                      </div>
                      <div>
                        <h3 className="text-[16px] font-bold uppercase tracking-[0.06em] text-white">
                          {item.author}
                        </h3>
                        <p className="mt-1 text-[14px] uppercase tracking-[0.05em] text-ink-muted">
                          {item.role} • {item.date}
                        </p>
                      </div>
                    </div>
                  </article>
                </div>
              );
            })}
          </div>
        </div>

        {/* Pagination dots */}
        <div className="mt-10 flex items-center justify-center gap-2.5">
          {scrollSnaps.map((_, idx) => (
            <button
              key={idx}
              type="button"
              onClick={() => scrollTo(idx)}
              aria-label={`Go to testimonial ${idx + 1}`}
              aria-current={idx === selectedIndex ? 'true' : undefined}
              className={cn(
                'h-2.5 rounded-full transition-all duration-300 cursor-pointer',
                idx === selectedIndex
                  ? 'w-7 bg-white'
                  : 'w-2.5 bg-white/35 hover:bg-white/60'
              )}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
