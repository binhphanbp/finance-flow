import { NextResponse } from 'next/server';
import { z } from 'zod';
import { checkRateLimit } from '@/lib/rate-limit';

const riskCoachRequestSchema = z.object({
  totalEquityUsd: z.number().finite().min(0).max(1e9),
  unrealizedPnlPercent: z.number().finite().min(-100).max(10000),
  cashWeightPercent: z.number().finite().min(0).max(100),
  topAssetSymbol: z.string().max(12).nullable(),
  topAssetWeightPercent: z.number().finite().min(0).max(100),
  stopLossProtectedPercent: z.number().finite().min(0).max(100),
  winRatePercent: z.number().finite().min(0).max(100).nullable(),
  closedTradesCount: z.number().int().min(0).max(10000),
  fomoTradeCount: z.number().int().min(0).max(10000),
  baseline: z.object({
    grade: z.enum(['A', 'B+', 'B', 'C+', 'C', 'D']),
    score: z.number().int().min(0).max(100),
    headline: z.string().min(5).max(240),
    strengths: z.array(z.string().max(240)).max(5),
    risks: z.array(z.string().max(240)).max(5),
    actionPlan: z.array(z.string().max(240)).max(5),
  }),
});

const geminiResponseSchema = z.object({
  headline: z.string().min(8).max(220),
  strengths: z.array(z.string().min(5).max(220)).min(1).max(3),
  risks: z.array(z.string().min(5).max(220)).min(1).max(3),
  actionPlan: z.array(z.string().min(5).max(220)).min(1).max(3),
});

export async function POST(request: Request) {
  const forwarded = request.headers.get('x-forwarded-for');
  const clientIp = forwarded?.split(',')[0]?.trim() || 'local';
  const rate = checkRateLimit(`risk-coach:${clientIp}`, 12, 60_000);

  if (!rate.allowed) {
    return NextResponse.json(
      {
        error: `Too many audit requests. Retry in ${rate.retryAfterSeconds}s.`,
      },
      {
        status: 429,
        headers: { 'Retry-After': String(rate.retryAfterSeconds) },
      }
    );
  }

  try {
    const rawBody: unknown = await request.json();
    const parsed = riskCoachRequestSchema.safeParse(rawBody);
    if (!parsed.success) {
      return NextResponse.json(
        { error: 'Invalid portfolio metrics payload.' },
        { status: 400 }
      );
    }

    const input = parsed.data;
    const apiKey = process.env.GEMINI_API_KEY?.trim();

    if (apiKey) {
      try {
        const prompt = [
          'You are Klero Risk Coach, a strictly educational FinTech risk-management analyst.',
          'NEVER give financial advice or recommend buying/selling specific coins.',
          'Analyze these paper-trading portfolio risk metrics and return concise, quantitative coaching in JSON with keys: headline, strengths (array of 2-3 items), risks (array of 1-3 items), actionPlan (array of 2-3 concrete risk-discipline steps).',
          JSON.stringify({
            totalEquityUsd: input.totalEquityUsd,
            unrealizedPnlPercent: input.unrealizedPnlPercent,
            cashWeightPercent: input.cashWeightPercent,
            topAssetSymbol: input.topAssetSymbol,
            topAssetWeightPercent: input.topAssetWeightPercent,
            stopLossProtectedPercent: input.stopLossProtectedPercent,
            winRatePercent: input.winRatePercent,
            closedTradesCount: input.closedTradesCount,
            fomoTradeCount: input.fomoTradeCount,
            riskGrade: input.baseline.grade,
            riskScore: input.baseline.score,
          }),
        ].join('\n');

        const geminiRes = await fetch(
          `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${encodeURIComponent(
            apiKey
          )}`,
          {
            method: 'POST',
            signal: AbortSignal.timeout(6000),
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              contents: [{ parts: [{ text: prompt }] }],
              generationConfig: {
                temperature: 0.2,
                responseMimeType: 'application/json',
              },
            }),
          }
        );

        if (geminiRes.ok) {
          const json = (await geminiRes.json()) as {
            candidates?: {
              content?: { parts?: { text?: string }[] };
            }[];
          };
          const rawText = json.candidates?.[0]?.content?.parts?.[0]?.text;
          if (rawText) {
            const structured = geminiResponseSchema.safeParse(
              JSON.parse(rawText)
            );
            if (structured.success) {
              return NextResponse.json(
                {
                  ok: true,
                  engine: 'gemini' as const,
                  grade: input.baseline.grade,
                  score: input.baseline.score,
                  ...structured.data,
                  disclaimer:
                    'Educational risk-discipline review only — not financial advice.',
                },
                { status: 200 }
              );
            }
          }
        }
      } catch {
        // Fall through cleanly to deterministic quantitative engine
      }
    }

    return NextResponse.json(
      {
        ok: true,
        engine: 'quantitative' as const,
        ...input.baseline,
        disclaimer:
          'Quantitative risk-discipline audit based on your simulated portfolio — not financial advice.',
      },
      { status: 200 }
    );
  } catch {
    return NextResponse.json(
      { error: 'Unable to parse risk audit payload.' },
      { status: 400 }
    );
  }
}
