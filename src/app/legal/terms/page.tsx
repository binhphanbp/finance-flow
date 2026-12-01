import type { Metadata } from 'next';
import Link from 'next/link';

export const metadata: Metadata = {
  title: 'Terms of Service',
  description:
    'FinanceFlow Terms of Service, simulated paper-trading sandbox disclosures, market data accuracy notice, and acceptable use terms.',
};

const SECTIONS = [
  {
    heading: '1. Paper-Trading Sandbox & Simulation Notice',
    paragraphs: [
      'The interactive portfolio workspace, Quick Order ticket, and asset trade simulator on FinanceFlow operate exclusively with simulated paper USD balances ($10,000 starter allocation). Simulated orders do not execute on live exchanges, do not transfer real cryptocurrency, and do not incur real monetary profit or loss.',
    ],
  },
  {
    heading: '2. Not Financial or Investment Advice',
    paragraphs: [
      'All market data, staking yield projections, historical price curves, and editorial research articles published on FinanceFlow are provided strictly for informational and analytical purposes. Nothing on this platform constitutes investment, legal, tax, or financial advice. Digital assets carry substantial market volatility and risk of principal loss.',
    ],
  },
  {
    heading: '3. Market Data Accuracy & Availability',
    paragraphs: [
      'Live prices and charts are sourced from third-party public APIs (CoinGecko, Binance, and Open Exchange Rates) with automated failover to modelled curves when external rate limits apply. While FinanceFlow strives for sub-second precision, we make no warranty regarding uninterrupted availability or exact parity with individual exchange order books.',
    ],
  },
  {
    heading: '4. Acceptable Use & Rate Limits',
    paragraphs: [
      'You agree not to disrupt platform infrastructure, scrape internal API endpoints beyond published rate limits, or submit fraudulent payloads through public forms. FinanceFlow reserves the right to throttle abusive traffic to preserve service quality for all users.',
    ],
  },
  {
    heading: '5. Updates & Inquiries',
    paragraphs: [
      'We may revise these Terms periodically as platform features evolve. Continued use of FinanceFlow following published updates constitutes acceptance of the revised Terms. Questions may be directed to hello@financeflow.io.',
    ],
  },
] as const;

export default function TermsOfServicePage() {
  return (
    <div className="pt-[110px] pb-24 md:pt-[152px] md:pb-32">
      <div className="ff-container">
        <article className="mx-auto max-w-[820px]">
          <p className="text-xs font-bold uppercase tracking-[0.12em] text-blue-300">
            Legal • Last updated May 2026
          </p>
          <h1 className="ff-h1 mt-3 text-white">Terms of Service</h1>
          <p className="mt-5 text-[16px] leading-[1.75] text-ink-muted md:text-[18px]">
            Terms governing access to FinanceFlow’s live crypto analytics,
            staking calculators, and simulated paper-trading workspace.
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
              href="/legal/privacy"
              className="text-blue-300 transition-colors hover:text-white"
            >
              Privacy Policy →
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
