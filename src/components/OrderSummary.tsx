import { useState } from 'react'
import { ArrowLeft, BadgeCheck, ChevronDown, ShieldCheck } from 'lucide-react'
import type { CheckoutController } from '../lib/useCheckout'
import {
  cn,
  cryptoAmountFor,
  formatCrypto,
  formatMoney,
  moneyParts,
  rateLabel,
} from '../lib/format'
import { Countdown } from './Countdown'

const CURRENCY_NAME: Record<string, string> = {
  NGN: 'Naira',
  GHS: 'cedis',
  USD: 'US dollars',
}

function MerchantMark({
  monogram,
  color,
  text,
}: {
  monogram: string
  color: string
  text: string
}) {
  return (
    <span
      aria-hidden="true"
      className="relative flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-[11px] text-[13px] font-bold tracking-[-0.03em]"
      style={{ backgroundColor: color, color: text }}
    >
      {monogram}
      <span className="absolute inset-0 rounded-[11px] ring-1 ring-inset ring-black/10 dark:ring-white/10" />
    </span>
  )
}

const TONE_DOT = {
  ok: 'bg-ok',
  warn: 'bg-warn',
  bad: 'bg-bad',
  info: 'bg-brand',
  neutral: 'bg-faint',
} as const

function StatusBand({ session }: { session: CheckoutController }) {
  const {
    status,
    category,
    fiatChannel,
    cryptoRail,
    remaining,
    merchant,
    partial,
    wrongAsset,
    declineReason,
    kytRef,
    receipt,
    pending,
    verifyMethod,
    asset,
    cryptoAmount,
  } = session

  let label = 'Order reserved'
  let detail = 'Complete payment to confirm this order.'
  let tone: 'ok' | 'warn' | 'bad' | 'info' | 'neutral' = 'neutral'
  let timer: number | null = remaining
  let progress: number | null = null

  if (status === 'completed') {
    label = 'Payment settled'
    detail = receipt ? `${receipt.method} · ${receipt.reference.slice(0, 18)}` : 'Receipt ready.'
    tone = 'ok'
    timer = null
  } else if (status === 'wrong_asset_recovered') {
    label = 'Recovered and settled'
    detail = wrongAsset
      ? `${wrongAsset.receivedAsset} converted to ${wrongAsset.expectedAsset} automatically.`
      : 'Wrong asset recovered.'
    tone = 'ok'
    timer = null
  } else if (status === 'pending') {
    label = 'Confirming payment'
    detail =
      pending?.kind === 'exchange'
        ? 'Exchange approval received. Settling to the merchant.'
        : `${pending?.confirmations ?? 1} of 19 network confirmations`
    tone = 'info'
    timer = null
    progress = Math.min(100, ((pending?.confirmations ?? 1) / 19) * 100)
  } else if (status === 'partially_paid' && partial) {
    label = 'Balance outstanding'
    detail = `Short by ${
      partial.unit === 'fiat'
        ? formatMoney(partial.shortfall, merchant.currency)
        : formatCrypto(partial.shortfall, asset)
    }`
    tone = 'warn'
    timer = remaining
  } else if (status === 'expired') {
    label = 'Session expired'
    detail = 'Refresh to generate new payment details.'
    tone = 'warn'
    timer = null
  } else if (status === 'declined') {
    label = 'Payment declined'
    detail = declineReason ?? 'Try another payment method.'
    tone = 'bad'
    timer = null
  } else if (status === 'under_review') {
    label = 'Compliance review'
    detail = kytRef ? `Reference ${kytRef}` : 'Automated AML check in progress.'
    tone = 'info'
    timer = null
  } else if (status === 'verifying_fiat') {
    label = 'Verifying payment'
    detail = verifyMethod
    tone = 'info'
    timer = null
  } else if (status === 'awaiting_payment' && category === 'crypto') {
    label = 'Rate locked'
    detail = `${formatCrypto(cryptoAmount, asset)} · ${rateLabel(merchant, asset)}`
    tone = 'info'
  } else if (status === 'awaiting_payment' && fiatChannel === 'transfer') {
    label = 'Dedicated account active'
    detail = 'Valid for this order only · NIP'
    tone = 'ok'
  } else if (status === 'awaiting_payment' && fiatChannel === 'ussd') {
    label = 'USSD code active'
    detail = 'Dial the code and approve with your PIN.'
    tone = 'info'
  } else if (status === 'awaiting_payment') {
    label = 'Payment in progress'
    detail = 'Your order is held while you complete payment.'
    tone = 'neutral'
  } else if (status === 'selecting') {
    timer = null
    if (category === 'fiat') {
      if (fiatChannel === 'card') {
        label = 'Card checkout'
        detail = 'Enter your card details to complete payment.'
      } else if (fiatChannel === 'bank') {
        label = 'Bank account'
        detail = 'Choose your bank and authorize the debit.'
      } else if (fiatChannel === 'ussd') {
        label = 'USSD payment'
        detail = 'Choose a bank to generate your dial code.'
      } else {
        label = 'Awaiting payment details'
        detail = 'Choose how you want to pay to continue.'
      }
    } else if (cryptoRail === 'wallet') {
      label = 'Choose asset & network'
      detail = 'Pick where you’ll send crypto from.'
    } else if (cryptoRail === 'exchange') {
      label = 'Choose an exchange'
      detail = 'Pay from your exchange balance.'
    } else {
      label = 'Ready to pay'
      detail = 'Scan or tap to confirm in the Breet app.'
    }
  }

  return (
    <div className="border-y border-line py-3.5">
      <div className="flex items-center justify-between gap-3">
        <span className="flex min-w-0 items-center gap-2">
          <span className={cn('h-1.5 w-1.5 shrink-0 rounded-full', TONE_DOT[tone])} />
          <span className="truncate text-[12px] font-medium text-ink">{label}</span>
        </span>
        {timer !== null && timer > 0 ? (
          <Countdown seconds={timer} size="sm" className="shrink-0" />
        ) : null}
      </div>
      <p className="mt-1 text-[12px] leading-[1.5] text-muted">{detail}</p>
      {progress !== null ? (
        <div className="mt-2.5 h-px w-full bg-line">
          <div className="h-px bg-brand transition-all duration-300" style={{ width: `${progress}%` }} />
        </div>
      ) : null}
    </div>
  )
}

export function OrderSummary({
  session,
  onReturn,
}: {
  session: CheckoutController
  onReturn: () => void
}) {
  const { merchant, category, status, partial } = session
  const [detailsOpen, setDetailsOpen] = useState(false)
  const parts = moneyParts(merchant.amount, merchant.currency)
  const usdt = cryptoAmountFor(merchant, 'USDT')

  const caption =
    status === 'completed'
      ? 'Payment confirmed. Your receipt is ready.'
      : status === 'under_review'
        ? 'Payment received. Compliance is reviewing this order.'
        : status === 'expired'
          ? category === 'fiat'
            ? 'Generate a new account to keep this order.'
            : 'Refresh the rate to keep this order.'
          : status === 'declined'
            ? 'No money was taken. Try another payment method.'
            : status === 'pending'
              ? 'Confirming your payment. Keep this page open.'
              : status === 'partially_paid'
                ? 'Your balance is due within the grace period.'
                : status === 'wrong_asset_recovered'
                  ? 'Recovered automatically. This order is settled.'
                  : category === 'crypto'
                    ? 'Rate locks for 15 minutes once you choose an asset.'
                    : `Pay in ${CURRENCY_NAME[merchant.currency]} by transfer, card, bank or USSD.`

  return (
    <aside className="relative flex flex-col border-b border-line bg-surface2 px-5 py-6 sm:px-7 md:border-b-0 md:border-r md:py-8">
      <div className="flex items-start justify-between gap-3">
        <div className="flex min-w-0 items-center gap-3">
          <MerchantMark
            monogram={merchant.monogram}
            color={merchant.accentFrom}
            text={merchant.accentText}
          />
          <div className="min-w-0">
            <div className="flex items-center gap-1.5">
              <p className="truncate text-[14px] font-semibold tracking-[-0.01em] text-ink">
                {merchant.name}
              </p>
              <BadgeCheck size={14} className="shrink-0 text-ok" strokeWidth={2.4} />
            </div>
            <p className="mt-0.5 truncate text-[12px] text-muted">{merchant.descriptor}</p>
          </div>
        </div>
        <button
          type="button"
          onClick={onReturn}
          className="mt-0.5 hidden items-center gap-1 text-[12px] font-medium text-muted transition-colors hover:text-ink sm:inline-flex"
          aria-label={`Store. Return to ${merchant.name}`}
        >
          <ArrowLeft size={13} />
          Store
        </button>
      </div>

      <div className="mt-5 md:mt-8">
        <div className="flex items-center gap-3">
          <span className="eyebrow">Amount due</span>
          <span className="h-px flex-1 bg-line" aria-hidden="true" />
          <span className="mono text-[12px] uppercase tracking-[0.1em] text-faint">
            {merchant.currency}
          </span>
        </div>
        <div className="mt-2 flex items-baseline">
          <span className="num mr-0.5 text-[22px] font-medium text-muted">{parts.symbol}</span>
          <span className="num text-[52px] font-semibold leading-none tracking-[-0.055em] text-ink sm:text-[56px]">
            {parts.whole}
          </span>
          <span className="num text-[22px] font-medium text-faint">.{parts.fraction}</span>
        </div>
        <p className="mt-3 max-w-[38ch] text-[12.5px] leading-[1.55] text-muted">{caption}</p>
        <p className="mono mt-1.5 text-[12px] text-faint">
          ≈ {formatCrypto(usdt, 'USDT')} · {rateLabel(merchant, 'USDT')}
        </p>
      </div>

      <div className="mt-4 md:mt-5">
        <StatusBand session={session} />
      </div>

      <button
        type="button"
        onClick={() => setDetailsOpen((current) => !current)}
        aria-expanded={detailsOpen}
        className="mt-3 flex w-full items-center justify-between gap-3 border-t border-line pt-3 text-left md:hidden"
      >
        <span className="flex min-w-0 items-baseline gap-2">
          <span className="shrink-0 text-[12px] font-medium text-ink">Order details</span>
          <span className="truncate font-mono text-[12px] uppercase tracking-[0.06em] text-faint">
            {merchant.items.length + 1} lines · {merchant.orderId}
          </span>
        </span>
        <ChevronDown
          size={14}
          className={cn(
            'shrink-0 text-faint transition-transform duration-200',
            detailsOpen && 'rotate-180',
          )}
        />
      </button>

      <div className={cn('md:block', detailsOpen ? 'block' : 'hidden')}>
        <dl className="mt-3 space-y-2.5 md:mt-4">
          <div className="flex items-baseline justify-between gap-3">
            <dt className="text-[12px] text-muted">Reference</dt>
            <dd className="mono text-[12px] tracking-tight text-ink">{merchant.orderId}</dd>
          </div>
          <div className="flex items-baseline justify-between gap-3">
            <dt className="text-[12px] text-muted">Customer</dt>
            <dd className="truncate text-[12px] text-ink">{merchant.customerEmail}</dd>
          </div>
        </dl>

        <div className="mt-6">
          <p className="eyebrow">Order summary</p>
          <div className="mt-3 space-y-3">
            {merchant.items.map((item) => (
              <div key={item.label} className="flex items-start justify-between gap-4">
                <div className="min-w-0">
                  <p className="text-[12.5px] leading-[1.45] text-ink">{item.label}</p>
                  {item.note ? (
                    <p className="mt-0.5 text-[12px] text-faint">{item.note}</p>
                  ) : null}
                </div>
                <span className="num shrink-0 pt-0.5 font-mono text-[12px] text-muted">
                  {formatMoney(item.amount, merchant.currency)}
                </span>
              </div>
            ))}
            <div className="flex items-baseline justify-between gap-4">
              <span className="text-[12.5px] text-muted">Processing & settlement</span>
              <span className="num shrink-0 font-mono text-[12px] text-muted">
                {formatMoney(merchant.fee, merchant.currency)}
              </span>
            </div>
          </div>
          {partial ? (
            <p className="mt-3 text-[12px] leading-[1.5] text-muted">
              Partial payment recorded. The balance is due before the grace period ends.
            </p>
          ) : null}
        </div>
      </div>

      <div className="mt-auto hidden pt-7 md:block">
        <div className="flex items-start gap-2 text-[12px] leading-[1.5] text-muted">
          <ShieldCheck size={13} className="mt-px shrink-0 text-ok" />
          <span>Unified fiat and crypto settlement powered by Breet Business</span>
        </div>

        <div className="mt-4 flex items-center justify-between gap-4">
          <p className="mono truncate text-[12px] uppercase tracking-[0.16em] text-faint">
            CS_01JFK9X2M4P8Q7R
          </p>
          <p className="mono shrink-0 text-[12px] uppercase tracking-[0.12em] text-faint">
            Breet secure
          </p>
        </div>
      </div>
    </aside>
  )
}
