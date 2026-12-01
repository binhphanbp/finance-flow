import type { Metadata } from 'next';
import Link from 'next/link';
import {
  CheckCircle2,
  Database,
  KeyRound,
  Lock,
  ShieldCheck,
} from 'lucide-react';
import { LinkButton } from '@/components/ui/button';
import { Reveal, StaggerContainer, StaggerItem } from '@/components/ui/motion';

export const metadata: Metadata = {
  title: 'Security & Architecture',
  description:
    'Learn how FinanceFlow secures accounts with MPC custody architecture, SOC 2 Type II controls, quarterly Proof-of-Reserves, and resilient market data pipelines.',
};

const SECURITY_PILLARS = [
  {
    icon: KeyRound,
    title: 'MPC Threshold Custody',
    description:
      'Private signing shares are distributed across geographically isolated hardware enclaves so no single node or operator ever holds a complete key.',
  },
  {
    icon: ShieldCheck,
    title: 'SOC 2 Type II & Audits',
    description:
      'Operational controls, key ceremony logs, and infrastructure access policies undergo continuous automated compliance monitoring and annual independent audits.',
  },
  {
    icon: Lock,
    title: 'Hardened Web & API Defense',
    description:
      'Strict transport encryption, Zod schema validation on every server boundary, sliding-window rate limiting, and defensive HTTP security headers protect every request.',
  },
  {
    icon: Database,
    title: 'Proof-of-Reserves & Open Data',
    description:
      'Quarterly Merkle-tree reserve attestations pair with transparent 3-tier market provenance (CoinGecko ISR → Binance Klines/WebSocket → deterministic fallback).',
  },
] as const;

const INFRA_CONTROLS = [
  '256-bit TLS 1.3 transport encryption with strict HSTS and X-Content-Type-Options: nosniff',
  'X-Frame-Options: SAMEORIGIN and restrictive Permissions-Policy blocking unsolicited camera, mic, and geolocation access',
  'Shared client/server Zod v4 payload validation across all contact and subscription API routes',
  'Sliding-window IP rate limiting with RFC-compliant Retry-After headers on public POST endpoints',
  'Client-isolated paper-trading state stored strictly in browser localStorage with zero custody of real funds on web sandbox',
  'RFC-4180 CSV formula-injection neutralization on all exported portfolio and transaction ledgers',
] as const;

export default function SecurityPage() {
  return (
    <div className="pt-[110px] pb-24 md:pt-[152px] md:pb-32">
      <section className="relative overflow-x-clip">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 left-1/2 -z-10 h-[420px] w-[720px] -translate-x-1/2 rounded-full bg-brand/18 blur-[130px]"
        />

        <div className="ff-container">
          <Reveal className="mx-auto max-w-[700px] text-center">
            <h1 className="ff-h1 text-white">Security & Trust</h1>
            <p className="mt-5 text-[16px] leading-[1.7] text-ink-muted md:text-[18px]">
              Security at FinanceFlow is engineered into every layer—from MPC
              custody design and API boundary validation to transparent market
              data provenance and client-isolated paper trading.
            </p>
          </Reveal>

          {/* 4 Security Pillars */}
          <StaggerContainer className="mt-14 grid grid-cols-1 gap-6 md:grid-cols-2 lg:gap-7">
            {SECURITY_PILLARS.map((pillar) => {
              const Icon = pillar.icon;
              return (
                <StaggerItem key={pillar.title}>
                  <div className="ff-card ff-card-hover flex h-full flex-col gap-5 p-7 md:p-9">
                    <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-brand text-white">
                      <Icon className="h-6 w-6" />
                    </span>
                    <div>
                      <h2 className="text-[19px] font-bold uppercase tracking-[0.05em] text-white">
                        {pillar.title}
                      </h2>
                      <p className="mt-2.5 text-[15px] leading-[1.7] text-ink-muted sm:text-[16px]">
                        {pillar.description}
                      </p>
                    </div>
                  </div>
                </StaggerItem>
              );
            })}
          </StaggerContainer>

          {/* Active Platform Safeguards */}
          <Reveal className="mt-14">
            <div className="ff-card p-7 md:p-11">
              <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
                <div className="lg:col-span-5">
                  <h2 className="ff-h2 text-white">Verified Platform Controls</h2>
                  <p className="mt-4 text-[15px] leading-[1.7] text-ink-muted sm:text-[16px]">
                    Every control listed here is actively enforced in the
                    production Next.js runtime and verified in automated CI
                    pipelines.
                  </p>
                  <div className="mt-6 flex flex-wrap gap-3">
                    <Link
                      href="/legal/privacy"
                      className="text-xs font-bold uppercase tracking-widest text-blue-300 transition-colors hover:text-white"
                    >
                      Privacy Policy →
                    </Link>
                    <Link
                      href="/legal/terms"
                      className="text-xs font-bold uppercase tracking-widest text-blue-300 transition-colors hover:text-white"
                    >
                      Terms of Service →
                    </Link>
                  </div>
                </div>

                <ul className="space-y-4 lg:col-span-7">
                  {INFRA_CONTROLS.map((control) => (
                    <li
                      key={control}
                      className="flex items-start gap-3 text-[15px] leading-relaxed text-white/90"
                    >
                      <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-400" />
                      <span>{control}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </Reveal>

          {/* Responsible Disclosure */}
          <Reveal className="mt-12">
            <div className="ff-card flex flex-col items-start justify-between gap-6 border-brand/40 p-7 md:flex-row md:items-center md:p-10">
              <div className="max-w-xl">
                <h2 className="text-2xl font-bold text-white">
                  Responsible Vulnerability Disclosure
                </h2>
                <p className="mt-2.5 text-[15px] leading-relaxed text-ink-muted">
                  Discovered a potential security issue? Report findings directly
                  to{' '}
                  <a
                    href="mailto:security@financeflow.io"
                    className="font-semibold text-blue-300 underline underline-offset-4 hover:text-white"
                  >
                    security@financeflow.io
                  </a>
                  . Our engineering security team acknowledges valid reports
                  within 24 hours.
                </p>
              </div>
              <LinkButton href="/contact" className="w-full shrink-0 md:w-auto">
                Contact Security Team
              </LinkButton>
            </div>
          </Reveal>
        </div>
      </section>
    </div>
  );
}
