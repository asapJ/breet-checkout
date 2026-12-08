import type {
  Bank,
  CryptoAsset,
  CryptoNetwork,
  Exchange,
  Merchant,
  TestCard,
} from './types'

export const SESSION_ID = 'cs_live_01JFK9X2M4P8Q7R'

export const MERCHANTS: Merchant[] = [
  {
    id: 'mch_lagos_luxe',
    name: 'Lagos Luxe',
    shortName: 'Lagos Luxe',
    descriptor: 'Premium audio & lifestyle',
    currency: 'NGN',
    amount: 150000,
    fee: 2250,
    items: [
      {
        label: 'Wireless noise-cancelling headphones',
        note: 'Matte black · 1 unit',
        amount: 147750,
      },
    ],
    orderId: 'ORD-2026-88412',
    customerEmail: 'ada@example.com',
    settleTo: 'GTBank •••• 4021',
    monogram: 'LL',
    logo: 'bag',
    accentFrom: '#f0d491',
    accentTo: '#b58a37',
    accentText: '#231a05',
    usdRate: 1585,
    storeHost: 'lagosluxe.ng',
  },
  {
    id: 'mch_accra_cloud',
    name: 'Accra Cloud',
    shortName: 'Accra Cloud',
    descriptor: 'Infrastructure for African teams',
    currency: 'GHS',
    amount: 1850,
    fee: 50,
    items: [
      {
        label: 'Team plan · 12 seats',
        note: 'Billed monthly',
        amount: 1800,
      },
    ],
    orderId: 'ORD-2026-88419',
    customerEmail: 'ada@example.com',
    settleTo: 'Fidelity Bank GHS •••• 8820',
    monogram: 'AC',
    logo: 'cloud',
    accentFrom: '#8ef0d2',
    accentTo: '#16a085',
    accentText: '#03231c',
    usdRate: 15.4,
    storeHost: 'accracloud.com',
  },
  {
    id: 'mch_pan_african',
    name: 'Pan-African Travel',
    shortName: 'Pan-African',
    descriptor: 'Flights across the continent',
    currency: 'USD',
    amount: 240,
    fee: 8,
    items: [
      {
        label: 'Lagos → Nairobi · Economy',
        note: '1 adult · 14 Mar 2027',
        amount: 232,
      },
    ],
    orderId: 'ORD-2026-88427',
    customerEmail: 'ada@example.com',
    settleTo: 'Breet USD wallet',
    monogram: 'PT',
    logo: 'plane',
    accentFrom: '#ffb59a',
    accentTo: '#e0603a',
    accentText: '#2a0d05',
    usdRate: 1,
    storeHost: 'panafricantravel.co',
  },
]

export const FIAT_BANKS: Bank[] = [
  { id: 'gtbank', name: 'GTBank', short: 'GTB', ussd: '*737#', color: '#E85D04' },
  { id: 'access', name: 'Access Bank', short: 'ACC', ussd: '*901#', color: '#0066B3' },
  { id: 'zenith', name: 'Zenith Bank', short: 'ZEN', ussd: '*966#', color: '#E31E24' },
  { id: 'firstbank', name: 'First Bank', short: 'FBN', ussd: '*894#', color: '#003B71' },
  { id: 'uba', name: 'UBA', short: 'UBA', ussd: '*919#', color: '#D71920' },
  { id: 'kuda', name: 'Kuda', short: 'KUD', ussd: '*557#', color: '#40196D' },
  { id: 'opay', name: 'OPay', short: 'OPY', ussd: '*955#', color: '#1D9E4F' },
  { id: 'palmpay', name: 'PalmPay', short: 'PMP', ussd: '*861#', color: '#7B2FF2' },
]

export const USSD_BANKS: Bank[] = [
  { id: 'gtbank', name: 'GTBank', short: 'GTB', ussd: '*737#', color: '#E85D04' },
  { id: 'access', name: 'Access Bank', short: 'ACC', ussd: '*901#', color: '#0066B3' },
  { id: 'zenith', name: 'Zenith Bank', short: 'ZEN', ussd: '*966#', color: '#E31E24' },
  { id: 'uba', name: 'UBA', short: 'UBA', ussd: '*919#', color: '#D71920' },
  { id: 'firstbank', name: 'First Bank', short: 'FBN', ussd: '*894#', color: '#003B71' },
  { id: 'fidelity', name: 'Fidelity Bank', short: 'FID', ussd: '*770#', color: '#0B6E4F' },
  { id: 'stanbic', name: 'Stanbic IBTC', short: 'SIB', ussd: '*909#', color: '#0033A0' },
]

export const CRYPTO_NETWORKS: CryptoNetwork[] = [
  {
    id: 'trc20',
    name: 'TRC-20',
    chain: 'Tron',
    eta: '~1 min',
    address: 'TXk8Jd92mR7dPqW4vL9nB3xYz7K9Vp2Brt',
  },
  {
    id: 'solana',
    name: 'Solana',
    chain: 'Solana',
    eta: '~15 secs',
    address: '7xKXtg2CW87d97TXJSDpbD5jBkheTqA83TZRuJosgAsU',
    recommended: true,
    note: 'Lowest fee',
  },
  {
    id: 'bep20',
    name: 'BEP-20',
    chain: 'BNB Smart Chain',
    eta: '~30 secs',
    address: '0x84A9c3E9b7104F22d8C91aE67B05a2194c8e3F1d',
  },
  {
    id: 'base',
    name: 'Base',
    chain: 'Base',
    eta: '~15 secs',
    address: '0x84A9c3E9b7104F22d8C91aE67B05a2194c8e3F1d',
  },
  {
    id: 'erc20',
    name: 'ERC-20',
    chain: 'Ethereum',
    eta: '~2 mins',
    address: '0x84A9c3E9b7104F22d8C91aE67B05a2194c8e3F1d',
  },
  {
    id: 'polygon',
    name: 'Polygon',
    chain: 'Polygon',
    eta: '~30 secs',
    address: '0x84A9c3E9b7104F22d8C91aE67B05a2194c8e3F1d',
  },
  {
    id: 'bitcoin',
    name: 'Bitcoin',
    chain: 'Bitcoin',
    eta: '~10 mins',
    address: 'bc1qxy2kgdygjrsqtzq2n0yrf2493p83kkfjhx0wlh',
  },
]

export const CRYPTO_ASSETS: CryptoAsset[] = [
  {
    ticker: 'USDT',
    name: 'Tether USD',
    networks: ['trc20', 'solana', 'bep20', 'base', 'erc20', 'polygon'],
  },
  {
    ticker: 'USDC',
    name: 'USD Coin',
    networks: ['solana', 'base', 'erc20', 'polygon', 'bep20'],
  },
  { ticker: 'BTC', name: 'Bitcoin', networks: ['bitcoin'] },
  { ticker: 'ETH', name: 'Ether', networks: ['erc20', 'base', 'polygon'] },
  { ticker: 'SOL', name: 'Solana', networks: ['solana'] },
]

export const USD_PRICES: Record<string, number> = {
  USDT: 1,
  USDC: 1,
  BTC: 96400,
  ETH: 3420,
  SOL: 215,
}

export const EXCHANGES: Exchange[] = [
  {
    id: 'binance',
    name: 'Binance Pay',
    tag: 'Global · instant off-chain',
    accent: '#F0B90B',
    accentText: '#201a02',
    monogram: 'BN',
  },
  {
    id: 'busha',
    name: 'Busha',
    tag: 'Nigeria & Africa · fast local',
    accent: '#5B5BF7',
    accentText: '#ffffff',
    monogram: 'BU',
  },
  {
    id: 'kucoin',
    name: 'KuCoin Pay',
    tag: 'Global · zero gas',
    accent: '#24AE8F',
    accentText: '#ffffff',
    monogram: 'KC',
  },
  {
    id: 'coinbase',
    name: 'Coinbase',
    tag: 'OAuth · details pre-filled',
    accent: '#0052FF',
    accentText: '#ffffff',
    monogram: 'CB',
  },
]

export const TEST_CARDS: TestCard[] = [
  {
    brand: 'verve',
    label: 'Verve',
    number: '5061050029484821',
    expiry: '09/29',
    cvv: '482',
    pin: '1234',
  },
  {
    brand: 'mastercard',
    label: 'Mastercard',
    number: '5399834410298834',
    expiry: '04/28',
    cvv: '834',
    pin: '1234',
  },
  {
    brand: 'visa',
    label: 'Visa',
    number: '4187450088211094',
    expiry: '11/27',
    cvv: '094',
    pin: '1234',
  },
]

export const DEMO_OTP = '123456'
export const DEMO_ACCOUNT_NUMBER = '0123456789'
export const DEMO_ACCOUNT_NAME = 'ADA OBI'
