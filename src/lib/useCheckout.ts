import { useCallback, useEffect, useRef, useState } from 'react'
import {
  CRYPTO_ASSETS,
  CRYPTO_NETWORKS,
  DEMO_OTP,
  MERCHANTS,
  SESSION_ID,
} from './data'
import {
  cryptoAmountFor,
  formatCrypto,
  formatMoney,
  makeId,
  randomHex,
  rateLabel,
} from './format'
import { useToast } from '../components/Toast'
import type {
  AssetTicker,
  CardBrand,
  Category,
  CryptoRail,
  ExchangeId,
  FiatChannel,
  Merchant,
  Mode,
  PartialState,
  RailId,
  Receipt,
  SessionSnapshot,
  SessionStatus,
  WebhookEvent,
  WrongAssetState,
} from './types'

const FIAT_WINDOW_SECONDS = 30 * 60
const CRYPTO_WINDOW_SECONDS = 15 * 60
const PARTIAL_WINDOW_SECONDS = 20 * 60

function newAccountNumber() {
  return `90${Array.from({ length: 8 }, () => Math.floor(Math.random() * 10)).join('')}`
}

function iso(timestamp: number) {
  return new Date(timestamp).toISOString()
}

function railForFiat(channel: FiatChannel): RailId {
  if (channel === 'card') return 'fiat_card'
  if (channel === 'bank') return 'fiat_pay_with_bank'
  if (channel === 'ussd') return 'fiat_ussd'
  return 'fiat_bank_transfer'
}

function railForCrypto(rail: CryptoRail): RailId {
  if (rail === 'breet') return 'pay_with_breet'
  if (rail === 'exchange') return 'pay_with_exchange'
  return 'on_chain'
}

export function useCheckout() {
  const { notify } = useToast()

  const [merchant, setMerchant] = useState<Merchant>(MERCHANTS[0])
  const [category, setCategory] = useState<Category>('fiat')
  const [fiatChannel, setFiatChannel] = useState<FiatChannel>('transfer')
  const [cryptoRail, setCryptoRail] = useState<CryptoRail>('breet')
  const [status, setStatus] = useState<SessionStatus>('awaiting_payment')
  const [asset, setAsset] = useState<AssetTicker>('USDT')
  const [networkId, setNetworkId] = useState('trc20')
  const [exchange, setExchange] = useState<ExchangeId>('binance')
  const [cardBrand, setCardBrand] = useState<CardBrand>('unknown')
  const [mode, setMode] = useState<Mode>('sandbox')
  const [embed, setEmbed] = useState(false)

  const [deadline, setDeadline] = useState<number>(() => Date.now() + FIAT_WINDOW_SECONDS * 1000)
  const [pausedAt, setPausedAt] = useState<number | null>(null)
  const [createdAt, setCreatedAt] = useState<number>(() => Date.now())
  const [accountNumber, setAccountNumber] = useState('9048219402')

  const [partial, setPartial] = useState<PartialState | null>(null)
  const [wrongAsset, setWrongAsset] = useState<WrongAssetState | null>(null)
  const [declineReason, setDeclineReason] = useState<string | null>(null)
  const [kytRef, setKytRef] = useState<string | null>(null)
  const [receipt, setReceipt] = useState<Receipt | null>(null)

  const [pending, setPending] = useState<{
    kind: 'chain' | 'exchange'
    rail: RailId
    method: string
    confirmations: number
    txHash: string
  } | null>(null)
  const [verifyMethod, setVerifyMethod] = useState('')
  const [activeRail, setActiveRail] = useState<RailId>('fiat_bank_transfer')

  const [events, setEvents] = useState<WebhookEvent[]>([])
  const [now, setNow] = useState(() => Date.now())

  const flowRef = useRef(0)
  const timersRef = useRef<number[]>([])
  const bootedRef = useRef(false)

  const network = CRYPTO_NETWORKS.find((item) => item.id === networkId) ?? CRYPTO_NETWORKS[0]
  const cryptoAmount = cryptoAmountFor(merchant, asset)
  const timerRunning =
    deadline > 0 &&
    pausedAt === null &&
    (status === 'awaiting_payment' || status === 'partially_paid')

  useEffect(() => {
    if (!timerRunning) return
    const id = window.setInterval(() => setNow(Date.now()), 1000)
    return () => window.clearInterval(id)
  }, [timerRunning])

  const remaining =
    deadline > 0
      ? Math.max(0, Math.ceil((deadline - (pausedAt ?? now)) / 1000))
      : null

  const stateRef = useRef<SessionSnapshot>({
    merchant,
    category,
    fiatChannel,
    cryptoRail,
    status,
    asset,
    networkId,
    exchange,
    mode,
    cardBrand,
    accountNumber,
    txHash: '',
    kytRef,
  })
  stateRef.current = {
    merchant,
    category,
    fiatChannel,
    cryptoRail,
    status,
    asset,
    networkId,
    exchange,
    mode,
    cardBrand,
    accountNumber,
    txHash: pending?.txHash ?? '',
    kytRef,
  }

  const clearTimers = useCallback(() => {
    timersRef.current.forEach((id) => window.clearTimeout(id))
    timersRef.current = []
  }, [])

  const later = useCallback((fn: () => void, ms: number) => {
    const id = window.setTimeout(fn, ms)
    timersRef.current.push(id)
  }, [])

  const newFlow = useCallback(() => {
    flowRef.current += 1
    clearTimers()
    return flowRef.current
  }, [clearTimers])

  const emit = useCallback(
    (
      type: string,
      extra: {
        status?: SessionStatus
        category?: Category
        rail?: RailId
        method?: string
        reference?: string
        reason?: string
        merchant?: Merchant
        txHash?: string
        meta?: Record<string, unknown>
      } = {},
    ) => {
      const snapshot = stateRef.current
      const currentMerchant = extra.merchant ?? snapshot.merchant
      const eventCategory =
        extra.category ??
        (extra.rail ? (extra.rail.startsWith('fiat') ? 'fiat' : 'crypto') : snapshot.category)
      const eventStatus = extra.status ?? snapshot.status
      const at = Date.now()
      const quoteSeconds = eventCategory === 'crypto' ? CRYPTO_WINDOW_SECONDS : FIAT_WINDOW_SECONDS
      const settled = eventStatus === 'completed'

      const payload: Record<string, unknown> = {
        id: SESSION_ID,
        object: 'checkout.session',
        livemode: snapshot.mode === 'live',
        status: eventStatus,
        payment_category: eventCategory,
        payment_rail: extra.rail ?? (eventCategory === 'fiat' ? railForFiat(snapshot.fiatChannel) : railForCrypto(snapshot.cryptoRail)),
        amount: currentMerchant.amount,
        currency: currentMerchant.currency,
        amount_settled: settled
          ? { value: currentMerchant.amount, currency: currentMerchant.currency }
          : null,
        merchant: {
          id: currentMerchant.id,
          name: currentMerchant.name,
          settlement_account: currentMerchant.settleTo,
        },
        customer: { email: currentMerchant.customerEmail },
        metadata: { order_id: currentMerchant.orderId },
        quote:
          eventCategory === 'crypto'
            ? {
                asset: snapshot.asset,
                network: network.name,
                rate: rateLabel(currentMerchant, snapshot.asset),
                locked_until: iso(deadline || at + quoteSeconds * 1000),
              }
            : null,
        payment_method: extra.method ?? null,
        reference: extra.reference ?? null,
        failure_reason: extra.reason ?? null,
        created_at: iso(createdAt),
        updated_at: iso(at),
        ...(extra.meta ?? {}),
      }

      const event: WebhookEvent = {
        id: makeId('evt'),
        type,
        at,
        payload,
        signature: `t=${Math.floor(at / 1000)},v1=${randomHex(64)}`,
      }
      setEvents((prev) => [event, ...prev].slice(0, 16))
    },
    [createdAt, deadline, network.name],
  )

  const buildReceipt = useCallback(
    (rail: RailId, method: string): Receipt => {
      const isFiat = rail.startsWith('fiat')
      const refPrefix: Record<string, string> = {
        fiat_bank_transfer: 'NIP',
        fiat_card: 'AUTH',
        fiat_pay_with_bank: 'NIP',
        fiat_ussd: 'USSD',
        pay_with_breet: 'BRT',
        pay_with_exchange: 'EXC',
        on_chain: 'TX',
      }
      const reference =
        rail === 'on_chain'
          ? `0x${randomHex(58)}`
          : `${refPrefix[rail] ?? 'REF'}-${randomHex(10).toUpperCase()}`

      return {
        method,
        rail,
        category: isFiat ? 'fiat' : 'crypto',
        amount: isFiat
          ? formatMoney(merchant.amount, merchant.currency)
          : formatCrypto(cryptoAmount, asset),
        secondary: isFiat
          ? `≈ ${formatCrypto(cryptoAmount, asset)}`
          : `≈ ${formatMoney(merchant.amount, merchant.currency)}`,
        reference,
        orderId: merchant.orderId,
        settledTo: merchant.settleTo,
        email: merchant.customerEmail,
        time: new Date().toLocaleString('en-GB', {
          day: '2-digit',
          month: 'short',
          year: 'numeric',
          hour: '2-digit',
          minute: '2-digit',
        }),
      }
    },
    [asset, cryptoAmount, merchant],
  )

  const complete = useCallback(
    (rail: RailId, method: string) => {
      clearTimers()
      const nextReceipt = buildReceipt(rail, method)
      setReceipt(nextReceipt)
      setStatus('completed')
      setPausedAt(Date.now())
      setPending(null)
      setPartial(null)
      setWrongAsset(null)
      setDeclineReason(null)
      setKytRef(null)
      setActiveRail(rail)
      emit('checkout.session.completed', {
        status: 'completed',
        rail,
        method,
        reference: nextReceipt.reference,
        meta: {
          amount_settled: {
            value: merchant.amount,
            currency: merchant.currency,
          },
          settlement_destination: merchant.settleTo,
        },
      })
      notify({
        title: 'Payment received',
        description: `${nextReceipt.amount} settled to ${merchant.shortName}.`,
        tone: 'success',
      })
    },
    [buildReceipt, clearTimers, emit, merchant, notify],
  )

  const verifyFiat = useCallback(
    (rail: RailId, method: string, delay = 2400) => {
      const flow = newFlow()
      setCategory('fiat')
      setActiveRail(rail)
      setVerifyMethod(method)
      setStatus('verifying_fiat')
      setPausedAt(Date.now())
      setDeclineReason(null)
      emit('checkout.session.verifying', { status: 'verifying_fiat', rail, method })
      later(() => {
        if (flowRef.current !== flow) return
        complete(rail, method)
      }, delay)
    },
    [complete, emit, later, newFlow],
  )

  const armFiatTimer = useCallback(
    (rail: RailId, method: string) => {
      newFlow()
      setActiveRail(rail)
      setStatus('awaiting_payment')
      setDeadline(Date.now() + FIAT_WINDOW_SECONDS * 1000)
      setPausedAt(null)
      emit('checkout.session.awaiting_payment', {
        status: 'awaiting_payment',
        rail,
        method,
      })
    },
    [emit, newFlow],
  )

  const armCryptoTimer = useCallback(
    (rail: RailId, method: string) => {
      newFlow()
      setActiveRail(rail)
      setStatus('awaiting_payment')
      setDeadline(Date.now() + CRYPTO_WINDOW_SECONDS * 1000)
      setPausedAt(null)
      emit('checkout.session.awaiting_payment', {
        status: 'awaiting_payment',
        rail,
        method,
      })
    },
    [emit, newFlow],
  )

  const selectCategory = useCallback(
    (next: Category) => {
      if (next === category) return
      newFlow()
      setCategory(next)
      setPartial(null)
      setWrongAsset(null)
      setDeclineReason(null)
      setKytRef(null)
      setReceipt(null)
      setPending(null)
      if (next === 'fiat') {
        setFiatChannel('transfer')
        setStatus('awaiting_payment')
        setDeadline(Date.now() + FIAT_WINDOW_SECONDS * 1000)
        setPausedAt(null)
        setActiveRail('fiat_bank_transfer')
        emit('checkout.session.awaiting_payment', {
          status: 'awaiting_payment',
          category: 'fiat',
          rail: 'fiat_bank_transfer',
          method: 'Dedicated virtual account',
        })
      } else {
        setStatus('selecting')
        setDeadline(0)
        setPausedAt(null)
        setCryptoRail('breet')
        armCryptoTimer('pay_with_breet', 'Breet balance')
      }
    },
    [armCryptoTimer, category, emit, newFlow],
  )

  const selectFiatChannel = useCallback(
    (channel: FiatChannel) => {
      newFlow()
      setCategory('fiat')
      setFiatChannel(channel)
      setPartial(null)
      setWrongAsset(null)
      setDeclineReason(null)
      setKytRef(null)
      setReceipt(null)
      setPending(null)
      if (channel === 'transfer') {
        setStatus('awaiting_payment')
        setDeadline(Date.now() + FIAT_WINDOW_SECONDS * 1000)
        setPausedAt(null)
        setActiveRail('fiat_bank_transfer')
        emit('checkout.session.awaiting_payment', {
          status: 'awaiting_payment',
          category: 'fiat',
          rail: 'fiat_bank_transfer',
          method: 'Dedicated virtual account',
        })
      } else {
        setStatus('selecting')
        setDeadline(0)
        setPausedAt(null)
        setActiveRail(railForFiat(channel))
      }
    },
    [emit, newFlow],
  )

  const selectCryptoRail = useCallback(
    (rail: CryptoRail) => {
      newFlow()
      setCategory('crypto')
      setCryptoRail(rail)
      setPartial(null)
      setWrongAsset(null)
      setDeclineReason(null)
      setKytRef(null)
      setReceipt(null)
      setPending(null)
      if (rail === 'breet') {
        armCryptoTimer('pay_with_breet', 'Breet balance')
      } else if (rail === 'exchange') {
        setStatus('selecting')
        setDeadline(0)
        setPausedAt(null)
        setActiveRail('pay_with_exchange')
      } else {
        setStatus('selecting')
        setDeadline(0)
        setPausedAt(null)
        setActiveRail('on_chain')
      }
    },
    [armCryptoTimer, newFlow],
  )

  const selectExchange = useCallback(
    (id: ExchangeId) => {
      setExchange(id)
      setStatus('awaiting_payment')
      setDeadline(Date.now() + CRYPTO_WINDOW_SECONDS * 1000)
      setPausedAt(null)
      setActiveRail('pay_with_exchange')
      emit('checkout.session.awaiting_payment', {
        status: 'awaiting_payment',
        category: 'crypto',
        rail: 'pay_with_exchange',
        method: 'Exchange checkout',
      })
    },
    [emit],
  )

  const selectAsset = useCallback(
    (nextAsset: AssetTicker) => {
      const next = CRYPTO_ASSETS.find((item) => item.ticker === nextAsset)
      if (!next) return
      setAsset(nextAsset)
      setNetworkId(next.networks[0])
      if (status === 'awaiting_payment') {
        setStatus('selecting')
        setDeadline(0)
        setPausedAt(null)
      }
    },
    [status],
  )

  const selectNetwork = useCallback((id: string) => {
    setNetworkId(id)
  }, [])

  const startWalletDeposit = useCallback(() => {
    newFlow()
    setStatus('awaiting_payment')
    setDeadline(Date.now() + CRYPTO_WINDOW_SECONDS * 1000)
    setPausedAt(null)
    setActiveRail('on_chain')
    emit('checkout.session.awaiting_payment', {
      status: 'awaiting_payment',
      category: 'crypto',
      rail: 'on_chain',
      method: `${asset} on ${network.name}`,
      meta: { deposit_address: network.address },
    })
  }, [asset, emit, network.address, network.name, newFlow])

  const startPending = useCallback(
    (kind: 'chain' | 'exchange', rail: RailId, method: string) => {
      const flow = newFlow()
      const txHash = `0x${randomHex(60)}`
      setCategory('crypto')
      setStatus('pending')
      setPausedAt(Date.now())
      setActiveRail(rail)
      setPending({ kind, rail, method, confirmations: kind === 'chain' ? 1 : 0, txHash })
      emit('checkout.session.pending', {
        status: 'pending',
        category: 'crypto',
        rail,
        method,
        txHash,
        meta: { confirmations: kind === 'chain' ? 1 : 0, confirmations_required: 19 },
      })

      if (kind === 'exchange') {
        later(() => {
          if (flowRef.current !== flow) return
          complete(rail, method)
        }, 3400)
        return
      }

      let count = 1
      const step = () => {
        if (flowRef.current !== flow) return
        count += 1
        setPending((prev) => (prev ? { ...prev, confirmations: count } : prev))
        if (count >= 19) {
          complete(rail, method)
        } else {
          later(step, 240)
        }
      }
      later(step, 420)
    },
    [complete, emit, later, newFlow],
  )

  const simulateDecline = useCallback(
    (reason = 'Insufficient funds') => {
      newFlow()
      setCategory('fiat')
      setFiatChannel('card')
      setStatus('declined')
      setPausedAt(Date.now())
      setDeclineReason(reason)
      setActiveRail('fiat_card')
      emit('checkout.session.failed', {
        status: 'declined',
        category: 'fiat',
        rail: 'fiat_card',
        method: 'Card authorization',
        reason,
      })
      notify({
        title: 'Card declined',
        description: reason,
        tone: 'error',
      })
    },
    [emit, newFlow, notify],
  )

  const simulatePartial = useCallback(
    (kind: 'fiat' | 'crypto') => {
      newFlow()
      setCategory(kind)
      if (kind === 'fiat') {
        setFiatChannel('transfer')
        setActiveRail('fiat_bank_transfer')
      } else {
        setCryptoRail('wallet')
        setActiveRail('on_chain')
      }
      const required = kind === 'fiat' ? merchant.amount : cryptoAmount
      const shortfall =
        kind === 'fiat'
          ? merchant.currency === 'NGN'
            ? 5000
            : merchant.currency === 'GHS'
              ? 50
              : 5
          : 1
      const graceDeadline = Date.now() + PARTIAL_WINDOW_SECONDS * 1000
      setPartial({
        received: required - shortfall,
        required,
        shortfall,
        unit: kind === 'fiat' ? 'fiat' : 'crypto',
        graceDeadline,
      })
      setStatus('partially_paid')
      setDeadline(graceDeadline)
      setPausedAt(null)
      setReceipt(null)
      emit('checkout.session.partially_paid', {
        status: 'partially_paid',
        category: kind,
        rail: kind === 'fiat' ? 'fiat_bank_transfer' : 'on_chain',
        method: kind === 'fiat' ? 'Bank transfer' : `${asset} on ${network.name}`,
        meta: { amount_received: required - shortfall, amount_short: shortfall },
      })
    },
    [asset, cryptoAmount, emit, merchant.amount, merchant.currency, network.name, newFlow],
  )

  const simulateWrongAsset = useCallback(() => {
    newFlow()
    setCategory('crypto')
    setCryptoRail('wallet')
    setAsset('USDT')
    setNetworkId('base')
    setStatus('wrong_asset_recovered')
    setPausedAt(Date.now())
    setActiveRail('on_chain')
    setPartial(null)
    const converted = formatCrypto(cryptoAmount, 'USDT')
    setWrongAsset({
      receivedAmount: formatCrypto(cryptoAmount, 'USDC'),
      receivedAsset: 'USDC',
      expectedAsset: 'USDT',
      network: 'Base',
      converted,
    })
    setReceipt(buildReceipt('on_chain', 'USDC on Base · auto-converted'))
    emit('checkout.session.wrong_asset_recovered', {
      status: 'wrong_asset_recovered',
      category: 'crypto',
      rail: 'on_chain',
      method: 'USDC on Base',
      meta: {
        isWrongAssetDeposit: true,
        received_asset: 'USDC',
        expected_asset: 'USDT',
        network: 'base',
        auto_recovered: true,
      },
    })
    emit('checkout.session.completed', {
      status: 'completed',
      category: 'crypto',
      rail: 'on_chain',
      method: 'USDC on Base · auto-converted',
      meta: { isWrongAssetDeposit: true, auto_recovered: true },
    })
    notify({
      title: 'Wrong asset recovered',
      description: `${formatCrypto(cryptoAmount, 'USDC')} was converted and settled automatically.`,
      tone: 'success',
    })
  }, [buildReceipt, cryptoAmount, emit, newFlow, notify])

  const simulateUnderReview = useCallback(() => {
    newFlow()
    const reference = `KYT-${randomHex(4).toUpperCase()}-${randomHex(4).toUpperCase()}`
    setCategory('crypto')
    setCryptoRail('wallet')
    setStatus('under_review')
    setPausedAt(Date.now())
    setKytRef(reference)
    setActiveRail('on_chain')
    emit('checkout.session.under_review', {
      status: 'under_review',
      category: 'crypto',
      rail: 'on_chain',
      method: `${asset} on ${network.name}`,
      meta: {
        kyt_reference: reference,
        sub_status: 'under_review',
        passAMLCheck: false,
      },
    })
  }, [asset, emit, network.name, newFlow])

  const expireSession = useCallback(
    (kind?: 'fiat' | 'crypto') => {
      newFlow()
      const rail =
        kind === 'crypto' ? 'on_chain' : kind === 'fiat' ? 'fiat_bank_transfer' : activeRail
      if (kind === 'crypto') {
        setCategory('crypto')
        setCryptoRail('wallet')
      }
      if (kind === 'fiat') {
        setCategory('fiat')
        setFiatChannel('transfer')
      }
      setActiveRail(rail)
      setStatus('expired')
      setPausedAt(Date.now())
      emit('checkout.session.expired', {
        status: 'expired',
        category: kind,
        rail,
        method: 'Session expired',
      })
    },
    [activeRail, emit, newFlow],
  )

  useEffect(() => {
    if (!deadline) return
    if (status !== 'awaiting_payment' && status !== 'partially_paid') return
    if (pausedAt !== null) return
    if (now < deadline) return
    expireSession()
  }, [deadline, expireSession, now, pausedAt, status])

  const refreshSession = useCallback(() => {
    newFlow()
    setStatus('awaiting_payment')
    setPartial(null)
    setWrongAsset(null)
    setDeclineReason(null)
    setKytRef(null)
    setReceipt(null)
    setPausedAt(null)
    const seconds = category === 'fiat' ? FIAT_WINDOW_SECONDS : CRYPTO_WINDOW_SECONDS
    setDeadline(Date.now() + seconds * 1000)
    if (category === 'fiat') {
      setAccountNumber(newAccountNumber())
    }
    emit('checkout.session.awaiting_payment', {
      status: 'awaiting_payment',
      rail: activeRail,
      method: 'Refreshed quote',
      meta: { refreshed: true },
    })
    notify({
      title: category === 'fiat' ? 'New account generated' : 'Rate refreshed',
      description:
        category === 'fiat'
          ? 'Transfer to the new account details shown.'
          : 'A fresh 15-minute quote is locked to this order.',
    })
  }, [activeRail, category, emit, newFlow, notify])

  const completeCurrent = useCallback(() => {
    const rail = activeRail
    const method =
      rail === 'fiat_bank_transfer'
        ? 'Bank transfer'
        : rail === 'fiat_card'
          ? 'Verve card •••• 4821'
          : rail === 'fiat_pay_with_bank'
            ? 'Bank account debit'
            : rail === 'fiat_ussd'
              ? 'GTBank USSD *737#'
              : rail === 'pay_with_breet'
                ? 'Breet balance'
                : rail === 'pay_with_exchange'
                  ? 'Binance Pay'
                  : `${asset} on ${network.name}`
    complete(rail, method)
  }, [activeRail, asset, complete, network.name])

  const viewReceipt = useCallback(() => {
    if (!receipt) return
    setStatus('completed')
    setPausedAt(Date.now())
  }, [receipt])

  const simulateFiatReceived = useCallback(() => {
    setCategory('fiat')
    setFiatChannel('transfer')
    verifyFiat('fiat_bank_transfer', 'NIP bank transfer', 1800)
  }, [verifyFiat])

  const resetSession = useCallback(
    (nextMerchant?: Merchant) => {
      const target = nextMerchant ?? merchant
      newFlow()
      setMerchant(target)
      setCategory('fiat')
      setFiatChannel('transfer')
      setCryptoRail('breet')
      setAsset('USDT')
      setNetworkId('trc20')
      setExchange('binance')
      setCardBrand('unknown')
      setStatus('awaiting_payment')
      setDeadline(Date.now() + FIAT_WINDOW_SECONDS * 1000)
      setPausedAt(null)
      setCreatedAt(Date.now())
      setAccountNumber('9048219402')
      setPartial(null)
      setWrongAsset(null)
      setDeclineReason(null)
      setKytRef(null)
      setReceipt(null)
      setPending(null)
      setVerifyMethod('')
      setActiveRail('fiat_bank_transfer')
      setEvents([])
      emit('checkout.session.created', {
        status: 'awaiting_payment',
        category: 'fiat',
        rail: 'fiat_bank_transfer',
        method: 'Dedicated virtual account',
        merchant: target,
      })
      emit('checkout.session.awaiting_payment', {
        status: 'awaiting_payment',
        category: 'fiat',
        rail: 'fiat_bank_transfer',
        method: 'Dedicated virtual account',
        merchant: target,
      })
    },
    [emit, merchant, newFlow],
  )

  useEffect(() => {
    if (bootedRef.current) return
    bootedRef.current = true
    emit('checkout.session.created', {
      status: 'awaiting_payment',
      category: 'fiat',
      rail: 'fiat_bank_transfer',
      method: 'Dedicated virtual account',
    })
    emit('checkout.session.awaiting_payment', {
      status: 'awaiting_payment',
      category: 'fiat',
      rail: 'fiat_bank_transfer',
      method: 'Dedicated virtual account',
    })
  }, [emit])

  return {
    merchant,
    category,
    fiatChannel,
    cryptoRail,
    status,
    asset,
    network,
    networkId,
    exchange,
    cardBrand,
    mode,
    embed,
    deadline,
    remaining,
    paused: pausedAt !== null,
    accountNumber,
    partial,
    wrongAsset,
    declineReason,
    kytRef,
    receipt,
    pending,
    verifyMethod,
    activeRail,
    events,
    cryptoAmount,
    otp: DEMO_OTP,
    setCardBrand,
    setMode,
    setEmbed,
    selectCategory,
    selectFiatChannel,
    selectCryptoRail,
    selectExchange,
    selectAsset,
    selectNetwork,
    startWalletDeposit,
    startPending,
    verifyFiat,
    armFiatTimer,
    armCryptoTimer,
    simulateDecline,
    simulatePartial,
    simulateWrongAsset,
    simulateUnderReview,
    expireSession,
    refreshSession,
    completeCurrent,
    complete,
    viewReceipt,
    simulateFiatReceived,
    resetSession,
  }
}

export type CheckoutController = ReturnType<typeof useCheckout>
