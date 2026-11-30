'use client';

import Image from 'next/image';
import { Button } from '@/components/ui/button';
import { AppleIcon, PlayStoreIcon } from '@/components/ui/icons';
import { Reveal } from '@/components/ui/motion';
import { useDownloadModal } from '@/components/layout/download-modal';

export function DownloadSection() {
  const { openDownloadModal } = useDownloadModal();

  return (
    <section id="download" className="py-24 md:py-32">
      <div className="ff-container">
        <Reveal>
          <div className="flex flex-col items-start justify-between gap-4 md:flex-row md:items-end">
            <h2 className="ff-h2 text-white">Download our app</h2>
            <p className="max-w-[460px] text-[16px] leading-relaxed text-ink-muted md:text-[18px]">
              Download our app today and take the first step towards smarter
              investing on iOS and Android.
            </p>
          </div>
        </Reveal>

        <div className="mt-12 grid grid-cols-1 gap-8 md:grid-cols-2 lg:gap-14">
          {/* iOS Card */}
          <Reveal>
            <div className="group ff-card ff-card-hover flex h-full flex-col justify-between overflow-hidden px-8 pt-10 pb-0 md:px-12 md:pt-12">
              <div>
                <h3 className="ff-h2 text-white">Download for iOS</h3>
                <p className="mt-4 text-[16px] leading-[1.7] text-ink-muted md:text-[18px]">
                  Experience seamless transactions, insightful analytics, and
                  biometric security tailored for iPhone and iPad.
                </p>
                <div className="mt-8">
                  <Button
                    onClick={() => openDownloadModal('ios')}
                    className="w-full sm:w-auto"
                  >
                    <AppleIcon className="h-5 w-5" />
                    App Store
                  </Button>
                </div>
              </div>

              <div className="mt-10 flex justify-center">
                <Image
                  src="/img/iphone-scdownload-1.png"
                  alt="FinanceFlow iOS app mockup"
                  width={380}
                  height={420}
                  sizes="(max-width: 768px) 300px, 380px"
                  className="h-auto w-[270px] transition-transform duration-500 ease-out group-hover:-translate-y-2 md:w-[340px]"
                />
              </div>
            </div>
          </Reveal>

          {/* Android Card */}
          <Reveal delay={0.1}>
            <div className="group ff-card ff-card-hover flex h-full flex-col justify-between overflow-hidden px-8 pt-10 pb-0 md:px-12 md:pt-12">
              <div>
                <h3 className="ff-h2 text-white">Download for Android</h3>
                <p className="mt-4 text-[16px] leading-[1.7] text-ink-muted md:text-[18px]">
                  Track 350+ live markets, configure custom price alerts, and
                  swap tokens instantaneously on Android.
                </p>
                <div className="mt-8">
                  <Button
                    onClick={() => openDownloadModal('android')}
                    className="w-full sm:w-auto"
                  >
                    <PlayStoreIcon className="h-5 w-5" />
                    Play Store
                  </Button>
                </div>
              </div>

              <div className="mt-10 flex justify-center">
                <Image
                  src="/img/iphone-scdownload-2.png"
                  alt="FinanceFlow Android app mockup"
                  width={380}
                  height={420}
                  sizes="(max-width: 768px) 300px, 380px"
                  className="h-auto w-[270px] transition-transform duration-500 ease-out group-hover:-translate-y-2 md:w-[340px]"
                />
              </div>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
