import type { Metadata, Viewport } from 'next';
import { DM_Sans } from 'next/font/google';
import type { ReactNode } from 'react';
import { SITE_CONFIG } from '@/data/site';
import { MotionProvider } from '@/components/ui/motion';
import { MarketPortfolioProvider } from '@/components/providers/market-portfolio-provider';
import { DownloadModalProvider } from '@/components/layout/download-modal';
import { CommandPaletteProvider } from '@/components/layout/command-palette';
import { ScrollProgress } from '@/components/layout/scroll-progress';
import { Header } from '@/components/layout/header';
import { Footer } from '@/components/layout/footer';
import './globals.css';

const dmSans = DM_Sans({
  subsets: ['latin'],
  weight: ['400', '500', '700'],
  variable: '--font-dm-sans',
  display: 'swap',
});

export const viewport: Viewport = {
  themeColor: '#010725',
  colorScheme: 'dark',
  width: 'device-width',
  initialScale: 1,
};

export const metadata: Metadata = {
  metadataBase: new URL(SITE_CONFIG.url),
  title: {
    default: `${SITE_CONFIG.name} — ${SITE_CONFIG.tagline}`,
    template: `%s | ${SITE_CONFIG.name}`,
  },
  description: SITE_CONFIG.description,
  keywords: [
    'FinanceFlow',
    'cryptocurrency',
    'crypto wallet',
    'bitcoin',
    'ethereum',
    'trading platform',
    'crypto portfolio simulator',
    'DeFi',
  ],
  openGraph: {
    type: 'website',
    locale: 'en_US',
    url: SITE_CONFIG.url,
    siteName: SITE_CONFIG.name,
    title: `${SITE_CONFIG.name} — ${SITE_CONFIG.tagline}`,
    description: SITE_CONFIG.description,
  },
  twitter: {
    card: 'summary_large_image',
    title: `${SITE_CONFIG.name} — ${SITE_CONFIG.tagline}`,
    description: SITE_CONFIG.description,
  },
};

export default function RootLayout({ children }: { children: ReactNode }) {
  const organizationJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'WebApplication',
    name: SITE_CONFIG.name,
    url: SITE_CONFIG.url,
    applicationCategory: 'FinanceApplication',
    operatingSystem: 'Web, iOS, Android',
    description: SITE_CONFIG.description,
    offers: {
      '@type': 'Offer',
      price: '0',
      priceCurrency: 'USD',
    },
  };

  return (
    <html lang="en" className={dmSans.variable}>
      <body className="min-h-screen bg-canvas text-ink antialiased selection:bg-brand selection:text-white">
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-[60] focus:rounded-full focus:bg-brand focus:px-5 focus:py-3 focus:text-xs focus:font-bold focus:uppercase focus:tracking-widest focus:text-white focus:shadow-xl"
        >
          Skip to main content
        </a>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(organizationJsonLd).replace(/</g, '\\u003c'),
          }}
        />
        <MotionProvider>
          <MarketPortfolioProvider>
            <DownloadModalProvider>
              <CommandPaletteProvider>
                <ScrollProgress />
                <Header />
                <main id="main-content" className="relative overflow-x-clip">
                  {children}
                </main>
                <Footer />
              </CommandPaletteProvider>
            </DownloadModalProvider>
          </MarketPortfolioProvider>
        </MotionProvider>
      </body>
    </html>
  );
}
