export interface PortfolioFeature {
  id: string;
  title: string;
  description: string;
  icon?: string;
  featured?: boolean;
  mockupImage?: string;
}

export interface EarnSectionData {
  id: string;
  heading: string;
  description: string;
  image: string;
  imageAlt: string;
  imageSide: 'left' | 'right';
  highlights: {
    icon: string;
    label: string;
  }[];
}

export interface Testimonial {
  id: string;
  quote: string;
  author: string;
  role: string;
  date: string;
  avatar: string;
}

export interface CoreValue {
  id: string;
  title: string;
  description: string;
  icon: string;
}

export interface TimelineMilestone {
  year: string;
  title: string;
  description: string;
}

export interface TeamMember {
  name: string;
  role: string;
  bio: string;
  avatar: string;
}

export interface PricingTier {
  id: string;
  name: string;
  badge: string;
  monthlyPrice: number;
  annualPrice: number;
  description: string;
  popular?: boolean;
  ctaLabel: string;
  ctaHref: string;
  features: string[];
}

export interface FaqItem {
  question: string;
  answer: string;
}

export const PORTFOLIO_FEATURES: PortfolioFeature[] = [
  {
    id: 'send-receive',
    title: 'Send & Receive',
    description:
      'Transfer 350+ digital assets across global networks in seconds with transparent routing and zero hidden markups.',
    icon: '/img/icon-send-and-receive.svg',
  },
  {
    id: 'secure-wallet',
    title: '100% Secure Wallet',
    description:
      'Multi-party computation custody and hardware-grade encryption protect every private key and settlement.',
    icon: '/img/icon-wallet.svg',
  },
  {
    id: 'mobile-app',
    title: 'iOS & Android App',
    description:
      'Manage your cryptocurrency portfolio anywhere with real-time alerts, instant swaps, and biometric authentication on iOS and Android.',
    featured: true,
    mockupImage: '/img/iphone.png',
  },
  {
    id: 'trading-charts',
    title: 'Trading Charts',
    description:
      'Analyze multi-timeframe price curves, liquidity depth, and circulating supply ratios directly inside your workspace.',
    icon: '/img/icon-trading-charts.svg',
  },
  {
    id: 'real-time-trading',
    title: 'Real Time Trading',
    description:
      'Execute market, limit, and simulated orders against live WebSocket streams with transparent 0.1% execution fees.',
    icon: '/img/icon-real-time-trading.svg',
  },
];

export const EARN_SECTIONS: EarnSectionData[] = [
  {
    id: 'earn-rewards',
    heading: 'Earn daily rewards on your idle tokens',
    description:
      'Put your crypto to work automatically with FinanceFlow. Earn competitive staking yields daily while keeping instant liquidity.',
    image: '/img/double-iphone.png',
    imageAlt: 'FinanceFlow mobile portfolio and staking rewards interface',
    imageSide: 'left',
    highlights: [
      { icon: '/img/icon-lowest-fees.svg', label: 'Lowest fees in market' },
      { icon: '/img/icon-fast-secure.svg', label: 'Fast and secure transactions' },
      { icon: '/img/icon-256-bit.svg', label: '256-bit secure encryption' },
    ],
  },
  {
    id: 'desktop-trading',
    heading: 'Trade smarter on web & desktop',
    description:
      'Synchronize your watchlists, order history, and automated rebalancing rules across mobile and desktop with zero latency.',
    image: '/img/laptop.svg',
    imageAlt: 'FinanceFlow desktop trading terminal on laptop',
    imageSide: 'right',
    highlights: [
      { icon: '/img/icon-100-private.svg', label: '100% Private data' },
      { icon: '/img/icon-9999-uptime.svg', label: '99.99% Uptime guarantee' },
      { icon: '/img/icon-247-support.svg', label: '24/7 Dedicated support' },
    ],
  },
];

export const GET_STARTED_STEPS = [
  { icon: '/img/icon-download.svg', label: 'Open web sandbox or mobile app' },
  { icon: '/img/icon-account.svg', label: 'Track live WebSocket markets' },
  { icon: '/img/icon-start-trading.svg', label: 'Trade & compound daily yields' },
] as const;

export const TESTIMONIALS: Testimonial[] = [
  {
    id: 't1',
    quote:
      '“FinanceFlow completely streamlined how I diversify my digital assets. From transparent fee previews to daily staking payouts, everything feels effortless and reliable.”',
    author: 'Claire Bennett',
    role: 'Angel Investor',
    date: 'October 14, 2025',
    avatar: '/img/avt-user-1.jpg',
  },
  {
    id: 't2',
    quote:
      '“The execution speed and clean multi-timeframe charts are unmatched. Moving between BTC spot analytics and my portfolio PnL takes a single click.”',
    author: 'Daniel Cho',
    role: 'Independent Trader',
    date: 'November 2, 2025',
    avatar: '/img/avt-user-2.jpg',
  },
  {
    id: 't3',
    quote:
      '“Onboarding took under three minutes and support answered my hardware key question immediately. Easily the cleanest crypto workspace I use daily.”',
    author: 'Rachel Morales',
    role: 'Product Director',
    date: 'January 21, 2026',
    avatar: '/img/avt-user-3.jpg',
  },
  {
    id: 't4',
    quote:
      '“As a security engineer, seeing SOC 2 Type II controls, MPC custody, and passkey approvals packaged into an interface this calm is rare.”',
    author: 'Priya Nair',
    role: 'Security Architect',
    date: 'February 12, 2026',
    avatar: '/img/avt-user-4.jpg',
  },
  {
    id: 't5',
    quote:
      '“Testing allocation ideas in the $10K paper-trading sandbox before committing real capital saved me from chasing volatile breakouts.”',
    author: 'Minh Tran',
    role: 'Startup Founder',
    date: 'March 16, 2026',
    avatar: '/img/avt-user-5.jpg',
  },
  {
    id: 't6',
    quote:
      '“Zero clutter, crisp tabular numbers, instant USD-to-VND switching, and daily yield projections that match real on-chain rates.”',
    author: 'Henrik Solberg',
    role: 'Quantitative Analyst',
    date: 'April 23, 2026',
    avatar: '/img/avt-user-6.jpg',
  },
  {
    id: 't7',
    quote:
      '“Consolidating four fragmented wallets into FinanceFlow cut my tracking overhead in half and gave me one reliable real-time dashboard.”',
    author: 'Maya Lin',
    role: 'DeFi Researcher',
    date: 'May 8, 2026',
    avatar: '/img/avt-user-7.jpg',
  },
  {
    id: 't8',
    quote:
      '“Exporting tax summaries and monitoring cross-chain exposure used to take a full weekend. Now it takes less than two minutes.”',
    author: 'Lucas Meyer',
    role: 'Portfolio Manager',
    date: 'June 4, 2026',
    avatar: '/img/avt-user-8.jpg',
  },
];

export const CORE_VALUES: CoreValue[] = [
  {
    id: 'open-source',
    title: 'Open Verification',
    description:
      'We publish verifiable proof-of-reserves trees and open security documentation so every client can independently audit solvency.',
    icon: '/img/icon-open-source.svg',
  },
  {
    id: 'worldwide',
    title: 'Borderless Access',
    description:
      'Serving investors across 80+ markets with instant multi-currency valuation (USD/VND) and 24/7 global liquidity.',
    icon: '/img/icon-worldwide.svg',
  },
  {
    id: 'transparent',
    title: 'Radical Transparency',
    description:
      'Flat 0.1% execution fees shown upfront before every order—never hidden inside wide spreads or opaque routing.',
    icon: '/img/icon-transparent.svg',
  },
  {
    id: 'community-driven',
    title: 'Client-First Engineering',
    description:
      'Our roadmap is shaped directly by active traders, security researchers, and community governance proposals.',
    icon: '/img/icon-community.svg',
  },
];

export const TIMELINE_MILESTONES: TimelineMilestone[] = [
  {
    year: '2021',
    title: 'Seed Round & MPC Architecture',
    description:
      'Founded in Singapore by payments and cryptography engineers to pair institutional MPC custody with clean consumer UX.',
  },
  {
    year: '2022',
    title: 'Spot Engine & Global Rollout',
    description:
      'Launched our multi-venue spot routing engine with transparent 0.1% fees and sub-second price feeds across 80+ countries.',
  },
  {
    year: '2023',
    title: 'Native iOS & Android v2',
    description:
      'Introduced hardware-backed passkey sign-in, instant mobile swaps, and customizable on-chain volatility alerts.',
  },
  {
    year: '2024',
    title: 'SOC 2 Type II & Proof-of-Reserves',
    description:
      'Completed independent SOC 2 Type II certification and launched quarterly cryptographic Proof-of-Reserves attestations with BlockLedger.',
  },
  {
    year: '2025',
    title: 'Multi-Chain Staking & Analytics',
    description:
      'Rolled out automated daily compounding for Proof-of-Stake assets alongside real-time portfolio allocation and unrealized PnL tracking.',
  },
  {
    year: '2026',
    title: 'FinanceFlow 3.0 & Paper Sandbox',
    description:
      'Debuted our unified WebSocket trading terminal, instant $10,000 paper-trading sandbox, and multi-currency USD/VND analytics.',
  },
];

export const TEAM_MEMBERS: TeamMember[] = [
  {
    name: 'Marcus Lindqvist',
    role: 'Chief Executive Officer',
    bio: 'Former VP of Clearing Infrastructure; 12+ years scaling high-throughput payment rails.',
    avatar: '/img/avt-ceo.jpg',
  },
  {
    name: 'Hannah Nguyen',
    role: 'Co-Founder & Head of Product',
    bio: 'FinTech product designer focused on self-custody simplicity and real-time portfolio UX.',
    avatar: '/img/avt-community-lead.jpg',
  },
  {
    name: 'David Park',
    role: 'Chief Security Officer',
    bio: 'MPC cryptography & distributed systems lead overseeing audits and cold-vault security.',
    avatar: '/img/avt-operations.jpg',
  },
];

export const PRICING_HIGHLIGHTS = [
  { icon: '/img/icon-send-and-receive.svg', label: 'Send & receive' },
  { icon: '/img/icon-trading-charts.svg', label: 'Trading Charts' },
  { icon: '/img/icon-wallet.svg', label: 'MPC Wallet' },
  { icon: '/img/icon-real-time-trading.svg', label: 'Real Time Trading' },
] as const;

export const PRICING_TIERS: PricingTier[] = [
  {
    id: 'starter',
    name: 'Starter',
    badge: 'Starter',
    monthlyPrice: 0,
    annualPrice: 0,
    description:
      'Everything you need to track live markets, practice risk-free in our $10K paper sandbox, and build watchlists.',
    ctaLabel: 'Start Free',
    ctaHref: '/portfolio',
    features: [
      'Live WebSocket feeds across 18+ core assets',
      '$10,000 paper-trading portfolio sandbox',
      'Custom watchlists & USD / VND pricing',
      'Standard 0.1% spot execution fee',
    ],
  },
  {
    id: 'pro',
    name: 'Pro',
    badge: 'Pro',
    monthlyPrice: 29,
    annualPrice: 23,
    popular: true,
    description:
      'Zero-commission spot trading volume, advanced multi-timeframe charting, and boosted daily staking yields.',
    ctaLabel: 'Upgrade to Pro',
    ctaHref: '/contact?plan=pro',
    features: [
      '$0 maker/taker fees up to $50K monthly vol',
      'Automated DCA & portfolio rebalancing alerts',
      '+0.5% APY boost on supported PoS staking',
      'CSV tax exports & priority 24/7 support',
    ],
  },
  {
    id: 'institutional',
    name: 'Institutional',
    badge: 'Institutional',
    monthlyPrice: 99,
    annualPrice: 79,
    description:
      'Dedicated MPC multi-signature treasury vaults, low-latency API access, and bespoke compliance reporting.',
    ctaLabel: 'Contact Sales',
    ctaHref: '/contact?plan=institutional',
    features: [
      'Multi-sig MPC vaults & role-based approvals',
      'Dedicated REST & WebSocket market API keys',
      'Quarterly Proof-of-Reserves & audit exports',
      'Dedicated account concierge & SLA guarantee',
    ],
  },
];

export const FAQ_ITEMS: FaqItem[] = [
  {
    question: 'How does the $10,000 paper-trading sandbox work?',
    answer:
      'Every visitor automatically receives $10,000 in simulated paper capital synced to live market prices. You can buy, sell, inspect unrealized PnL, and reset your sandbox anytime—stored privately in your browser with zero account signup required.',
  },
  {
    question: 'Can I access FinanceFlow across web, desktop, and mobile?',
    answer:
      'Yes. FinanceFlow runs seamlessly in any modern browser and pairs with native iOS and Android apps featuring biometric passkey sign-in and synchronized watchlists.',
  },
  {
    question: 'How does FinanceFlow protect customer assets and data?',
    answer:
      'Security is engineered at every layer: SOC 2 Type II operational controls, 256-bit TLS/AES encryption, Multi-Party Computation (MPC) cold storage for the vast majority of funds, and quarterly Proof-of-Reserves attestations.',
  },
  {
    question: 'Can I switch or cancel my Pro subscription anytime?',
    answer:
      'Yes. You can upgrade, downgrade to the free Starter tier, or cancel your Pro or Institutional subscription anytime from billing settings with zero cancellation fees.',
  },
  {
    question: 'Where do FinanceFlow’s live cryptocurrency prices come from?',
    answer:
      'Market metrics combine cached CoinGecko market endpoints with real-time Binance WebSocket streams and deterministic fallback resilience so charts and prices remain fast and reliable even during peak volatility.',
  },
];
