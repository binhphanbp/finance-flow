import Image from 'next/image';
import { LinkButton } from '@/components/ui/button';

export default function NotFound() {
  return (
    <section className="relative flex min-h-[calc(100vh-80px)] items-center justify-center overflow-hidden pt-28 pb-20">
      {/* Ambient radial planet blur matching original 404 page */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-1/2 left-1/2 -z-10 w-[100vw] min-w-[780px] -translate-x-1/2 -translate-y-1/2 opacity-50"
      >
        <Image
          src="/img/blur-planet.png"
          alt=""
          width={1440}
          height={900}
          className="h-auto w-full object-contain"
        />
      </div>

      <div className="ff-container">
        <div className="mx-auto max-w-[560px] text-center">
          <p className="text-[120px] leading-none font-bold tracking-tight text-brand drop-shadow-[0_12px_45px_rgba(3,40,238,0.55)] md:text-[180px]">
            404
          </p>
          <h1 className="ff-h2 mt-5 text-white">Page Not Found</h1>
          <p className="mt-4 text-[16px] leading-relaxed text-ink-muted md:text-[18px]">
            The page you’re looking for can’t be found. Double-check the URL and
            try again, or head back to explore FinanceFlow.
          </p>
          <div className="mt-10 flex flex-col items-center justify-center gap-4 sm:flex-row sm:gap-6">
            <LinkButton href="/pricing" className="w-full sm:w-auto">
              View Pricing
            </LinkButton>
            <LinkButton
              href="/"
              variant="transparent"
              className="w-full sm:w-auto"
            >
              Go Home
            </LinkButton>
          </div>
        </div>
      </div>
    </section>
  );
}
