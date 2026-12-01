'use client';

import { useEffect, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { CheckCircle2, Loader2, Send } from 'lucide-react';
import { contactSchema, type ContactInput } from '@/lib/schemas';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

function getPlanSubject(plan: string, billing: string): string {
  const isAnnual = billing === 'annual';
  if (plan === 'starter') return 'Question about the Starter Plan ($0/mo)';
  if (plan === 'pro') {
    return isAnnual
      ? 'Inquiry about the Pro Plan ($23/mo, billed annually)'
      : 'Inquiry about the Pro Plan ($29/mo)';
  }
  if (plan === 'institutional') {
    return isAnnual
      ? 'Inquiry about the Institutional Plan ($79/mo, billed annually)'
      : 'Inquiry about the Institutional Plan ($99/mo)';
  }
  return '';
}

export function ContactForm() {
  const searchParams = useSearchParams();
  const planParam = searchParams.get('plan')?.toLowerCase() ?? '';
  const billingParam = searchParams.get('billing')?.toLowerCase() ?? 'monthly';
  const prefillSubject = getPlanSubject(planParam, billingParam);

  const [submitted, setSubmitted] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    reset,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<ContactInput>({
    resolver: zodResolver(contactSchema),
    defaultValues: {
      fullname: '',
      email: '',
      company: '',
      subject: prefillSubject,
      message: '',
    },
  });

  useEffect(() => {
    if (prefillSubject) {
      setValue('subject', prefillSubject);
    }
  }, [prefillSubject, setValue]);

  const onSubmit = async (data: ContactInput) => {
    setServerError(null);
    try {
      const response = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });
      const json = (await response.json()) as { error?: string };
      if (!response.ok) {
        setServerError(json.error ?? 'Could not submit form. Please try again.');
        return;
      }
      setSubmitted(true);
      reset();
    } catch {
      setServerError('Network error. Please try again shortly.');
    }
  };

  if (submitted) {
    return (
      <div className="ff-card flex flex-col items-start gap-5 p-9 md:p-12">
        <div className="flex h-14 w-14 items-center justify-center rounded-full bg-emerald-500/20 text-emerald-400">
          <CheckCircle2 className="h-8 w-8" />
        </div>
        <h2 className="ff-h2 text-white">Message Sent!</h2>
        <p className="max-w-lg text-[16px] leading-[1.7] text-ink-muted md:text-[18px]">
          Thank you for contacting FinanceFlow. Our specialist team has received
          your inquiry and will get back to you within 24 hours.
        </p>
        <Button
          type="button"
          variant="transparent"
          size="sm"
          onClick={() => setSubmitted(false)}
          className="mt-2"
        >
          Send Another Message
        </Button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-7">
      <div className="grid grid-cols-1 gap-7 sm:grid-cols-2">
        {/* Full Name */}
        <div>
          <label
            htmlFor="fullname"
            className="mb-3 block text-[14px] font-bold uppercase tracking-[0.08em] text-white"
          >
            Name*
          </label>
          <input
            id="fullname"
            type="text"
            autoComplete="name"
            placeholder="Full Name"
            aria-invalid={Boolean(errors.fullname)}
            {...register('fullname')}
            className={cn(
              'h-[64px] w-full rounded-full border bg-surface px-6 text-[16px] text-white placeholder:text-white/50 outline-none transition-colors',
              errors.fullname
                ? 'border-danger'
                : 'border-white/10 hover:border-white/40 focus:border-brand'
            )}
          />
          {errors.fullname ? (
            <p role="alert" className="mt-2 pl-4 text-sm text-danger">
              {errors.fullname.message}
            </p>
          ) : null}
        </div>

        {/* Email */}
        <div>
          <label
            htmlFor="email"
            className="mb-3 block text-[14px] font-bold uppercase tracking-[0.08em] text-white"
          >
            Email*
          </label>
          <input
            id="email"
            type="email"
            autoComplete="email"
            placeholder="name@company.com"
            aria-invalid={Boolean(errors.email)}
            {...register('email')}
            className={cn(
              'h-[64px] w-full rounded-full border bg-surface px-6 text-[16px] text-white placeholder:text-white/50 outline-none transition-colors',
              errors.email
                ? 'border-danger'
                : 'border-white/10 hover:border-white/40 focus:border-brand'
            )}
          />
          {errors.email ? (
            <p role="alert" className="mt-2 pl-4 text-sm text-danger">
              {errors.email.message}
            </p>
          ) : null}
        </div>
      </div>

      <div className="grid grid-cols-1 gap-7 sm:grid-cols-2">
        {/* Company (Optional) */}
        <div>
          <label
            htmlFor="company"
            className="mb-3 block text-[14px] font-bold uppercase tracking-[0.08em] text-white"
          >
            Company <span className="font-normal text-ink-subtle">(Optional)</span>
          </label>
          <input
            id="company"
            type="text"
            autoComplete="organization"
            placeholder="Company Name"
            {...register('company')}
            className="h-[64px] w-full rounded-full border border-white/10 bg-surface px-6 text-[16px] text-white placeholder:text-white/50 outline-none transition-colors hover:border-white/40 focus:border-brand"
          />
        </div>

        {/* Subject */}
        <div>
          <label
            htmlFor="subject"
            className="mb-3 block text-[14px] font-bold uppercase tracking-[0.08em] text-white"
          >
            Subject*
          </label>
          <input
            id="subject"
            type="text"
            placeholder="How can we help?"
            aria-invalid={Boolean(errors.subject)}
            {...register('subject')}
            className={cn(
              'h-[64px] w-full rounded-full border bg-surface px-6 text-[16px] text-white placeholder:text-white/50 outline-none transition-colors',
              errors.subject
                ? 'border-danger'
                : 'border-white/10 hover:border-white/40 focus:border-brand'
            )}
          />
          {errors.subject ? (
            <p role="alert" className="mt-2 pl-4 text-sm text-danger">
              {errors.subject.message}
            </p>
          ) : null}
        </div>
      </div>

      {/* Message */}
      <div>
        <label
          htmlFor="message"
          className="mb-3 block text-[14px] font-bold uppercase tracking-[0.08em] text-white"
        >
          Message*
        </label>
        <textarea
          id="message"
          rows={5}
          placeholder="Tell us more about your goals or question..."
          aria-invalid={Boolean(errors.message)}
          {...register('message')}
          className={cn(
            'w-full resize-none rounded-[20px] border bg-surface px-6 py-5 text-[16px] leading-relaxed text-white placeholder:text-white/50 outline-none transition-colors',
            errors.message
              ? 'border-danger'
              : 'border-white/10 hover:border-white/40 focus:border-brand'
          )}
        />
        {errors.message ? (
          <p role="alert" className="mt-2 pl-4 text-sm text-danger">
            {errors.message.message}
          </p>
        ) : null}
      </div>

      {serverError ? (
        <p role="alert" className="text-sm font-medium text-danger">
          {serverError}
        </p>
      ) : null}

      <Button type="submit" disabled={isSubmitting} className="w-full sm:w-auto">
        {isSubmitting ? (
          <>
            <Loader2 className="h-5 w-5 animate-spin" />
            Sending...
          </>
        ) : (
          <>
            <Send className="h-4 w-4" />
            Send Message
          </>
        )}
      </Button>
    </form>
  );
}
