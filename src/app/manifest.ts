import type { MetadataRoute } from 'next';
import { SITE_CONFIG } from '@/data/site';

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: `${SITE_CONFIG.name} — Crypto Paper Trading, DCA Lab & Risk Analytics`,
    short_name: SITE_CONFIG.name,
    description: SITE_CONFIG.description,
    start_url: '/',
    display: 'standalone',
    background_color: '#010725',
    theme_color: '#0328EE',
    orientation: 'portrait-primary',
    categories: ['finance', 'business', 'education'],
    icons: [
      {
        src: '/icon.svg',
        sizes: 'any',
        type: 'image/svg+xml',
        purpose: 'maskable',
      },
      {
        src: '/apple-icon',
        sizes: '180x180',
        type: 'image/png',
      },
    ],
  };
}
