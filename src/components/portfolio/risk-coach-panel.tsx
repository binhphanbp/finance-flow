'use client';

import { useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Loader2,
  RefreshCw,
  ShieldCheck,
} from 'lucide-react';
import type { PortfolioSummary } from '@/lib/finance';
import type { RiskAnalyticsReport } from '@/lib/risk-analytics';
import { cn } from '@/lib/utils';

interface RiskCoachPanelProps {
  portfolio: PortfolioSummary;
  analytics: RiskAnalyticsReport;
}

interface CoachAuditView {
  engine: 'quantitative' | 'gemini';
  grade: RiskAnalyticsReport['audit']['grade'];
  score: number;
  headline: string;
  strengths: string[];
  risks: string[];
  actionPlan: string[];
  disclaimer: string;
}

export function RiskCoachPanel({ portfolio, analytics }: RiskCoachPanelProps) {
  const [loading, setLoading] = useState(false);
  const [remoteAudit, setRemoteAudit] = useState<{
    signature: string;
    view: CoachAuditView;
  } | null>(null);
  const [error, setError] = useState<string | null>(null);

  const auditSignature = `${analytics.audit.score}:${analytics.audit.grade}:${analytics.closedTradesCount}:${analytics.stopLossProtectedPercent}:${analytics.hhiIndex}`;

  const activeAudit: CoachAuditView =
    remoteAudit && remoteAudit.signature === auditSignature
      ? remoteAudit.view
      : {
          engine: 'quantitative',
          ...analytics.audit,
          disclaimer:
            'Quantitative risk-discipline audit based on your simulated portfolio — educational only, not financial advice.',
        };

  const handleRunAudit = async () => {
    setLoading(true);
    setError(null);
    try {
      const fomoCount =
        analytics.tagPerformance.find((t) => t.tag === 'FOMO')?.totalTrades ?? 0;

      const res = await fetch('/api/risk-coach', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          totalEquityUsd: Number(portfolio.totalEquityUsd.toFixed(2)),
          unrealizedPnlPercent: Number(
            portfolio.unrealizedPnlPercent.toFixed(2)
          ),
          cashWeightPercent: analytics.cashWeightPercent,
          topAssetSymbol: analytics.topAssetSymbol,
          topAssetWeightPercent: analytics.topAssetWeightPercent,
          stopLossProtectedPercent: analytics.stopLossProtectedPercent,
          winRatePercent: analytics.winRatePercent,
          closedTradesCount: analytics.closedTradesCount,
          fomoTradeCount: fomoCount,
          baseline: analytics.audit,
        }),
      });

      const json = (await res.json()) as Partial<CoachAuditView> & {
        error?: string;
      };
      if (!res.ok) {
        setError(json.error ?? 'Could not run risk audit right now.');
        return;
      }

      if (json.headline && json.strengths && json.risks && json.actionPlan) {
        setRemoteAudit({
          signature: auditSignature,
          view: {
            engine: json.engine === 'gemini' ? 'gemini' : 'quantitative',
            grade: json.grade ?? analytics.audit.grade,
            score: json.score ?? analytics.audit.score,
            headline: json.headline,
            strengths: json.strengths,
            risks: json.risks,
            actionPlan: json.actionPlan,
            disclaimer:
              json.disclaimer ??
              'Educational risk-discipline review only — not financial advice.',
          },
        });
      }
    } catch {
      setError('Network error while running risk audit.');
    } finally {
      setLoading(false);
    }
  };

  const gradeTone =
    activeAudit.score >= 82
      ? 'border-emerald-400/40 bg-emerald-500/15 text-emerald-300'
      : activeAudit.score >= 68
        ? 'border-blue-400/40 bg-brand/25 text-blue-200'
        : 'border-amber-400/40 bg-amber-500/15 text-amber-300';

  return (
    <div className="ff-card p-6 md:p-8">
      <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
        <div className="flex items-center gap-3.5">
          <div
            className={cn(
              'tabular-nums flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border text-lg font-bold',
              gradeTone
            )}
          >
            {activeAudit.grade}
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="text-lg font-bold text-white">Klero Risk Coach</h3>
              <span className="rounded-full border border-white/10 bg-canvas px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-ink-subtle">
                {activeAudit.engine === 'gemini'
                  ? 'AI-Enhanced Audit'
                  : 'Quantitative Engine'}{' '}
                • {activeAudit.score}/100
              </span>
            </div>
            <p className="mt-1 text-sm text-ink-muted">{activeAudit.headline}</p>
          </div>
        </div>

        <button
          type="button"
          onClick={handleRunAudit}
          disabled={loading}
          className="inline-flex h-10 shrink-0 items-center gap-2 whitespace-nowrap rounded-full bg-brand px-5 text-xs font-bold uppercase tracking-wider text-white transition-colors hover:bg-white hover:text-brand disabled:opacity-60 cursor-pointer"
        >
          {loading ? (
            <>
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
              Auditing...
            </>
          ) : (
            <>
              <RefreshCw className="h-3.5 w-3.5" />
              Run Risk Audit
            </>
          )}
        </button>
      </div>

      {error ? (
        <p role="alert" className="mt-4 text-xs font-medium text-rose-300">
          {error}
        </p>
      ) : null}

      <div className="mt-6 grid grid-cols-1 gap-4 lg:grid-cols-3">
        {/* Strengths */}
        <div className="rounded-2xl border border-white/8 bg-canvas/60 p-5">
          <p className="text-xs font-bold uppercase tracking-wider text-emerald-300">
            Discipline Strengths
          </p>
          <ul className="mt-3 space-y-2.5">
            {activeAudit.strengths.map((item) => (
              <li
                key={item}
                className="flex items-start gap-2 text-xs leading-relaxed text-white/90"
              >
                <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-400" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* Risks */}
        <div className="rounded-2xl border border-white/8 bg-canvas/60 p-5">
          <p className="text-xs font-bold uppercase tracking-wider text-amber-300">
            Risk Exposure Flags
          </p>
          <ul className="mt-3 space-y-2.5">
            {activeAudit.risks.map((item) => (
              <li
                key={item}
                className="flex items-start gap-2 text-xs leading-relaxed text-white/90"
              >
                <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-400" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* Concrete Action Plan */}
        <div className="rounded-2xl border border-white/8 bg-canvas/60 p-5">
          <p className="text-xs font-bold uppercase tracking-wider text-blue-300">
            Actionable Risk Steps
          </p>
          <ol className="mt-3 space-y-2.5">
            {activeAudit.actionPlan.map((step, idx) => (
              <li
                key={step}
                className="flex items-start gap-2.5 text-xs leading-relaxed text-white/90"
              >
                <span className="tabular-nums flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-brand/30 text-[10px] font-bold text-blue-200">
                  {idx + 1}
                </span>
                <span>{step}</span>
              </li>
            ))}
          </ol>
        </div>
      </div>

      <p className="mt-4 flex items-center gap-2 text-[11px] text-ink-subtle">
        <ShieldCheck className="h-3.5 w-3.5 shrink-0 text-blue-300" />
        <span>{activeAudit.disclaimer}</span>
      </p>
    </div>
  );
}
