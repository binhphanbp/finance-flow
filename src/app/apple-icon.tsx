import { ImageResponse } from 'next/og';

export const size = {
  width: 180,
  height: 180,
};
export const contentType = 'image/png';

export default function AppleIcon() {
  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          background: '#0328EE',
          borderRadius: 42,
        }}
      >
        <svg width="136" height="136" viewBox="0 0 32 32" fill="none">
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
    ),
    { ...size }
  );
}
