import { useEffect, useMemo, useState, type ReactNode } from 'react'
import {
  BadgeCheck,
  CircleAlert,
  Clock,
  Pause,
  Play,
  RotateCcw,
  ShieldAlert,
  ShieldCheck,
  TriangleAlert,
  XCircle,
} from 'lucide-react'
import type { CheckoutController } from '../lib/useCheckout'
import {
  cn,
  formatCrypto,
  formatMoney,
  maskAccount,
  maskAddress,
} from '../lib/format'
import { Countdown } from './Countdown'
import { CopyButton } from './CopyButton'
import { CheckBurst, KeyValue, Notice, Spinner } from './ui'
import { useToast } from './Toast'

type Tone = 'ok' | 'warn' | 'bad' | 'info' | 'neutral'

const TONE_BOX: Record<Tone, string> = {
  ok: 'border-line bg-okSoft text-okText',
  warn: 'border-line bg-warnSoft text-warnText',
  bad: 'border-line bg-badSoft text-badText',
  info: 'border-line bg-brandSoft text-link',
  neutral: 'border-line bg-surface2 text-muted',
}

function StateHead({
  icon,
  tone = 'neutral',
  title,
  children,
}: {
  icon: ReactNode
  tone?: Tone
  title: string
  children?: ReactNode
}) {
  return (
    <>
      <div
        className={cn(
          'flex h-10 w-10 items-center justify-center rounded-[10px] border',
          TONE_BOX[tone],
        )}
      >
        {icon}
      </div>
      <h2 className="mt-4 text-[22px] font-semibold leading-[1.25] tracking-[-0.03em] text-ink">
        {title}
      </h2>
      {children ? (
        <p className="mt-2 text-[13px] leading-[1.6] text-muted">{children}</p>
      ) : null}
    </>
  )
}

function VerifyingView({ session }: { session: CheckoutController }) {
  const { activeRail, verifyMethod, merchant, fiatChannel } = session
  const steps = useMemo(() => {
    if (activeRail === 'fiat_card')
      return ['Contacting your bank', 'Verifying 3-D Secure', 'Settling to the merchant']
    if (activeRail === 'fiat_pay_with_bank')
      return ['Requesting bank authorization', 'Debit approved', 'Settling to the merchant']
    if (activeRail === 'fiat_ussd')
      return ['Waiting for USSD confirmation', 'Payment received', 'Settling to the merchant']
    return ['Checking for your transfer', 'Transfer received via NIP', 'Confirming settlement']
  }, [activeRail])

  const [step, setStep] = useState(0)

  useEffect(() => {
    const id = window.setInterval(() => {
      setStep((current) => Math.min(current + 1, steps.length - 1))
    }, 850)
    return () => window.clearInterval(id)
  }, [steps.length])

  return (
    <div className="animate-panel">
      <div className="flex items-center gap-2 text-[11px] font-medium uppercase tracking-[0.1em] text-link">
        <span className="flex h-5 w-5 items-center justify-center rounded-full bg-brandSoft">
          <Spinner size={12} />
        </span>
        Verifying payment
      </div>
      <h2 className="mt-3 text-[22px] font-semibold leading-[1.25] tracking-[-0.03em] text-ink">
        {steps[step]}…
      </h2>
      <p className="mt-2 text-[13px] leading-[1.6] text-muted">
        {fiatChannel === 'transfer'
          ? 'We’re listening for your transfer from the NIP network. This usually takes a few seconds.'
          : 'Stay on this page while your bank authorizes the payment.'}
      </p>

      <div className="mt-5 rounded-[12px] border border-line bg-surface p-4">
        <div className="flex items-center justify-between gap-3">
          <div>
            <p className="plate-label">Paying</p>
            <p className="num mt-0.5 text-[20px] font-semibold tracking-[-0.02em] text-ink">
              {formatMoney(merchant.amount, merchant.currency)}
            </p>
          </div>
          <span className="rounded-full border border-line bg-surface2 px-2.5 py-1 text-[12px] font-medium text-muted">
            {verifyMethod}
          </span>
        </div>

        <div className="mt-4 h-px overflow-hidden bg-line">
          <div
            className="h-px bg-brand transition-all duration-700 ease-out"
            style={{ width: `${((step + 1) / steps.length) * 100}%` }}
          />
        </div>

        <ol className="mt-3.5 space-y-2.5">
          {steps.map((label, index) => {
            const done = index < step
            const active = index === step
            return (
              <li key={label} className="flex items-center gap-2.5">
                <span
                  className={cn(
                    'flex h-4 w-4 items-center justify-center rounded-full border text-[11px]',
                    done && 'border-ok bg-ok text-white',
                    active && 'border-brand bg-brandSoft',
                    !done && !active && 'border-line bg-surface2',
                  )}
                >
                  {done ? '✓' : active ? <span className="h-1.5 w-1.5 rounded-full bg-brand" /> : null}
                </span>
                <span
                  className={cn(
                    'text-[12px]',
                    done && 'text-muted',
                    active && 'font-semibold text-ink',
                    !done && !active && 'text-faint',
                  )}
                >
                  {label}
                </span>
              </li>
            )
          })}
        </ol>
      </div>

      <div className="relative mt-4 h-px overflow-hidden bg-line">
        <div className="absolute inset-y-0 w-1/3 animate-scan bg-brand" />
      </div>
      <p className="mt-3 text-center text-[11px] text-faint">
        Don’t close this page. You’ll be redirected automatically.
      </p>
    </div>
  )
}

function PendingView({ session }: { session: CheckoutController }) {
  const { pending, merchant, asset, network } = session
  if (!pending) return null
  const isChain = pending.kind === 'chain'
  const confirmations = pending.confirmations
  const progress = Math.min(100, (confirmations / 19) * 100)

  return (
    <div className="animate-panel">
      <div className="flex items-center gap-2 text-[11px] font-medium uppercase tracking-[0.1em] text-link">
        <span className="relative flex h-2 w-2">
          <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-brand opacity-60" />
          <span className="relative inline-flex h-2 w-2 rounded-full bg-brand" />
        </span>
        {isChain ? 'Payment detected' : 'Exchange approved'}
      </div>
      <h2 className="mt-3 text-[22px] font-semibold leading-[1.25] tracking-[-0.03em] text-ink">
        {isChain ? 'Confirming on-chain' : 'Settling your payment'}
      </h2>
      <p className="mt-2 text-[13px] leading-[1.6] text-muted">
        {isChain
          ? `Your transaction is in a block. We’re waiting for ${19 - confirmations} more confirmation${
              19 - confirmations === 1 ? '' : 's'
            } before marking the order paid.`
          : 'The exchange approved your payment. Breet is converting and settling it to the merchant now.'}
      </p>

      <div className="mt-5 rounded-[12px] border border-line bg-surface p-4">
        <div className="flex items-end justify-between gap-3">
          <div>
            <p className="plate-label">Amount</p>
            <p className="num mt-0.5 text-[20px] font-semibold tracking-[-0.02em] text-ink">
              {formatCrypto(session.cryptoAmount, asset)}
            </p>
          </div>
          <span className="inline-flex items-center gap-1 rounded-full border border-line bg-warnSoft px-2 py-1 font-mono text-[11px] font-semibold uppercase tracking-[0.08em] text-warnText">
            <Pause size={10} />
            Timer paused
          </span>
        </div>

        <div className="mt-4 flex items-center justify-between font-mono text-[11px] uppercase tracking-[0.08em] text-muted">
          <span>{isChain ? 'Network confirmations' : 'Settlement progress'}</span>
          <span>{isChain ? `${confirmations} of 19` : 'Finalizing'}</span>
        </div>
        <div className="mt-1.5 h-px overflow-hidden bg-line">
          <div
            className="h-px bg-brand transition-all duration-300 ease-out"
            style={{ width: `${isChain ? progress : 72}%` }}
          />
        </div>

        <div className="mt-4 space-y-2 border-t border-line pt-3">
          <KeyValue
            label="Method"
            value={isChain ? `${asset} on ${network.name}` : pending.method}
          />
          {isChain ? (
            <KeyValue
              label="Transaction"
              value={
                <span className="inline-flex items-center gap-1.5">
                  <span className="mono max-w-[170px] truncate text-[11px]">
                    {`${pending.txHash.slice(0, 8)}…${pending.txHash.slice(-4)}`}
                  </span>
                  <CopyButton
                    value={pending.txHash}
                    label="Copy"
                    ariaLabel="Copy transaction hash"
                    iconOnly
                    className="h-6 border-0 bg-transparent px-1"
                  />
                </span>
              }
            />
          ) : null}
          <KeyValue label="Order" mono value={merchant.orderId} />
        </div>
      </div>

      <p className="mt-4 text-center text-[11px] leading-[1.6] text-faint">
        {isChain
          ? 'This usually takes under a minute. Keep this page open.'
          : 'Settlement is automatic. You can keep this page open.'}
      </p>
    </div>
  )
}

function PartialView({ session }: { session: CheckoutController }) {
  const { partial, merchant, asset, network, accountNumber, remaining, verifyFiat, startPending, resetSession } =
    session
  if (!partial) return null
  const isFiat = partial.unit === 'fiat'
  const received = isFiat
    ? formatMoney(partial.received, merchant.currency)
    : formatCrypto(partial.received, asset)
  const required = isFiat
    ? formatMoney(partial.required, merchant.currency)
    : formatCrypto(partial.required, asset)
  const shortfall = isFiat
    ? formatMoney(partial.shortfall, merchant.currency)
    : formatCrypto(partial.shortfall, asset)

  return (
    <div className="animate-panel">
      <StateHead
        icon={<TriangleAlert size={20} />}
        tone="warn"
        title="Partial payment received"
      >
        The amount received is below the order total. Send the balance to the same{' '}
        {isFiat ? 'account' : 'address'} before the grace period ends and the order will settle
        automatically.
      </StateHead>

      <div className="mt-4 rounded-[12px] border border-line bg-warnSoft p-4">
        <div className="flex items-start justify-between gap-3">
          <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.1em] text-warnText">
            Short by
          </p>
          <div className="text-right">
            <p className="font-mono text-[11px] uppercase tracking-[0.08em] text-warnText">
              Grace period
            </p>
            <Countdown seconds={remaining} size="sm" tone="warn" className="mt-0.5" />
          </div>
        </div>
        <p className="num mt-1 text-[26px] font-semibold tracking-[-0.03em] text-ink">{shortfall}</p>
        <div className="mt-3 space-y-1.5 border-t border-line pt-3">
          <KeyValue label="Received" value={received} />
          <KeyValue label="Required" value={required} />
        </div>
      </div>

      <div className="mt-3 rounded-[12px] border border-line bg-surface2 p-3.5">
        <p className="plate-label">Top up to</p>
        <div className="mt-1.5 flex items-center justify-between gap-3">
          <div className="min-w-0">
            <p className="mono truncate text-[12.5px] font-semibold text-ink">
              {isFiat ? accountNumber : network.address}
            </p>
            <p className="mt-0.5 text-[12px] text-faint">
              {isFiat ? 'Titan-Paystack MFB · NIP' : `${asset} on ${network.name}`}
            </p>
          </div>
          <CopyButton
            value={isFiat ? accountNumber : network.address}
            label={isFiat ? 'Copy number' : 'Copy address'}
          />
        </div>
      </div>

      <button
        type="button"
        onClick={() => {
          if (isFiat) {
            verifyFiat(session.activeRail, 'Balance top-up', 2200)
          } else {
            startPending('chain', session.activeRail, `${asset} top-up`)
          }
        }}
        className="btn-primary mt-4"
      >
        I&apos;ve sent the balance
      </button>

      <div className="mt-3 flex items-center justify-between">
        <p className="text-[12px] leading-4 text-faint">
          Partial payments are matched to this session automatically.
        </p>
        <button
          type="button"
          onClick={() => resetSession()}
          className="shrink-0 pl-2 text-[11px] font-semibold text-muted hover:text-ink"
        >
          Start over
        </button>
      </div>
    </div>
  )
}

function WrongAssetView({ session }: { session: CheckoutController }) {
  const { wrongAsset, viewReceipt, resetSession } = session
  if (!wrongAsset) return null
  return (
    <div className="animate-panel">
      <StateHead
        icon={<BadgeCheck size={21} />}
        tone="ok"
        title="Wrong asset, recovered automatically"
      >
        We detected <span className="font-semibold text-ink">{wrongAsset.receivedAmount}</span>{' '}
        instead of {wrongAsset.expectedAsset} on {wrongAsset.network}. Breet converted it at the
        locked rate and settled your order. No action is needed.
      </StateHead>

      <div className="mt-4 rounded-[12px] border border-line bg-okSoft p-4">
        <div className="flex items-center gap-2">
          <ShieldCheck size={15} className="text-okText" />
          <p className="text-[12px] font-semibold text-okText">Auto-recovery complete</p>
        </div>
        <div className="mt-3 space-y-2">
          <KeyValue label="Received" value={`${wrongAsset.receivedAmount}`} mono />
          <KeyValue label="Expected" value={`${formatCrypto(session.cryptoAmount, 'USDT')}`} mono />
          <KeyValue label="Network" value={wrongAsset.network} />
          <KeyValue label="Converted and settled" value={wrongAsset.converted} mono strong />
        </div>
      </div>

      <button type="button" onClick={viewReceipt} className="btn-primary mt-4">
        View receipt
      </button>
      <button
        type="button"
        onClick={() => resetSession()}
        className="mt-3 w-full text-center text-[12px] font-semibold text-muted hover:text-ink"
      >
        Back to the order
      </button>
    </div>
  )
}

function ExpiredView({ session }: { session: CheckoutController }) {
  const { category, merchant, accountNumber, network, refreshSession, resetSession } = session
  const isFiat = category === 'fiat'
  return (
    <div className="animate-panel">
      <StateHead
        icon={<Clock size={20} />}
        tone="warn"
        title={isFiat ? 'This account expired' : 'This quote expired'}
      >
        {isFiat
          ? 'The dedicated account is no longer valid. Your order is still held — generate a new account to continue.'
          : 'The 15-minute rate lock has ended. Your order is still held — refresh the rate to continue.'}
      </StateHead>

      <div className="mt-4 rounded-[12px] border border-line bg-surface2 p-4">
        <div className="flex items-center justify-between gap-3">
          <div className="min-w-0">
            <p className="plate-label">{isFiat ? 'Previous account' : 'Previous address'}</p>
            <p className="mono mt-1 truncate text-[12.5px] text-faint line-through decoration-lineStrong">
              {isFiat ? maskAccount(accountNumber) : maskAddress(network.address)}
            </p>
          </div>
          <span className="shrink-0 rounded-full border border-line bg-surface px-2 py-0.5 font-mono text-[11px] uppercase tracking-[0.08em] text-faint">
            Invalid
          </span>
        </div>
        <div className="mt-3 border-t border-line pt-3">
          <KeyValue label="Order total" value={formatMoney(merchant.amount, merchant.currency)} strong />
        </div>
      </div>

      <button type="button" onClick={refreshSession} className="btn-primary mt-4">
        <RotateCcw size={15} />
        {isFiat ? 'Generate a new account' : 'Refresh the rate'}
      </button>

      <div className="mt-3 flex items-center justify-center gap-2 text-[12px] text-faint">
        <Clock size={11} />
        {isFiat ? 'New accounts are valid for 30 minutes' : 'New quotes are locked for 15 minutes'}
      </div>

      <button
        type="button"
        onClick={() => resetSession()}
        className="mt-4 w-full text-center text-[12px] font-semibold text-muted hover:text-ink"
      >
        Start over
      </button>
    </div>
  )
}

function UnderReviewView({ session }: { session: CheckoutController }) {
  const { kytRef, merchant, resetSession } = session
  const { notify } = useToast()
  return (
    <div className="animate-panel">
      <StateHead
        icon={<ShieldAlert size={20} />}
        tone="info"
        title="Payment received. Compliance check in progress."
      >
        This transaction is being checked against AML and KYT rules before settlement. We’ll email{' '}
        <span className="font-medium text-ink">{merchant.customerEmail}</span> as soon as it clears.
        No action is needed from you.
      </StateHead>

      <div className="mt-4 rounded-[12px] border border-line bg-surface2 p-4">
        <div className="flex items-center gap-2">
          <span className="relative flex h-2 w-2">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-brand opacity-60" />
            <span className="relative inline-flex h-2 w-2 rounded-full bg-brand" />
          </span>
          <p className="text-[12px] font-semibold text-ink">Automated review running</p>
        </div>
        <div className="mt-3 space-y-2">
          <KeyValue label="Review reference" mono value={kytRef ?? 'KYT-PENDING'} strong />
          <KeyValue label="Status" value="Under review" />
          <KeyValue label="Order" mono value={merchant.orderId} />
        </div>
      </div>

      <Notice tone="neutral" icon={<Clock size={14} />} className="mt-3">
        Most checks clear within a few minutes. You can close this page and check your email.
      </Notice>

      <button
        type="button"
        onClick={() =>
          notify({
            title: 'Still under review',
            description: 'Compliance checks usually clear within a few minutes.',
          })
        }
        className="btn-secondary mt-4"
      >
        Check status again
      </button>
      <button
        type="button"
        onClick={() => resetSession()}
        className="mt-3 w-full text-center text-[12px] font-semibold text-muted hover:text-ink"
      >
        Back to the order
      </button>
    </div>
  )
}

function DeclinedView({ session }: { session: CheckoutController }) {
  const { declineReason, merchant, selectFiatChannel } = session
  const reason = (declineReason ?? 'Your bank declined the authorization').replace(/[.!?]+$/, '')
  return (
    <div className="animate-panel">
      <StateHead
        icon={<XCircle size={21} />}
        tone="bad"
        title="Card declined"
      >
        {reason}. No money was taken. Try another card or switch to a bank transfer.
      </StateHead>

      <div className="mt-4 rounded-[12px] border border-line bg-badSoft px-4 py-3">
        <div className="flex items-center justify-between gap-3">
          <span className="font-mono text-[11px] font-semibold uppercase tracking-[0.1em] text-badText">
            Declined amount
          </span>
          <span className="num text-[13px] font-semibold text-ink">
            {formatMoney(merchant.amount, merchant.currency)}
          </span>
        </div>
        <p className="mt-1.5 font-mono text-[11px] uppercase tracking-[0.06em] text-badText">
          Reference AUTH-{merchant.orderId.slice(-5)} · no charge applied
        </p>
      </div>

      <button
        type="button"
        onClick={() => selectFiatChannel('card')}
        className="btn-primary mt-4"
      >
        Try another card
      </button>
      <button
        type="button"
        onClick={() => selectFiatChannel('transfer')}
        className="btn-secondary mt-2"
      >
        Pay by bank transfer
      </button>

      <p className="mt-3 flex items-center justify-center gap-1.5 text-[12px] text-faint">
        <CircleAlert size={11} />
        Card details are never stored by the merchant
      </p>
    </div>
  )
}

function CompletedView({
  session,
  onOpenWebhook,
}: {
  session: CheckoutController
  onOpenWebhook: () => void
}) {
  const { receipt, merchant } = session
  const { notify } = useToast()
  const [seconds, setSeconds] = useState(5)
  const [paused, setPaused] = useState(false)
  const [redirected, setRedirected] = useState(false)

  useEffect(() => {
    if (paused || redirected) return
    if (seconds <= 0) {
      setRedirected(true)
      return
    }
    const id = window.setTimeout(() => setSeconds((current) => current - 1), 1000)
    return () => window.clearTimeout(id)
  }, [paused, redirected, seconds])

  if (!receipt) return null

  return (
    <div className="animate-panel">
      <CheckBurst />
      <h2 className="mt-5 text-[24px] font-semibold tracking-[-0.035em] text-ink">
        Payment successful
      </h2>
      <p className="mt-1.5 text-[13px] leading-[1.6] text-muted">
        {merchant.shortName} has been notified. A receipt is on its way to {receipt.email}.
      </p>

      <div className="mt-5 rounded-[12px] border border-line bg-surface2 p-4">
        <div className="flex items-end justify-between gap-3 border-b border-line pb-3">
          <div>
            <p className="plate-label">Amount settled</p>
            <p className="num mt-0.5 text-[24px] font-semibold tracking-[-0.03em] text-ink">
              {receipt.amount}
            </p>
            {receipt.secondary ? (
              <p className="mt-0.5 text-[12px] text-faint">{receipt.secondary}</p>
            ) : null}
          </div>
          <span className="inline-flex items-center gap-1 rounded-full border border-line bg-okSoft px-2 py-1 font-mono text-[11px] font-semibold uppercase tracking-[0.08em] text-okText">
            <ShieldCheck size={11} />
            Paid
          </span>
        </div>

        <div className="mt-3 space-y-2">
          <KeyValue label="Payment method" value={receipt.method} strong />
          <KeyValue
            label="Reference"
            value={
              <span className="inline-flex items-center gap-1.5">
                <span className="mono max-w-[190px] truncate text-[11px]">{receipt.reference}</span>
                <CopyButton
                  value={receipt.reference}
                  label="Copy"
                  ariaLabel="Copy payment reference"
                  iconOnly
                  className="h-6 border-0 bg-transparent px-1"
                />
              </span>
            }
          />
          <KeyValue label="Order" mono value={receipt.orderId} />
          <KeyValue label="Settled to" value={receipt.settledTo} />
          <KeyValue label="Date" value={receipt.time} />
        </div>
      </div>

      <div className="mt-4 grid gap-2 sm:grid-cols-2">
        <button
          type="button"
          onClick={() => {
            notify({
              title: `Returning to ${merchant.name}`,
              description: 'This is a prototype, so no navigation happens.',
            })
          }}
          className="btn-primary sm:col-span-1"
        >
          Return to {merchant.shortName}
        </button>
        <button type="button" onClick={onOpenWebhook} className="btn-secondary">
          View webhook
        </button>
      </div>

      <div className="mt-4 rounded-[12px] border border-line bg-surface px-3.5 py-3">
        <div className="flex items-center justify-between gap-3">
          <p className="text-[11px] text-muted">
            {redirected ? (
              <span className="font-medium text-ink">
                Would redirect to {merchant.storeHost} — demo only
              </span>
            ) : (
              <>
                Returning to {merchant.name} in <span className="mono">{seconds}s</span>
              </>
            )}
          </p>
          <button
            type="button"
            onClick={() => setPaused((current) => !current)}
            aria-label={paused ? 'Resume auto redirect' : 'Pause auto redirect'}
            className="flex h-7 w-7 shrink-0 items-center justify-center rounded-[6px] border border-line bg-surface2 text-muted hover:text-ink"
          >
            {paused ? <Play size={12} /> : <Pause size={12} />}
          </button>
        </div>
        <div className="mt-2 h-px overflow-hidden bg-line">
          <div
            className="h-px bg-ok transition-all duration-1000 ease-linear"
            style={{ width: `${redirected ? 100 : ((5 - seconds) / 5) * 100}%` }}
          />
        </div>
      </div>

      <p className="mt-3 flex items-center justify-center gap-1.5 text-center text-[12px] text-faint">
        <ShieldCheck size={11} />
        A normalized checkout.session.completed webhook was delivered
      </p>
    </div>
  )
}

export function StatusViews({
  session,
  onOpenWebhook,
}: {
  session: CheckoutController
  onOpenWebhook: () => void
}) {
  if (session.status === 'verifying_fiat') return <VerifyingView session={session} />
  if (session.status === 'pending') return <PendingView session={session} />
  if (session.status === 'partially_paid') return <PartialView session={session} />
  if (session.status === 'wrong_asset_recovered') return <WrongAssetView session={session} />
  if (session.status === 'expired') return <ExpiredView session={session} />
  if (session.status === 'under_review') return <UnderReviewView session={session} />
  if (session.status === 'declined') return <DeclinedView session={session} />
  if (session.status === 'completed')
    return <CompletedView session={session} onOpenWebhook={onOpenWebhook} />
  return null
}

export { CompletedView }
