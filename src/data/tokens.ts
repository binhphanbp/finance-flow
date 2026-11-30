export interface TokenItem {
  id: string;
  name: string;
  symbol: string;
  category: 'Layer 1' | 'Payments' | 'DeFi';
  description: string;
  price: number;
  change24h: number;
  marketCap: number;
  volume24h: number;
  website: string;
  icon?: string;
  accentColor: string;
  sparkline: number[];
}

export const TOKENS: TokenItem[] = [
  {
    id: 'bitcoin',
    name: 'Bitcoin',
    symbol: 'BTC',
    category: 'Layer 1',
    description:
      'The original decentralized peer-to-peer digital currency and global store of value secured by proof-of-work.',
    price: 96420.5,
    change24h: 3.42,
    marketCap: 1908450000000,
    volume24h: 44820910400,
    website: 'https://bitcoin.org',
    icon: '/img/icon-bitcoin.svg',
    accentColor: '#F7931A',
    sparkline: [89, 91, 90, 93, 94, 93.5, 96.4],
  },
  {
    id: 'ethereum',
    name: 'Ethereum',
    symbol: 'ETH',
    category: 'Layer 1',
    description:
      'Leading programmable smart-contract blockchain powering decentralized finance, rollups, and tokenized assets.',
    price: 3485.2,
    change24h: 4.86,
    marketCap: 419680000000,
    volume24h: 22190450200,
    website: 'https://ethereum.org',
    icon: '/img/icon-ethereum.svg',
    accentColor: '#627EEA',
    sparkline: [3210, 3260, 3240, 3310, 3380, 3420, 3485],
  },
  {
    id: 'litecoin',
    name: 'Litecoin',
    symbol: 'LTC',
    category: 'Payments',
    description:
      'Fast, low-fee peer-to-peer digital payment network engineered for everyday global crypto settlements.',
    price: 112.45,
    change24h: 1.74,
    marketCap: 8462000000,
    volume24h: 982410300,
    website: 'https://litecoin.org',
    icon: '/img/icon-litecoin.svg',
    accentColor: '#345D9D',
    sparkline: [108, 109, 107.5, 110, 111.2, 110.8, 112.4],
  },
  {
    id: 'tron',
    name: 'TRON',
    symbol: 'TRX',
    category: 'Payments',
    description:
      'High-throughput decentralized network widely adopted for near-instant, ultra-low-cost stablecoin transfers.',
    price: 0.248,
    change24h: -0.84,
    marketCap: 21410000000,
    volume24h: 1340520000,
    website: 'https://tron.network',
    icon: '/img/icon-tron.svg',
    accentColor: '#EF0027',
    sparkline: [0.256, 0.254, 0.252, 0.253, 0.25, 0.249, 0.248],
  },
  {
    id: 'solana',
    name: 'Solana',
    symbol: 'SOL',
    category: 'Layer 1',
    description:
      'High-speed Layer 1 blockchain built for sub-second finality, scalable consumer apps, and on-chain order books.',
    price: 214.8,
    change24h: 6.15,
    marketCap: 102450000000,
    volume24h: 5890300100,
    website: 'https://solana.com',
    accentColor: '#14F195',
    sparkline: [196, 200, 199, 205, 208, 211, 214.8],
  },
  {
    id: 'chainlink',
    name: 'Chainlink',
    symbol: 'LINK',
    category: 'DeFi',
    description:
      'Industry-standard decentralized oracle and cross-chain interoperability network connecting smart contracts to real-world data.',
    price: 24.35,
    change24h: 2.91,
    marketCap: 15290000000,
    volume24h: 894120500,
    website: 'https://chain.link',
    accentColor: '#375BD2',
    sparkline: [22.8, 23.1, 23.0, 23.6, 23.9, 24.0, 24.35],
  },
];
