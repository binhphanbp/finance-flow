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
      'Multi-party computation custody and hardware-grade encryption protect every private key and transaction.',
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
      'Analyze depth charts, on-chain liquidity signals, and custom technical indicators directly inside your workspace.',
    icon: '/img/icon-trading-charts.svg',
  },
  {
    id: 'real-time-trading',
    title: 'Real Time Trading',
    description:
      'Execute market, limit, and recurring orders with sub-second settlement so you never miss a breakout.',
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
  { icon: '/img/icon-download.svg', label: 'Download app' },
  { icon: '/img/icon-account.svg', label: 'Create a free account' },
  { icon: '/img/icon-start-trading.svg', label: 'Start trading' },
] as const;

export const TESTIMONIALS: Testimonial[] = [
  {
    id: 't1',
    quote:
      '“FinanceFlow completely streamlined how I diversify my digital assets. From instant deposits to daily staking payouts, everything feels effortless and transparent.”',
    author: 'Jane Cooper',
    role: 'Angel Investor',
    date: 'August 2, 2025',
    avatar: '/img/avt-user-1.jpg',
  },
  {
    id: 't2',
    quote:
      '“The execution speed and clean mobile charts are unmatched. I moved my entire active trading portfolio here after seeing how tight the spreads stay during high volatility.”',
    author: 'Cameron Williamson',
    role: 'Crypto Trader',
    date: 'May 12, 2025',
    avatar: '/img/avt-user-2.jpg',
  },
  {
    id: 't3',
    quote:
      '“Onboarding took less than three minutes and support answered my security setup question in seconds. Easily the most refined crypto app on iOS right now.”',
    author: 'Leslie Alexander',
    role: 'Product Director',
    date: 'January 21, 2026',
    avatar: '/img/avt-user-3.jpg',
  },
  {
    id: 't4',
    quote:
      '“As someone who cares deeply about custody security, having biometric approvals and 256-bit encryption built into an interface this intuitive is a breath of fresh air.”',
    author: 'Bessie Cooper',
    role: 'Security Architect',
    date: 'December 12, 2025',
    avatar: '/img/avt-user-4.jpg',
  },
  {
    id: 't5',
    quote:
      '“Switching between desktop technical analysis and mobile quick-buys is seamless. The recurring buy scheduler helped me stick to my long-term Bitcoin plan effortlessly.”',
    author: 'Cody Fisher',
    role: 'Startup Founder',
    date: 'February 16, 2026',
    avatar: '/img/avt-user-5.jpg',
  },
  {
    id: 't6',
    quote:
      '“The level of attention to detail is outstanding. Zero clutter, clear fee previews before every trade, and daily yield summaries that actually make sense.”',
    author: 'Robert Fox',
    role: 'Quantitative Analyst',
    date: 'March 23, 2026',
    avatar: '/img/avt-user-6.jpg',
  },
  {
    id: 't7',
    quote:
      '“I used to juggle four different wallets and exchanges. Consolidating into FinanceFlow cut my transaction fees in half and gave me one crisp real-time dashboard.”',
    author: 'Courtney Henry',
    role: 'DeFi Researcher',
    date: 'April 8, 2026',
    avatar: '/img/avt-user-7.jpg',
  },
  {
    id: 't8',
    quote:
      '“Exporting portfolio tax reports and tracking cross-chain balances used to be a nightmare. FinanceFlow turned a weekend chore into a two-click workflow.”',
    author: 'Devon Lane',
    role: 'Portfolio Manager',
    date: 'May 4, 2026',
    avatar: '/img/avt-user-8.jpg',
  },
];

export const CORE_VALUES: CoreValue[] = [
  {
    id: 'open-source',
    title: 'Open Source',
    description:
      'Emphasizing auditability and collaboration, we publish open verification tooling and security standards for the broader Web3 community.',
    icon: '/img/icon-open-source.svg',
  },
  {
    id: 'worldwide',
    title: 'Worldwide',
    description:
      'Offering borderless financial rails across 140+ countries, ensuring users everywhere enjoy equal access to digital markets.',
    icon: '/img/icon-worldwide.svg',
  },
  {
    id: 'transparent',
    title: 'Transparent',
    description:
      'Clear fee schedules, real-time proof-of-reserves attestations, and open communication that earn long-term trust.',
    icon: '/img/icon-transparent.svg',
  },
  {
    id: 'community-driven',
    title: 'Community Driven',
    description:
      'Every roadmap release is shaped directly by trader feedback, governance proposals, and active community testing.',
    icon: '/img/icon-community.svg',
  },
];

export const TIMELINE_MILESTONES: TimelineMilestone[] = [
  {
    year: '2014',
    title: 'The Foundation of FinanceFlow',
    description:
      'Established with a clear vision: strip away complexity from digital finance and empower anyone to participate securely in global markets.',
  },
  {
    year: '2016',
    title: 'Launching the Flagship Platform',
    description:
      'After two years of security engineering and liquidity partnerships, FinanceFlow debuted its first web trading and portfolio suite.',
  },
  {
    year: '2018',
    title: 'Mobile Expansion',
    description:
      'Launched native iOS and Android applications, putting real-time charting, instant transfers, and cold-storage protection into users’ pockets.',
  },
  {
    year: '2020',
    title: 'Global Recognition & Scale',
    description:
      'Surpassed one million verified accounts worldwide and received top industry honors for UX craftsmanship and zero-downtime reliability.',
  },
  {
    year: '2023',
    title: 'AI Analytics & Staking Engine',
    description:
      'Introduced intelligent portfolio risk insights, automated DCA strategies, and multi-chain staking rewards across 350+ supported tokens.',
  },
  {
    year: '2026',
    title: 'Next-Generation Unified Finance',
    description:
      'Expanding institutional-grade MPC custody, instant Layer 2 settlement, and real-time portfolio intelligence for the next wave of global adoption.',
  },
];

export const TEAM_MEMBERS: TeamMember[] = [
  {
    name: 'John Carter',
    role: 'CEO & Co-Founder',
    avatar: '/img/avt-ceo.jpg',
  },
  {
    name: 'Sophie Moore',
    role: 'Community Lead',
    avatar: '/img/avt-community-lead.jpg',
  },
  {
    name: 'Alex Turner',
    role: 'Head of Operations',
    avatar: '/img/avt-operations.jpg',
  },
];

export const PRICING_HIGHLIGHTS = [
  { icon: '/img/icon-send-and-receive.svg', label: 'Send & receive' },
  { icon: '/img/icon-trading-charts.svg', label: 'Trading Charts' },
  { icon: '/img/icon-wallet.svg', label: 'Secure Wallet' },
  { icon: '/img/icon-real-time-trading.svg', label: 'Real Time Trading' },
] as const;

export const PRICING_TIERS: PricingTier[] = [
  {
    id: 'basic',
    name: 'Basic',
    badge: 'Basic',
    monthlyPrice: 150,
    annualPrice: 120,
    description:
      'Essential portfolio tracking, instant swaps, and market insights tailored for everyday crypto investors.',
    features: [
      'Essential financial & portfolio tools',
      'Beginner-friendly market insights',
      'Access to real-time spot trading charts',
      'Weekly crypto research newsletter',
    ],
  },
  {
    id: 'pro',
    name: 'Pro',
    badge: 'Pro',
    monthlyPrice: 200,
    annualPrice: 160,
    popular: true,
    description:
      'Advanced on-chain analytics, automated strategies, and priority execution built for active traders.',
    features: [
      'Advanced multi-exchange analytics',
      'Automated DCA & rebalancing rules',
      'Reduced maker/taker trading fees',
      'Exclusive alpha reports & webinars',
    ],
  },
  {
    id: 'expert',
    name: 'Expert',
    badge: 'Expert',
    monthlyPrice: 320,
    annualPrice: 256,
    description:
      'Institutional-grade APIs, dedicated account advisory, and bespoke custody controls for power users.',
    features: [
      'Sub-second institutional market feeds',
      '1-on-1 portfolio strategy consultations',
      'Multi-sig treasury & tax suite',
      '24/7 dedicated priority concierge',
    ],
  },
];

export const FAQ_ITEMS: FaqItem[] = [
  {
    question: 'How can FinanceFlow help me manage my investments?',
    answer:
      'FinanceFlow brings real-time spot trading, multi-chain portfolio analytics, automated recurring buys, and daily staking rewards into one unified workspace so you can make confident decisions faster.',
  },
  {
    question: 'Can I access FinanceFlow on multiple devices?',
    answer:
      'Yes. Your watchlists, alerts, and encrypted portfolio sync instantaneously across web, desktop, iOS, and Android with hardware-backed session protection.',
  },
  {
    question: 'How secure is my data and crypto on FinanceFlow?',
    answer:
      'Security is engineered at every layer. We combine 256-bit TLS/AES encryption, multi-party computation (MPC) cold storage for the vast majority of funds, hardware security key support, and continuous third-party audits.',
  },
  {
    question: 'Can I cancel or change my plan at any time?',
    answer:
      'Absolutely. You can upgrade, downgrade, or cancel your Pro or Expert subscription anytime directly from billing settings with zero lock-in fees or cancellation penalties.',
  },
  {
    question: 'Does FinanceFlow offer a free trial period?',
    answer:
      'Yes! New accounts can explore our Pro analytics and automated portfolio tools free for 14 days before choosing a subscription tier.',
  },
];
