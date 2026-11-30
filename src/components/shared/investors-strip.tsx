import Image from 'next/image';
import { INVESTOR_LOGOS } from '@/data/site';
import { Reveal } from '@/components/ui/motion';
import { cn } from '@/lib/utils';

interface InvestorsStripProps {
  title?: string;
  description?: string;
  className?: string;
}

export function InvestorsStrip({
  title,
  description = 'Finance Flow has been featured on',
  className,
}: InvestorsStripProps) {
  return (
    <section className={cn('py-10 md:py-14', className)}>
      <div className="ff-container">
        <Reveal>
          <div className="mx-auto max-w-xl text-center">
            {title ? <h2 className="ff-h2 text-white">{title}</h2> : null}
            <p
              className={cn(
                'text-[16px] md:text-[18px] text-ink-muted',
                title && 'mt-3'
              )}
            >
              {description}
            </p>
          </div>

          <div className="mt-9 flex flex-wrap items-center justify-center gap-x-10 gap-y-6 md:justify-between lg:gap-x-12">
            {INVESTOR_LOGOS.map((logo) => (
              <div
                key={logo.src}
                className="opacity-75 transition-opacity duration-300 hover:opacity-100"
              >
                <Image
                  src={logo.src}
                  alt={logo.alt}
                  width={logo.width}
                  height={logo.height}
                  className="h-7 w-auto object-contain md:h-8"
                />
              </div>
            ))}
          </div>
        </Reveal>
      </div>
    </section>
  );
}
