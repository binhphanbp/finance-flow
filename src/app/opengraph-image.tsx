import { ImageResponse } from 'next/og';

export const alt = 'Klero — Crypto Paper Trading, DCA Backtest Lab & Risk Analytics';
export const size = {
  width: 1200,
  height: 630,
};
export const contentType = 'image/png';

export default function OpenGraphImage() {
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
            'radial-gradient(circle at 82% 28%, rgba(3,40,238,0.52) 0%, rgba(1,13,80,0.4) 36%, #010725 74%)',
          padding: '64px 72px',
          color: '#FFFFFF',
          fontFamily: 'system-ui, -apple-system, sans-serif',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 18 }}>
          <div
            style={{
              width: 56,
              height: 56,
              borderRadius: 16,
              background: '#0328EE',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <svg width="38" height="38" viewBox="0 0 32 32" fill="none">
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
          <span style={{ fontSize: 34, fontWeight: 700, letterSpacing: -0.5 }}>
            Klero
          </span>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', maxWidth: 860 }}>
          <div
            style={{
              fontSize: 60,
              fontWeight: 700,
              lineHeight: 1.12,
              letterSpacing: -1.5,
            }}
          >
            Practice, backtest, and master crypto investing
          </div>
          <div
            style={{
              marginTop: 22,
              fontSize: 25,
              color: '#C8D2F0',
              lineHeight: 1.45,
            }}
          >
            Live WebSocket markets, Limit &amp; Stop-Loss paper trading, real-data
            VND/USD DCA backtesting, and behavioral risk analytics.
          </div>
        </div>

        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            borderTop: '1px solid rgba(255,255,255,0.16)',
            paddingTop: 24,
            fontSize: 20,
            color: '#8D9BC9',
          }}
        >
          <span>klero-trade.vercel.app</span>
          <span style={{ color: '#16D99A', fontWeight: 700 }}>
            Real-Time Paper Trading &amp; Risk Lab
          </span>
        </div>
      </div>
    ),
    { ...size }
  );
}
