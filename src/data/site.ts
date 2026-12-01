export interface NavItem {
  label: string;
  href: string;
}

export const SITE_CONFIG = {
  name: 'Klero',
  tagline: 'Practice, backtest, and master 350+ cryptocurrencies',
  description:
    'Klero combines live WebSocket crypto markets, Limit & Stop-Loss paper trading, real-data VND/USD DCA backtesting, and behavioral risk analytics in one unified FinTech platform.',
  url: 'https://klero-trade.vercel.app',
  githubUrl: 'https://github.com/binhphanbp/klero',
} as const;

export const NAV_ITEMS: NavItem[] = [
  { label: 'Home', href: '/' },
  { label: 'Markets', href: '/tokens' },
  { label: 'Portfolio', href: '/portfolio' },
  { label: 'DCA Lab', href: '/lab' },
  { label: 'Pricing', href: '/pricing' },
  { label: 'About', href: '/about' },
  { label: 'Blog', href: '/blog' },
];

export const FOOTER_MENU_ITEMS: NavItem[] = [
  ...NAV_ITEMS,
  { label: 'Contact', href: '/contact' },
];

export const INVESTOR_LOGOS = [
  { src: '/img/partner-coinpulse.svg', alt: 'CoinPulse Media', width: 168, height: 32 },
  { src: '/img/partner-blockledger.svg', alt: 'BlockLedger Audit', width: 184, height: 32 },
  { src: '/img/partner-meridian.svg', alt: 'Meridian VC', width: 170, height: 32 },
  { src: '/img/partner-apexcustody.svg', alt: 'ApexCustody', width: 174, height: 32 },
  { src: '/img/partner-chainwire.svg', alt: 'ChainWire Press', width: 172, height: 32 },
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
  {
    label: 'hello@klero.io',
    role: 'General & Enterprise Inquiries',
    href: 'mailto:hello@klero.io',
  },
  {
    label: 'support@klero.io',
    role: '24/7 Account & Trading Support',
    href: 'mailto:support@klero.io',
  },
  {
    label: 'security@klero.io',
    role: 'Security Audits & Bug Bounty',
    href: 'mailto:security@klero.io',
  },
] as const;

export const COMPANY_CREDENTIALS = [
  { label: 'Founded', value: '2021' },
  { label: 'Regional Hubs', value: 'Singapore & HCMC' },
  { label: 'Compliance', value: 'SOC 2 Type II' },
  { label: 'Reserve Attestation', value: 'Quarterly PoR' },
] as const;
