import type { Metadata } from 'next';
import Link from 'next/link';

export const metadata: Metadata = {
  title: 'Privacy Policy',
  description:
    'FinanceFlow Privacy Policy detailing client-only localStorage portfolio storage, public market APIs, and contact form data handling.',
};

const SECTIONS = [
  {
    heading: '1. Overview & Privacy-First Design',
    paragraphs: [
      'FinanceFlow is architected to minimize data collection. You can browse live cryptocurrency markets, inspect historical price charts, configure price alerts, and simulate trades inside the $10,000 paper-trading sandbox without creating an account or submitting personal information.',
    ],
  },
  {
    heading: '2. Local Browser Storage',
    paragraphs: [
      'Your simulated portfolio positions, paper USD balance, transaction history, watchlist favorites, price alerts, and display currency preference (USD or VND) are stored exclusively in your browser’s localStorage (keys ff_portfolio_v1 and ff_prefs_v1).',
      'This data never leaves your device unless you manually export a CSV ledger to your computer. Clearing site data or clicking “Reset $10K” immediately resets stored workspace records.',
    ],
  },
  {
    heading: '3. Information You Voluntarily Submit',
    paragraphs: [
      'When you submit the Contact form or subscribe to the weekly newsletter, we validate and process only the fields you explicitly enter (name, email address, optional company name, subject, and message). We enforce IP-based sliding-window rate limiting solely to prevent automated abuse and do not sell or rent contact records to third parties.',
    ],
  },
  {
    heading: '4. Third-Party Market Data Providers',
    paragraphs: [
      'To display live cryptocurrency prices, historical charts, and USD/VND exchange rates, FinanceFlow communicates with public market endpoints including CoinGecko, Binance (REST & public WebSocket market streams), and Open Exchange Rates. These market feeds do not receive your portfolio holdings or personal identity.',
    ],
  },
  {
    heading: '5. Security & Contact',
    paragraphs: [
      'All connections are encrypted in transit via TLS, hardened with defensive browser security headers, and validated on server boundaries. For privacy inquiries or deletion requests, reach out to hello@financeflow.io or via our Contact page.',
    ],
  },
] as const;

export default function PrivacyPolicyPage() {
  return (
    <div className="pt-[110px] pb-24 md:pt-[152px] md:pb-32">
      <div className="ff-container">
        <article className="mx-auto max-w-[820px]">
          <p className="text-xs font-bold uppercase tracking-[0.12em] text-blue-300">
            Legal • Last updated May 2026
          </p>
          <h1 className="ff-h1 mt-3 text-white">Privacy Policy</h1>
          <p className="mt-5 text-[16px] leading-[1.75] text-ink-muted md:text-[18px]">
            How FinanceFlow handles browser storage, public market streams, and
            voluntary form submissions.
          </p>

          <div className="mt-12 space-y-10 border-t border-white/12 pt-10">
            {SECTIONS.map((sec) => (
              <section key={sec.heading} className="space-y-3.5">
                <h2 className="text-xl font-bold text-white md:text-2xl">
                  {sec.heading}
                </h2>
                {sec.paragraphs.map((p) => (
                  <p
                    key={p}
                    className="text-[15px] leading-[1.8] text-ink-muted sm:text-[16px]"
                  >
                    {p}
                  </p>
                ))}
              </section>
            ))}
          </div>

          <div className="mt-12 flex flex-wrap items-center gap-6 border-t border-white/12 pt-8 text-xs font-bold uppercase tracking-widest">
            <Link
              href="/legal/terms"
              className="text-blue-300 transition-colors hover:text-white"
            >
              Terms of Service →
            </Link>
            <Link
              href="/security"
              className="text-blue-300 transition-colors hover:text-white"
            >
              Security & Architecture →
            </Link>
            <Link
              href="/contact"
              className="text-ink-muted transition-colors hover:text-white"
            >
              Contact Support
            </Link>
          </div>
        </article>
      </div>
    </div>
  );
}
