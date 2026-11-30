export interface NavItem {
  label: string;
  href: string;
  badge?: string;
}

export const SITE_CONFIG = {
  name: 'FinanceFlow',
  tagline: 'Buy, trade, and hold 350+ cryptocurrencies',
  description:
    'Manage your crypto portfolio effortlessly with FinanceFlow. Track real-time markets, trade 350+ digital assets, earn daily staking rewards, and secure your wealth with bank-grade encryption.',
  url: 'https://finance-flow-xi-dusky.vercel.app',
  ogImage: '/img/hinh-thumbnail-facebook.jpg',
  youtubeDemoId: 'VJ5WoHkrXdI',
} as const;

export const NAV_ITEMS: NavItem[] = [
  { label: 'Home', href: '/' },
  { label: 'Tokens', href: '/tokens' },
  { label: 'Portfolio', href: '/portfolio', badge: 'Live' },
  { label: 'Pricing', href: '/pricing' },
  { label: 'Blog', href: '/blog' },
  { label: 'About', href: '/about' },
  { label: 'Contact', href: '/contact' },
];

export const INVESTOR_LOGOS = [
  { src: '/img/logo-company-1.svg', alt: 'Venture Capital Partner 1', width: 164, height: 32 },
  { src: '/img/logo-company-2.svg', alt: 'Venture Capital Partner 2', width: 148, height: 32 },
  { src: '/img/logo-company-3.svg', alt: 'Venture Capital Partner 3', width: 156, height: 32 },
  { src: '/img/logo-company-4.svg', alt: 'Venture Capital Partner 4', width: 152, height: 32 },
  { src: '/img/logo-company-5.svg', alt: 'Venture Capital Partner 5', width: 146, height: 32 },
] as const;

export const SOCIAL_LINKS = [
  {
    name: 'Instagram',
    href: 'https://instagram.com',
    icon: '/img/icon-instagram.svg',
  },
  {
    name: 'Facebook',
    href: 'https://facebook.com',
    icon: '/img/icon-facebook.svg',
  },
  {
    name: 'LinkedIn',
    href: 'https://linkedin.com',
    icon: '/img/icon-linkedln.svg',
  },
] as const;

export const CONTACT_EMAILS = [
  { label: 'contact@financeflow.io', role: 'General Inquiries', href: 'mailto:contact@financeflow.io' },
  { label: 'support@financeflow.io', role: '24/7 Priority Support', href: 'mailto:support@financeflow.io' },
  { label: 'press@financeflow.io', role: 'Media & Partnerships', href: 'mailto:press@financeflow.io' },
] as const;
