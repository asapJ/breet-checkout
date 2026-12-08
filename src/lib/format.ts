import { USD_PRICES } from './data'
import type { AssetTicker, CardBrand, CurrencyCode, Merchant } from './types'

export function cn(...parts: Array<string | false | null | undefined>) {
  return parts.filter(Boolean).join(' ')
}

export const CURRENCY_SYMBOL: Record<CurrencyCode, string> = {
  NGN: '₦',
  GHS: 'GH₵',
  USD: '$',
}

export function formatMoney(amount: number, currency: CurrencyCode) {
  return `${CURRENCY_SYMBOL[currency]}${amount.toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`
}

export function moneyParts(amount: number, currency: CurrencyCode) {
  const [whole, fraction] = amount
    .toLocaleString('en-US', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    })
    .split('.')
  return { symbol: CURRENCY_SYMBOL[currency], whole, fraction }
}

const CRYPTO_DP: Record<AssetTicker, number> = {
  USDT: 2,
  USDC: 2,
  BTC: 8,
  ETH: 6,
  SOL: 4,
}

export function formatCrypto(amount: number, ticker: AssetTicker, dp?: number) {
  const places = dp ?? CRYPTO_DP[ticker]
  return `${amount.toLocaleString('en-US', {
    minimumFractionDigits: places,
    maximumFractionDigits: places,
  })} ${ticker}`
}

export function exactCrypto(amount: number, ticker: AssetTicker) {
  const places = ticker === 'BTC' ? 8 : 6
  return amount.toFixed(places)
}

export function cryptoAmountFor(merchant: Merchant, asset: AssetTicker) {
  const usdValue = merchant.amount / merchant.usdRate
  const price = USD_PRICES[asset] ?? 1
  return usdValue / price
}

export function rateLabel(merchant: Merchant, asset: AssetTicker) {
  if (asset === 'USDT' || asset === 'USDC') {
    return `1 ${asset} = ${formatMoney(merchant.usdRate, merchant.currency)}`
  }
  const price = USD_PRICES[asset] ?? 1
  return `1 ${asset} = $${price.toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`
}

export function detectBrand(input: string): CardBrand {
  const digits = input.replace(/\D/g, '')
  if (/^(5061|5062|5078|5079|6500|6501|6502)/.test(digits)) return 'verve'
  if (/^4/.test(digits)) return 'visa'
  if (/^(5[1-5]|2[2-7])/.test(digits)) return 'mastercard'
  return 'unknown'
}

export function formatCardNumber(input: string) {
  const digits = input.replace(/\D/g, '').slice(0, 19)
  return digits.replace(/(\d{4})(?=\d)/g, '$1 ').trim()
}

export function formatExpiry(input: string) {
  const digits = input.replace(/\D/g, '').slice(0, 4)
  if (digits.length <= 2) return digits
  return `${digits.slice(0, 2)}/${digits.slice(2)}`
}

export function formatCountdown(totalSeconds: number) {
  const safe = Math.max(0, Math.floor(totalSeconds))
  const minutes = Math.floor(safe / 60)
  const seconds = safe % 60
  return `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`
}

export function hashString(input: string) {
  let hash = 2166136261
  for (let i = 0; i < input.length; i += 1) {
    hash ^= input.charCodeAt(i)
    hash = Math.imul(hash, 16777619)
  }
  return hash >>> 0
}

export function mulberry32(seed: number) {
  let state = seed >>> 0
  return () => {
    state = (state + 0x6d2b79f5) | 0
    let t = Math.imul(state ^ (state >>> 15), 1 | state)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

export function randomHex(length: number) {
  const chars = '0123456789abcdef'
  let out = ''
  for (let i = 0; i < length; i += 1) {
    out += chars[Math.floor(Math.random() * chars.length)]
  }
  return out
}

export function makeId(prefix: string) {
  return `${prefix}_${randomHex(20)}`
}

export function maskAddress(address: string) {
  if (address.length < 14) return address
  return `${address.slice(0, 6)}••••••${address.slice(-6)}`
}

export function maskAccount(account: string) {
  return `•••• •••• ${account.slice(-4)}`
}

export function emailName(email: string) {
  const raw = email.split('@')[0] ?? 'there'
  return raw.charAt(0).toUpperCase() + raw.slice(1)
}

export function formatClock(timestamp: number) {
  return new Date(timestamp).toLocaleTimeString('en-GB', {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  })
}

export function digitsOnly(value: string) {
  return value.replace(/\D/g, '')
}
