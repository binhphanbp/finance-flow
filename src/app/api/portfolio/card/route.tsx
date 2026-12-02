import { ImageResponse } from 'next/og';
import { NextResponse } from 'next/server';
import { z } from 'zod';
import { formatMoney, USD_TO_VND_RATE } from '@/lib/finance';

const cardQuerySchema = z.object({
  equity: z.coerce.number().finite().min(0).max(1e9).default(10000),
  pnl: z.coerce.number().finite().min(-1e9).max(1e9).default(0),
  pnlPct: z.coerce.number().finite().min(-100).max(10000).default(0),
  winRate: z
    .string()
    .regex(/^(\d{1,3}(\.\d{1,2})?%?|N\/A)$/)
    .transform((v) => (v === 'N/A' || v.endsWith('%') ? v : `${v}%`))
    .default('N/A'),
  topAsset: z
    .string()
    .regex(/^[A-Z0-9]{1,8}$/)
    .default('BTC'),
  grade: z.enum(['A', 'B+', 'B', 'C+', 'C', 'D']).default('B+'),
  currency: z.enum(['USD', 'VND']).default('USD'),
  fx: z.coerce.number().finite().min(20000).max(35000).default(USD_TO_VND_RATE),
});

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const parsed = cardQuerySchema.safeParse({
    equity: searchParams.get('equity') ?? undefined,
    pnl: searchParams.get('pnl') ?? undefined,
    pnlPct: searchParams.get('pnlPct') ?? undefined,
    winRate: searchParams.get('winRate') ?? undefined,
    topAsset: searchParams.get('topAsset') ?? undefined,
    grade: searchParams.get('grade') ?? undefined,
    currency: searchParams.get('currency') ?? undefined,
    fx: searchParams.get('fx') ?? undefined,
  });

  if (!parsed.success) {
    return NextResponse.json(
      { error: 'Invalid performance card parameters.' },
      { status: 400 }
    );
  }

  const data = parsed.data;
  const positive = data.pnl >= 0;
  // Satori's bundled sans subset lacks U+20AB (₫), so render crisp ASCII "VND" in PNG cards
  const sanitizeOgMoney = (formatted: string) =>
    data.currency === 'VND' ? formatted.replace(/₫/g, 'VND') : formatted;

  const equityLabel = sanitizeOgMoney(
    formatMoney(data.equity, data.currency, {
      compact: data.currency === 'VND',
      usdToVndRate: data.fx,
    })
  );
  const pnlLabel = `${positive ? '+' : ''}${sanitizeOgMoney(
    formatMoney(data.pnl, data.currency, {
      compact: data.currency === 'VND',
      usdToVndRate: data.fx,
    })
  )}`;

  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          background:
            'radial-gradient(circle at 86% 20%, rgba(3,40,238,0.52) 0%, rgba(1,13,80,0.45) 38%, #010725 76%)',
          padding: '56px 68px',
          color: '#FFFFFF',
          fontFamily: 'system-ui, -apple-system, sans-serif',
        }}
      >
        {/* Top Brand Row */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
            <div
              style={{
                width: 52,
                height: 52,
                borderRadius: 14,
                background: '#0328EE',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <svg width="34" height="34" viewBox="0 0 32 32" fill="none">
                <rect x="7" y="6" width="4.4" height="20" rx="2.2" fill="#FFFFFF" />
                <path
                  d="M13.6 16.4L17.2 13.8L24.5 22.8C25.2 23.7 25 24.9 24.1 25.6C23.2 26.2 22 26 21.3 25.2L13.6 16.4Z"
                  fill="#FFFFFF"
                  fillOpacity="0.58"
                />
                <path
                  d="M12.3 15.8L21.3 6.7C22.1 5.9 23.4 5.9 24.2 6.7C25 7.5 25 8.8 24.2 9.6L15.3 18.5C14.5 19.3 13.2 19.3 12.4 18.5C11.6 17.7 11.5 16.6 12.3 15.8Z"
                  fill="#FFFFFF"
                />
              </svg>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column' }}>
              <span style={{ fontSize: 30, fontWeight: 700, letterSpacing: -0.5 }}>
                Klero
              </span>
              <span
                style={{
                  fontSize: 13,
                  color: '#8D9BC9',
                  letterSpacing: 2,
                  textTransform: 'uppercase',
                }}
              >
                Paper Trading Performance Card
              </span>
            </div>
          </div>

          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 10,
              background: 'rgba(1,13,80,0.9)',
              border: '1px solid rgba(255,255,255,0.16)',
              borderRadius: 999,
              padding: '10px 22px',
              fontSize: 18,
              fontWeight: 700,
            }}
          >
            <span style={{ color: '#8D9BC9' }}>Risk Grade</span>
            <span style={{ color: '#16D99A' }}>{data.grade}</span>
          </div>
        </div>

        {/* Center Hero Metrics */}
        <div
          style={{
            display: 'flex',
            alignItems: 'flex-end',
            justifyContent: 'space-between',
            gap: 40,
          }}
        >
          <div style={{ display: 'flex', flexDirection: 'column' }}>
            <span
              style={{
                fontSize: 18,
                color: '#8D9BC9',
                textTransform: 'uppercase',
                letterSpacing: 2.4,
                fontWeight: 700,
              }}
            >
              Total Simulated Equity
            </span>
            <span
              style={{
                marginTop: 10,
                fontSize: 82,
                fontWeight: 700,
                letterSpacing: -2.5,
                lineHeight: 1.05,
              }}
            >
              {equityLabel}
            </span>
            <div
              style={{
                marginTop: 18,
                display: 'flex',
                alignItems: 'center',
                gap: 16,
                fontSize: 28,
                fontWeight: 700,
                color: positive ? '#16D99A' : '#FF4564',
              }}
            >
              <span>{pnlLabel}</span>
              <span
                style={{
                  background: positive
                    ? 'rgba(22,217,154,0.16)'
                    : 'rgba(255,69,100,0.18)',
                  borderRadius: 999,
                  padding: '6px 18px',
                  fontSize: 22,
                }}
              >
                {positive ? '+' : ''}
                {data.pnlPct.toFixed(2)}%
              </span>
            </div>
          </div>

          {/* Right Metric Pills */}
          <div style={{ display: 'flex', gap: 18 }}>
            <div
              style={{
                display: 'flex',
                flexDirection: 'column',
                background: 'rgba(1,13,80,0.88)',
                border: '1px solid rgba(255,255,255,0.12)',
                borderRadius: 24,
                padding: '22px 28px',
                minWidth: 180,
              }}
            >
              <span
                style={{
                  fontSize: 14,
                  color: '#8D9BC9',
                  textTransform: 'uppercase',
                  letterSpacing: 1.5,
                }}
              >
                Win Rate
              </span>
              <span style={{ marginTop: 8, fontSize: 34, fontWeight: 700 }}>
                {data.winRate}
              </span>
            </div>

            <div
              style={{
                display: 'flex',
                flexDirection: 'column',
                background: 'rgba(1,13,80,0.88)',
                border: '1px solid rgba(255,255,255,0.12)',
                borderRadius: 24,
                padding: '22px 28px',
                minWidth: 180,
              }}
            >
              <span
                style={{
                  fontSize: 14,
                  color: '#8D9BC9',
                  textTransform: 'uppercase',
                  letterSpacing: 1.5,
                }}
              >
                Top Holding
              </span>
              <span style={{ marginTop: 8, fontSize: 34, fontWeight: 700 }}>
                {data.topAsset}
              </span>
            </div>
          </div>
        </div>

        {/* Footer Strip */}
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            borderTop: '1px solid rgba(255,255,255,0.15)',
            paddingTop: 22,
            fontSize: 18,
            color: '#8D9BC9',
          }}
        >
          <span>klero-trade.vercel.app/portfolio</span>
          <span>Simulated $10K Sandbox • Live Market Feeds</span>
        </div>
      </div>
    ),
    {
      width: 1200,
      height: 630,
      headers: {
        'Cache-Control': 'no-store',
      },
    }
  );
}
