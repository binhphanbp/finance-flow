import { Suspense } from 'react';
import type { Metadata } from 'next';
import Image from 'next/image';
import { CONTACT_EMAILS } from '@/data/site';
import { FAQ_ITEMS } from '@/data/content';
import { ContactForm } from '@/components/contact/contact-form';
import { FaqAccordion } from '@/components/contact/faq-accordion';
import { Reveal } from '@/components/ui/motion';

export const metadata: Metadata = {
  title: 'Contact Us',
  description:
    'Get in touch with the FinanceFlow team for support, enterprise inquiries, partnerships, or read answers to frequently asked questions.',
};

export default function ContactPage() {
  const faqJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: FAQ_ITEMS.map((item) => ({
      '@type': 'Question',
      name: item.question,
      acceptedAnswer: {
        '@type': 'Answer',
        text: item.answer,
      },
    })),
  };

  return (
    <div className="pt-[110px] md:pt-[156px]">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(faqJsonLd).replace(/</g, '\\u003c'),
        }}
      />
      {/* Form + Direct Channels */}
      <section className="relative overflow-x-clip pb-16 md:pb-20">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-20 left-1/2 -z-10 h-[420px] w-[720px] -translate-x-1/2 rounded-full bg-brand/20 blur-[130px]"
        />

        <div className="ff-container">
          <Reveal>
            <h1 className="ff-h1 text-white">Get in touch</h1>
          </Reveal>

          <div className="mt-12 grid grid-cols-1 gap-14 lg:grid-cols-12 lg:gap-10">
            {/* Left Contact Form */}
            <Reveal className="lg:col-span-8 lg:pr-6">
              <Suspense
                fallback={
                  <div className="ff-card h-[460px] animate-pulse bg-surface/70" />
                }
              >
                <ContactForm />
              </Suspense>
            </Reveal>

            {/* Right Direct Reach */}
            <Reveal delay={0.1} className="lg:col-span-4">
              <h2 className="ff-h2 text-white">Want to reach us directly?</h2>
              <p className="mt-4 text-[16px] leading-[1.7] text-ink-muted md:text-[18px]">
                Got questions about plans, institutional custody, or press
                inquiries? Reach out directly to our dedicated teams.
              </p>

              <div className="mt-9 space-y-5">
                {CONTACT_EMAILS.map((item) => (
                  <a
                    key={item.label}
                    href={item.href}
                    className="group flex items-center gap-4 rounded-2xl border border-white/8 bg-surface/60 p-4 transition-all hover:border-brand hover:bg-surface"
                  >
                    <Image
                      src="/img/icon-email-contact.svg"
                      alt=""
                      width={40}
                      height={40}
                      className="h-10 w-10 shrink-0"
                    />
                    <div className="min-w-0">
                      <p className="truncate text-[16px] font-bold text-white transition-colors group-hover:text-blue-300">
                        {item.label}
                      </p>
                      <p className="text-xs uppercase tracking-wider text-ink-subtle">
                        {item.role}
                      </p>
                    </div>
                  </a>
                ))}
              </div>

              <div className="mt-6 rounded-2xl border border-white/8 bg-surface/40 px-5 py-4">
                <p className="text-xs font-bold uppercase tracking-[0.1em] text-ink-subtle">
                  Regional Hubs & SLA
                </p>
                <p className="mt-1.5 text-sm leading-relaxed text-ink-muted">
                  Singapore & Ho Chi Minh City • Average response under 2 hours for Pro & Institutional clients.
                </p>
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      {/* FAQs */}
      <section className="py-20 md:py-28">
        <div className="ff-container">
          <Reveal>
            <h2 className="ff-h1 text-center text-white">FAQs</h2>
          </Reveal>
          <FaqAccordion />
        </div>
      </section>
    </div>
  );
}
