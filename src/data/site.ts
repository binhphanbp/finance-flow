export interface NavItem {
  label: string;
  href: string;
}

export const SITE_CONFIG = {
  name: 'FinanceFlow',
  tagline: 'Buy, trade, and hold 350+ cryptocurrencies',
  description:
    'Manage your crypto portfolio effortlessly with FinanceFlow. Track live WebSocket markets, trade digital assets, forecast daily staking yields, and protect your wealth with institutional-grade MPC custody.',
  url: 'https://finance-flow-xi-dusky.vercel.app',
} as const;

export const NAV_ITEMS: NavItem[] = [
  { label: 'Home', href: '/' },
  { label: 'About', href: '/about' },
  { label: 'Pricing', href: '/pricing' },
  { label: 'Tokens', href: '/tokens' },
  { label: 'Portfolio', href: '/portfolio' },
  { label: 'Blog', href: '/blog' },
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
    label: 'hello@financeflow.io',
    role: 'General & Enterprise Inquiries',
    href: 'mailto:hello@financeflow.io',
  },
  {
    label: 'support@financeflow.io',
    role: '24/7 Account & Trading Support',
    href: 'mailto:support@financeflow.io',
  },
  {
    label: 'security@financeflow.io',
    role: 'Security Audits & Bug Bounty',
    href: 'mailto:security@financeflow.io',
  },
] as const;

export const COMPANY_CREDENTIALS = [
  { label: 'Founded', value: '2021' },
  { label: 'Regional Hubs', value: 'Singapore & HCMC' },
  { label: 'Compliance', value: 'SOC 2 Type II' },
  { label: 'Reserve Attestation', value: 'Quarterly PoR' },
] as const;
