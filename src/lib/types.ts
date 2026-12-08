export type Category = 'fiat' | 'crypto'

export type FiatChannel = 'transfer' | 'card' | 'bank' | 'ussd'

export type CryptoRail = 'breet' | 'exchange' | 'wallet'

export type SessionStatus =
  | 'selecting'
  | 'awaiting_payment'
  | 'verifying_fiat'
  | 'pending'
  | 'partially_paid'
  | 'wrong_asset_recovered'
  | 'expired'
  | 'under_review'
  | 'completed'
  | 'declined'

export type RailId =
  | 'fiat_bank_transfer'
  | 'fiat_card'
  | 'fiat_pay_with_bank'
  | 'fiat_ussd'
  | 'pay_with_breet'
  | 'pay_with_exchange'
  | 'on_chain'

export type CurrencyCode = 'NGN' | 'GHS' | 'USD'

export type CardBrand = 'visa' | 'mastercard' | 'verve' | 'unknown'

export type AssetTicker = 'USDT' | 'USDC' | 'BTC' | 'ETH' | 'SOL'

export type ExchangeId = 'binance' | 'busha' | 'kucoin' | 'coinbase'

export type Mode = 'sandbox' | 'live'

export type Theme = 'light' | 'dark'

export type LogoKind = 'bag' | 'cloud' | 'plane'

export interface LineItem {
  label: string
  note?: string
  amount: number
}

export interface Merchant {
  id: string
  name: string
  shortName: string
  descriptor: string
  currency: CurrencyCode
  amount: number
  fee: number
  items: LineItem[]
  orderId: string
  customerEmail: string
  settleTo: string
  monogram: string
  logo: LogoKind
  accentFrom: string
  accentTo: string
  accentText: string
  usdRate: number
  storeHost: string
}

export interface Bank {
  id: string
  name: string
  short: string
  ussd: string
  color: string
}

export interface CryptoNetwork {
  id: string
  name: string
  chain: string
  eta: string
  address: string
  note?: string
  recommended?: boolean
}

export interface CryptoAsset {
  ticker: AssetTicker
  name: string
  networks: string[]
}

export interface Exchange {
  id: ExchangeId
  name: string
  tag: string
  accent: string
  accentText: string
  monogram: string
}

export interface TestCard {
  brand: CardBrand
  label: string
  number: string
  expiry: string
  cvv: string
  pin: string
}

export interface PartialState {
  received: number
  required: number
  shortfall: number
  unit: 'fiat' | 'crypto'
  graceDeadline: number
}

export interface WrongAssetState {
  receivedAmount: string
  receivedAsset: string
  expectedAsset: string
  network: string
  converted: string
}

export interface Receipt {
  method: string
  rail: RailId
  category: Category
  amount: string
  secondary?: string
  reference: string
  orderId: string
  settledTo: string
  email: string
  time: string
}

export interface WebhookEvent {
  id: string
  type: string
  at: number
  payload: Record<string, unknown>
  signature: string
}

export interface ToastMessage {
  id: number
  title: string
  description?: string
  tone?: 'default' | 'success' | 'error'
}

export interface SessionSnapshot {
  merchant: Merchant
  category: Category
  fiatChannel: FiatChannel
  cryptoRail: CryptoRail
  status: SessionStatus
  asset: AssetTicker
  networkId: string
  exchange: ExchangeId
  mode: Mode
  cardBrand: CardBrand
  accountNumber: string
  txHash: string
  kytRef: string | null
}
