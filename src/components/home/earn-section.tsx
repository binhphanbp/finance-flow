import Image from 'next/image';
import { EARN_SECTIONS } from '@/data/content';
import { Reveal } from '@/components/ui/motion';

export function EarnSection() {
  return (
    <section className="relative overflow-hidden py-12 pb-28 md:pb-44">
      {/* Ambient radial blur */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-1/2 left-1/2 -z-10 w-[1150px] -translate-x-1/2 -translate-y-1/2 opacity-80"
      >
        <Image
          src="/img/blur-scearn.png"
          alt=""
          width={1254}
          height={900}
          className="h-auto w-full object-contain"
        />
      </div>

      <div className="ff-container space-y-24 md:space-y-32">
        {EARN_SECTIONS.map((row) => {
          const isImageLeft = row.imageSide === 'left';

          return (
            <div
              key={row.id}
              className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12 lg:gap-7"
            >
              {/* Artwork */}
              <Reveal
                x={isImageLeft ? -24 : 24}
                y={0}
                className={
                  isImageLeft
                    ? 'lg:col-span-6'
                    : 'order-2 lg:order-2 lg:col-span-7'
                }
              >
                <div
                  className={
                    isImageLeft
                      ? 'mx-auto max-w-[460px] lg:max-w-none'
                      : 'mx-auto max-w-[580px] lg:mr-[-220px] lg:max-w-[820px]'
                  }
                >
                  <Image
                    src={row.image}
                    alt={row.imageAlt}
                    width={isImageLeft ? 580 : 971}
                    height={isImageLeft ? 580 : 620}
                    sizes="(max-width: 1024px) 90vw, 55vw"
                    className="h-auto w-full object-contain drop-shadow-[0_24px_60px_rgba(1,7,37,0.65)]"
                  />
                </div>
              </Reveal>

              {/* Copy & Feature Highlights */}
              <Reveal
                x={isImageLeft ? 24 : -24}
                y={0}
                delay={0.1}
                className={
                  isImageLeft
                    ? 'lg:col-span-5 lg:col-start-8'
                    : 'order-1 lg:order-1 lg:col-span-5'
                }
              >
                <h2 className="ff-h2 text-white">{row.heading}</h2>
                <p className="mt-4 text-[16px] leading-[1.7] text-ink-muted md:text-[18px]">
                  {row.description}
                </p>

                <ul className="mt-9 space-y-4">
                  {row.highlights.map((item) => (
                    <li
                      key={item.label}
                      className="flex items-center gap-4 text-[16px] font-medium text-white md:text-[18px]"
                    >
                      <span className="flex h-[46px] w-[46px] shrink-0 items-center justify-center rounded-[13px] bg-brand shadow-[0_8px_24px_-6px_rgba(3,40,238,0.8)]">
                        <Image
                          src={item.icon}
                          alt=""
                          width={46}
                          height={46}
                          className="h-[46px] w-[46px]"
                        />
                      </span>
                      <span>{item.label}</span>
                    </li>
                  ))}
                </ul>
              </Reveal>
            </div>
          );
        })}
      </div>
    </section>
  );
}
