import { useEffect, useRef, useState } from 'react'
import {
  ArrowLeftRight,
  Check,
  ChevronRight,
  Fingerprint,
  QrCode,
  ShieldCheck,
  Smartphone,
  TriangleAlert,
  Wallet,
} from 'lucide-react'
import type { CheckoutController } from '../lib/useCheckout'
import { CRYPTO_ASSETS, CRYPTO_NETWORKS, EXCHANGES } from '../lib/data'
import {
  cn,
  exactCrypto,
  formatCrypto,
  formatMoney,
  rateLabel,
} from '../lib/format'
import type { AssetTicker, CryptoRail, Exchange } from '../lib/types'
import { Countdown } from './Countdown'
import { CopyButton } from './CopyButton'
import { QRCode } from './QRCode'
import { Notice, SectionHead, SecureLine, Spinner } from './ui'

const RAILS: Array<{
  id: CryptoRail
  label: string
  short: string
  sub: string
  icon: typeof Wallet
}> = [
  { id: 'breet', label: 'Pay with Breet', short: 'Breet', sub: '0 gas', icon: Wallet },
  { id: 'exchange', label: 'Exchange Pay', short: 'Exchange', sub: 'No address', icon: ArrowLeftRight },
  { id: 'wallet', label: 'Crypto Wallet', short: 'Wallet', sub: 'Any chain', icon: QrCode },
]

const QR_LOGO: Record<AssetTicker, 'usdt' | 'usdc' | 'btc' | 'eth' | 'sol'> = {
  USDT: 'usdt',
  USDC: 'usdc',
  BTC: 'btc',
  ETH: 'eth',
  SOL: 'sol',
}

function CryptoRailTabs({ session }: { session: CheckoutController }) {
  return (
    <div
      role="tablist"
      aria-label="Crypto payment rails"
      className="grid grid-cols-3 border-b border-line"
    >
      {RAILS.map((rail) => {
        const active = session.cryptoRail === rail.id
        const Icon = rail.icon
        return (
          <button
            key={rail.id}
            type="button"
            role="tab"
            aria-selected={active}
            data-active={active}
            onClick={() => session.selectCryptoRail(rail.id)}
            className={cn(
              'rail-tab px-1 hover:text-ink',
              active ? 'text-ink' : 'text-muted',
            )}
          >
            <Icon size={16} strokeWidth={2} className={active ? 'text-brand' : 'text-faint'} />
            <span className="text-[11px] font-semibold leading-4 sm:text-[12px]">
              <span className="hidden sm:inline">{rail.label}</span>
              <span className="sm:hidden">{rail.short}</span>
            </span>
            <span className="hidden font-mono text-[11px] uppercase tracking-[0.08em] text-faint sm:block">
              {rail.sub}
            </span>
          </button>
        )
      })}
    </div>
  )
}

function AmountBlock({ session }: { session: CheckoutController }) {
  const { merchant, asset, cryptoAmount, remaining, category } = session
  return (
    <div className="rounded-[12px] border border-line bg-surface2 px-4 py-4">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="plate-label">Amount to pay</p>
          <p className="num mt-1.5 text-[26px] font-semibold leading-none tracking-[-0.03em] text-ink">
            {formatCrypto(cryptoAmount, asset)}
          </p>
          <p className="mt-1.5 text-[11px] text-faint">{rateLabel(merchant, asset)}</p>
        </div>
        <div className="text-right">
          <p className="plate-label">Rate locked</p>
          <Countdown seconds={remaining} size="sm" className="mt-1" />
          <p className="mt-1 font-mono text-[11px] uppercase tracking-[0.08em] text-faint">
            {category === 'crypto' ? '15 min quote' : ''}
          </p>
        </div>
      </div>
    </div>
  )
}

function BreetView({ session }: { session: CheckoutController }) {
  const { merchant, asset, cryptoAmount, complete } = session
  const [approving, setApproving] = useState(false)
  const timer = useRef<number | null>(null)

  useEffect(() => {
    return () => {
      if (timer.current) window.clearTimeout(timer.current)
    }
  }, [])

  const startApproval = () => {
    setApproving(true)
    timer.current = window.setTimeout(() => {
      complete('pay_with_breet', 'Breet balance')
    }, 1900)
  }

  if (approving) {
    return (
      <div className="animate-panel py-4 text-center">
        <div className="relative mx-auto flex h-20 w-20 items-center justify-center rounded-full border border-line bg-surface2 text-brand">
          <span className="absolute inset-0 animate-pingSoft rounded-full border border-brand" />
          <Fingerprint size={36} strokeWidth={1.6} />
        </div>
        <h2 className="mt-5 text-[19px] font-semibold tracking-[-0.02em] text-ink">Approve in Breet</h2>
        <p className="mx-auto mt-1.5 max-w-[30ch] text-[13px] leading-[1.6] text-muted">
          Confirm the payment of{' '}
          <span className="font-semibold text-ink">{formatCrypto(cryptoAmount, asset)}</span> from
          your Breet balance.
        </p>
        <div className="mt-5 inline-flex items-center gap-2 rounded-full border border-line bg-surface2 px-3 py-1.5 text-[12px] font-medium text-muted">
          <Spinner size={13} />
          Waiting for biometric confirmation
        </div>
        <button
          type="button"
          onClick={() => {
            if (timer.current) window.clearTimeout(timer.current)
            setApproving(false)
          }}
          className="mx-auto mt-5 block text-[12px] font-semibold text-muted hover:text-ink"
        >
          Cancel
        </button>
      </div>
    )
  }

  return (
    <div className="animate-panel">
      <SectionHead
        title="Pay from your Breet balance"
        description="Instant settlement with no gas fees and no network to choose. Confirm with biometrics in the app."
      />

      <div className="mt-4">
        <AmountBlock session={session} />
      </div>

      <div className="mt-4 flex flex-col items-center gap-4 rounded-[12px] border border-line bg-surface p-4 sm:flex-row sm:items-start">
        <QRCode
          value={`breet://pay/${merchant.orderId}?amount=${cryptoAmount}&asset=${asset}`}
          logo="breet"
          size={144}
          className="mx-auto sm:mx-0"
          label="Scan to pay with the Breet app"
        />
        <div className="min-w-0 flex-1">
          <p className="text-[11px] font-semibold text-muted">Scan or tap to open Breet</p>
          <ol className="mt-2.5 space-y-2.5">
            {[
              'Open the Breet app on your phone',
              'Tap Scan and point it at this code',
              'Confirm the payment with biometrics',
            ].map((step, index) => (
              <li key={step} className="flex items-start gap-2.5">
                <span className="mt-px flex h-5 w-5 shrink-0 items-center justify-center rounded-full border border-line bg-surface2 font-mono text-[11px] font-semibold text-muted">
                  {index + 1}
                </span>
                <span className="text-[12px] leading-[1.5] text-muted">{step}</span>
              </li>
            ))}
          </ol>
          <div className="mt-3 flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-[0.08em] text-faint">
            <ShieldCheck size={12} />
            Zero gas · settles instantly
          </div>
        </div>
      </div>

      <button type="button" onClick={startApproval} className="btn-primary mt-5">
        <Smartphone size={16} />
        Open Breet app to pay
      </button>

      <p className="mt-3 text-center text-[11px] text-faint">
        Scan with another device if you prefer
      </p>
    </div>
  )
}

function ExchangeTile({
  exchange,
  size = 38,
}: {
  exchange: Exchange
  size?: number
}) {
  return (
    <span
      aria-hidden="true"
      className="flex shrink-0 items-center justify-center rounded-[9px] text-[11px] font-bold tracking-[-0.02em]"
      style={{
        width: size,
        height: size,
        backgroundColor: exchange.accent,
        color: exchange.accentText,
      }}
    >
      {exchange.monogram}
    </span>
  )
}

function ExchangeView({ session }: { session: CheckoutController }) {
  const { merchant, exchange, asset, cryptoAmount, remaining, selectExchange, selectCryptoRail, startPending } =
    session
  const selected = EXCHANGES.find((item) => item.id === exchange) ?? EXCHANGES[0]
  const [approving, setApproving] = useState(false)
  const timer = useRef<number | null>(null)

  useEffect(() => {
    return () => {
      if (timer.current) window.clearTimeout(timer.current)
    }
  }, [])

  useEffect(() => {
    setApproving(false)
  }, [exchange, session.status])

  const isPicker = session.status === 'selecting'

  if (isPicker) {
    return (
      <div className="animate-panel">
        <SectionHead
          title="Choose your exchange"
          description="Pay from an exchange balance. Breet pre-fills the amount and the deposit address."
        />
        <div className="mt-4 grid grid-cols-2 gap-2">
          {EXCHANGES.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => selectExchange(item.id)}
              className="group flex flex-col items-start gap-3 rounded-[10px] border border-line bg-surface p-3 text-left transition-all duration-150 hover:border-lineStrong hover:bg-surface2"
            >
              <div className="flex w-full items-start justify-between">
                <ExchangeTile exchange={item} />
                <ChevronRight
                  size={15}
                  className="mt-1 text-faint transition-transform group-hover:translate-x-0.5"
                />
              </div>
              <div>
                <p className="text-[12.5px] font-semibold text-ink">{item.name}</p>
                <p className="mt-0.5 text-[12px] leading-[1.4] text-faint">{item.tag}</p>
              </div>
            </button>
          ))}
        </div>
        <SecureLine>Exchange approvals are verified off-chain by Breet</SecureLine>
      </div>
    )
  }

  return (
    <div className="animate-panel">
      <div className="flex items-center justify-between gap-3">
        <div className="flex min-w-0 items-center gap-2.5">
          <ExchangeTile exchange={selected} size={34} />
          <div className="min-w-0">
            <p className="truncate text-[14px] font-semibold text-ink">{selected.name}</p>
            <p className="text-[12px] text-faint">Amount pre-filled · no address to copy</p>
          </div>
        </div>
        <Countdown seconds={remaining} size="sm" />
      </div>

      <div className="mt-4 flex flex-col items-center gap-4 rounded-[12px] border border-line bg-surface2 p-4 sm:flex-row sm:items-center">
        <QRCode
          value={`${selected.id}://checkout/${merchant.orderId}?amount=${cryptoAmount}`}
          logo={selected.id}
          size={144}
          className="mx-auto bg-white sm:mx-0"
          label={`Scan to pay with ${selected.name}`}
        />
        <div className="min-w-0 flex-1">
          <p className="plate-label">Pay exactly</p>
          <p className="num mt-1 text-[22px] font-semibold tracking-[-0.02em] text-ink">
            {formatCrypto(cryptoAmount, asset)}
          </p>
          <p className="mt-1 text-[11px] text-faint">{rateLabel(merchant, asset)}</p>
          <div className="mt-3 rounded-[8px] border border-line bg-surface px-2.5 py-2">
            <p className="flex items-center gap-1.5 text-[12px] leading-[1.45] text-muted">
              <Check size={12} className="shrink-0 text-okText" strokeWidth={3} />
              Exact amount and network are set by Breet.
            </p>
          </div>
        </div>
      </div>

      <button
        type="button"
        disabled={approving}
        onClick={() => {
          setApproving(true)
          timer.current = window.setTimeout(() => {
            startPending('exchange', 'pay_with_exchange', `${selected.name} balance`)
          }, 1300)
        }}
        className="btn-primary mt-5"
      >
        {approving ? (
          <>
            <Spinner size={16} />
            Approve in {selected.name}
          </>
        ) : (
          `Pay with ${selected.name}`
        )}
      </button>

      <div className="mt-3 flex items-center justify-between">
        <button
          type="button"
          onClick={() => selectCryptoRail('exchange')}
          className="text-[12px] font-semibold text-link hover:underline"
        >
          Switch exchange
        </button>
        <p className="text-[12px] text-faint">No wallet address needed</p>
      </div>
    </div>
  )
}

function WalletView({ session }: { session: CheckoutController }) {
  const {
    merchant,
    asset,
    network,
    remaining,
    cryptoAmount,
    selectAsset,
    selectNetwork,
    startWalletDeposit,
    startPending,
  } = session
  const [continuing, setContinuing] = useState(false)
  const timer = useRef<number | null>(null)

  useEffect(() => {
    return () => {
      if (timer.current) window.clearTimeout(timer.current)
    }
  }, [])

  const assetConfig = CRYPTO_ASSETS.find((item) => item.ticker === asset) ?? CRYPTO_ASSETS[0]
  const networks = CRYPTO_NETWORKS.filter((item) => assetConfig.networks.includes(item.id))
  const isDeposit = session.status === 'awaiting_payment'

  if (isDeposit) {
    const exact = exactCrypto(cryptoAmount, asset)
    return (
      <div className="animate-panel">
        <div className="flex items-start justify-between gap-3">
          <div>
            <h2 className="text-[19px] font-semibold tracking-[-0.02em] text-ink">Send your deposit</h2>
            <p className="mt-1 text-[12.5px] text-muted">
              {asset} on {network.name} · {network.chain}
            </p>
          </div>
          <div className="text-right">
            <p className="plate-label">Quote expires</p>
            <Countdown seconds={remaining} size="sm" className="mt-0.5" />
          </div>
        </div>

        <Notice
          tone="warn"
          icon={<TriangleAlert size={15} />}
          title={`Send only ${asset} on the ${network.name} network`}
          className="mt-3.5"
        >
          Using another asset or network can delay settlement. Breet auto-recovers wrong-asset
          deposits where possible.
        </Notice>

        <div className="mt-3.5 rounded-[12px] border border-line bg-surface2 p-4">
          <div className="flex items-center justify-between gap-2">
            <p className="plate-label">Exact amount</p>
            <span className="font-mono text-[11px] uppercase tracking-[0.08em] text-faint">
              Send this value
            </span>
          </div>
          <div className="mt-1.5 flex flex-wrap items-center justify-between gap-2">
            <p className="mono num text-[20px] font-semibold tracking-[-0.01em] text-ink">
              {exact} <span className="text-[12px] text-muted">{asset}</span>
            </p>
            <CopyButton value={exact} label="Copy amount" />
          </div>
          <p className="mt-1.5 text-[12px] text-faint">
            ≈ {formatMoney(merchant.amount, merchant.currency)} at {rateLabel(merchant, asset)}
          </p>
        </div>

        <div className="mt-3.5 flex flex-col items-center gap-4 rounded-[12px] border border-line bg-surface p-4 sm:flex-row sm:items-start">
          <QRCode
            value={`${asset.toLowerCase()}:${network.address}?amount=${exact}`}
            logo={QR_LOGO[asset]}
            size={146}
            className="mx-auto sm:mx-0"
            label={`${asset} deposit address QR code`}
          />
          <div className="min-w-0 flex-1">
            <p className="plate-label">Deposit address</p>
            <div className="mt-1.5 rounded-[9px] border border-line bg-surface2 p-2.5">
              <p className="mono break-all text-[11px] leading-[1.65] tracking-tight text-ink">
                {network.address}
              </p>
              <div className="mt-2 flex items-center justify-between gap-2">
                <span className="font-mono text-[11px] uppercase tracking-[0.08em] text-faint">
                  {network.eta} · {network.name}
                </span>
                <CopyButton value={network.address} label="Copy address" />
              </div>
            </div>
            <div className="mt-3 flex items-center gap-2 text-[12px] text-faint">
              <ShieldCheck size={12} />
              Only send from a wallet you control
            </div>
          </div>
        </div>

        <div className="mt-3.5 rounded-[12px] border border-line bg-surface2 px-4 py-3">
          <div className="flex items-center gap-2">
            <span className="relative flex h-2 w-2">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-brand opacity-60" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-brand" />
            </span>
            <p className="text-[12px] font-medium text-muted">
              Listening for a transaction on {network.chain}…
            </p>
            <span className="mono ml-auto text-[11px] text-faint">{network.eta}</span>
          </div>
          <div className="relative mt-2.5 h-px overflow-hidden bg-line">
            <div className="absolute inset-y-0 w-1/3 animate-scan bg-brand" />
          </div>
        </div>

        <div className="mt-4 flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => startPending('chain', 'on_chain', `${asset} on ${network.name}`)}
            className="btn-secondary flex-1"
          >
            I&apos;ve sent the transfer
          </button>
          <button
            type="button"
            onClick={() => session.refreshSession()}
            className="text-[12px] font-semibold text-muted hover:text-ink"
          >
            Refresh quote
          </button>
        </div>

        <p className="mt-3 text-center text-[12px] text-faint">
          Payment is detected automatically. Keep this page open.
        </p>
      </div>
    )
  }

  return (
    <div className="animate-panel">
      <SectionHead
        title="Send crypto from your wallet"
        description="Pick the asset and network you’ll send from. Breet watches only the network you choose."
      />

      <div className="mt-4">
        <p className="mb-1.5 text-[11px] font-semibold text-muted">Asset</p>
        <div className="grid grid-cols-5 gap-1.5">
          {CRYPTO_ASSETS.map((item) => {
            const active = item.ticker === asset
            return (
              <button
                key={item.ticker}
                type="button"
                onClick={() => selectAsset(item.ticker)}
                aria-pressed={active}
                className={cn(
                  'rounded-[8px] border py-2 text-center transition-colors',
                  active
                    ? 'border-brand bg-brandSoft'
                    : 'border-line bg-surface hover:border-lineStrong hover:bg-surface2',
                )}
              >
                <span
                  className={cn(
                    'block text-[12px] font-bold',
                    active ? 'text-link' : 'text-ink',
                  )}
                >
                  {item.ticker}
                </span>
                <span className="mt-0.5 block truncate px-0.5 text-[11px] text-faint">
                  {item.name.split(' ')[0]}
                </span>
              </button>
            )
          })}
        </div>
      </div>

      <div className="mt-4">
        <div className="mb-1.5 flex items-center justify-between">
          <p className="text-[11px] font-semibold text-muted">Network</p>
          <p className="font-mono text-[11px] uppercase tracking-[0.08em] text-faint">Arrival estimate</p>
        </div>
        <div className="grid gap-1.5 sm:grid-cols-2">
          {networks.map((item) => {
            const active = item.id === network.id
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => selectNetwork(item.id)}
                aria-pressed={active}
                className={cn(
                  'relative rounded-[9px] border p-2.5 text-left transition-colors',
                  active
                    ? 'border-brand bg-brandSoft'
                    : 'border-line bg-surface hover:border-lineStrong hover:bg-surface2',
                )}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="truncate text-[12px] font-semibold text-ink">{item.name}</p>
                    <p className="mt-0.5 truncate text-[11px] text-faint">{item.chain}</p>
                  </div>
                  {active ? (
                    <span className="flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-brand text-white">
                      <Check size={10} strokeWidth={3.5} />
                    </span>
                  ) : null}
                </div>
                <div className="mt-1.5 flex items-center justify-between gap-1">
                  <span className="mono text-[11px] text-muted">{item.eta}</span>
                  {item.recommended ? (
                    <span className="rounded border border-line bg-surface px-1 py-px font-mono text-[11px] font-semibold uppercase tracking-[0.06em] text-okText">
                      Lowest fee
                    </span>
                  ) : null}
                </div>
              </button>
            )
          })}
        </div>
      </div>

      <button
        type="button"
        disabled={continuing}
        onClick={() => {
          setContinuing(true)
          timer.current = window.setTimeout(() => startWalletDeposit(), 650)
        }}
        className="btn-primary mt-5"
      >
        {continuing ? (
          <>
            <Spinner size={16} />
            Locking your rate
          </>
        ) : (
          'Continue to deposit address'
        )}
      </button>

      <SecureLine>Rate locks for 15 minutes · unused quotes expire automatically</SecureLine>
    </div>
  )
}

export function CryptoPanel({ session }: { session: CheckoutController }) {
  return (
    <div>
      <CryptoRailTabs session={session} />
      <div className="mt-6">
        {session.cryptoRail === 'breet' ? <BreetView session={session} /> : null}
        {session.cryptoRail === 'exchange' ? <ExchangeView session={session} /> : null}
        {session.cryptoRail === 'wallet' ? <WalletView session={session} /> : null}
      </div>
    </div>
  )
}
