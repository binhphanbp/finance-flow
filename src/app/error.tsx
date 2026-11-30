'use client';

import { useEffect } from 'react';
import { AlertTriangle, RefreshCcw } from 'lucide-react';
import { Button, LinkButton } from '@/components/ui/button';

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error('Application boundary caught error:', error);
  }, [error]);

  return (
    <section className="flex min-h-[75vh] items-center justify-center pt-28 pb-20">
      <div className="ff-container">
        <div className="ff-card mx-auto max-w-xl p-9 text-center md:p-12">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-rose-500/15 text-rose-400">
            <AlertTriangle className="h-8 w-8" />
          </div>
          <h1 className="ff-h2 mt-6 text-white">Something went wrong</h1>
          <p className="mt-3 text-[16px] leading-relaxed text-ink-muted">
            An unexpected error interrupted rendering this view. You can retry
            safely without losing your portfolio data.
          </p>
          <div className="mt-8 flex flex-col justify-center gap-4 sm:flex-row">
            <Button onClick={reset}>
              <RefreshCcw className="h-4 w-4" />
              Try Again
            </Button>
            <LinkButton href="/" variant="transparent">
              Go Home
            </LinkButton>
          </div>
        </div>
      </div>
    </section>
  );
}
