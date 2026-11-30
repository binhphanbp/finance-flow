'use client';

import { useState } from 'react';
import Image from 'next/image';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { CheckCircle2, Loader2 } from 'lucide-react';
import { newsletterSchema, type NewsletterInput } from '@/lib/schemas';
import { Reveal } from '@/components/ui/motion';
import { cn } from '@/lib/utils';

export function NewsletterSection() {
  const [submittedEmail, setSubmittedEmail] = useState<string | null>(null);
  const [serverError, setServerError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<NewsletterInput>({
    resolver: zodResolver(newsletterSchema),
    defaultValues: { email: '' },
  });

  const onSubmit = async (data: NewsletterInput) => {
    setServerError(null);
    try {
      const response = await fetch('/api/newsletter', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });
      const json = (await response.json()) as { error?: string };
      if (!response.ok) {
        setServerError(json.error ?? 'Something went wrong. Please try again.');
        return;
      }
      setSubmittedEmail(data.email);
      reset();
    } catch {
      setServerError('Network error. Please try again shortly.');
    }
  };

  return (
    <section className="relative overflow-hidden bg-brand py-16 md:py-20">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-20 right-0 h-72 w-72 rounded-full bg-white/10 blur-3xl"
      />

      <div className="ff-container relative z-10">
        <Reveal>
          <div className="flex flex-col items-center justify-between gap-8 lg:flex-row">
            <div className="flex flex-col items-center gap-5 text-center sm:flex-row sm:text-left">
              <div className="flex h-[68px] w-[68px] shrink-0 items-center justify-center rounded-2xl bg-white/15 p-3 shadow-inner">
                <Image
                  src="/img/icon-email.svg"
                  alt=""
                  width={44}
                  height={44}
                  className="h-11 w-11"
                />
              </div>
              <h2 className="ff-h2 max-w-[540px] text-white">
                Subscribe to our crypto news weekly newsletter!
              </h2>
            </div>

            <div className="w-full max-w-[490px]">
              {submittedEmail ? (
                <div className="flex items-center gap-3 rounded-full bg-white px-6 py-5 text-canvas shadow-lg">
                  <CheckCircle2 className="h-6 w-6 shrink-0 text-emerald-600" />
                  <p className="text-sm font-semibold md:text-base">
                    You’re subscribed! Weekly insights will arrive at{' '}
                    <span className="text-brand">{submittedEmail}</span>.
                  </p>
                </div>
              ) : (
                <form
                  onSubmit={handleSubmit(onSubmit)}
                  noValidate
                  className="relative"
                >
                  <div className="flex flex-col gap-3 sm:relative sm:block">
                    <input
                      type="email"
                      autoComplete="email"
                      placeholder="Enter email address"
                      aria-label="Email address"
                      aria-invalid={Boolean(errors.email)}
                      {...register('email')}
                      className={cn(
                        'h-[72px] w-full rounded-full border-2 bg-white px-6 text-[16px] text-canvas placeholder:text-canvas/60 outline-none transition-colors sm:h-[78px] sm:pr-[174px]',
                        errors.email
                          ? 'border-red-500'
                          : 'border-transparent focus:border-canvas'
                      )}
                    />
                    <button
                      type="submit"
                      disabled={isSubmitting}
                      className="flex h-[58px] w-full items-center justify-center gap-2 rounded-full bg-brand-hover px-7 text-[15px] font-bold uppercase tracking-[0.1em] text-white transition-all hover:bg-canvas disabled:opacity-70 sm:absolute sm:top-1/2 sm:right-2 sm:h-[62px] sm:w-auto sm:-translate-y-1/2 sm:bg-brand sm:hover:bg-brand-hover cursor-pointer"
                    >
                      {isSubmitting ? (
                        <Loader2 className="h-5 w-5 animate-spin" />
                      ) : (
                        'Subscribe'
                      )}
                    </button>
                  </div>

                  {errors.email || serverError ? (
                    <p
                      role="alert"
                      className="mt-2.5 pl-4 text-sm font-medium text-white bg-red-600/90 inline-block rounded-full px-3.5 py-1"
                    >
                      {errors.email?.message ?? serverError}
                    </p>
                  ) : null}
                </form>
              )}
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
