'use client';

import Image from 'next/image';
import { Button } from '@/components/ui/button';
import { Reveal } from '@/components/ui/motion';
import { useDownloadModal } from '@/components/layout/download-modal';

export function ExploreSection() {
  const { openDownloadModal } = useDownloadModal();

  return (
    <section className="relative bg-brand pt-14 pb-0 md:py-24 lg:py-28">
      <div className="ff-container relative">
        <div className="grid grid-cols-1 items-center gap-8 md:grid-cols-12">
          <Reveal className="text-center md:col-span-7 md:text-left lg:col-span-6">
            <h2 className="ff-h2 text-white">
              Explore endless possibilities with FinanceFlow
            </h2>
            <p className="mt-4 text-[16px] leading-[1.7] text-white/90 md:text-[18px]">
              Download our app today and take the first step towards smarter
              investing—unlocking the full potential of your digital assets.
            </p>
            <div className="mt-8">
              <Button
                variant="white"
                onClick={() => openDownloadModal('ios')}
                className="w-full sm:w-auto"
              >
                Download App
              </Button>
            </div>
          </Reveal>

          {/* Overlapping cropped double iPhone */}
          <div className="relative flex justify-center md:static md:col-span-5 lg:col-span-6">
            <Image
              src="/img/double-iphone-cut.png"
              alt="FinanceFlow dual mobile app showcase"
              width={560}
              height={540}
              sizes="(max-width: 768px) 300px, 520px"
              className="mt-4 h-auto w-[285px] md:pointer-events-none md:absolute md:right-7 md:bottom-[-96px] md:mt-0 md:w-[44%] lg:bottom-[-112px] lg:w-[48%] xl:w-[540px]"
            />
          </div>
        </div>
      </div>
    </section>
  );
}
