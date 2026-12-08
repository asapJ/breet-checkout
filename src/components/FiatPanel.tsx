import { useEffect, useMemo, useRef, useState } from 'react'
import {
  ArrowLeftRight,
  Check,
  ChevronLeft,
  Clock,
  CreditCard,
  Landmark,
  Lock,
  Search,
  Smartphone,
  Zap,
} from 'lucide-react'
import type { CheckoutController } from '../lib/useCheckout'
import {
  DEMO_ACCOUNT_NAME,
  DEMO_ACCOUNT_NUMBER,
  DEMO_OTP,
  FIAT_BANKS,
  TEST_CARDS,
  USSD_BANKS,
} from '../lib/data'
import {
  cn,
  detectBrand,
  digitsOnly,
  formatCardNumber,
  formatExpiry,
  formatMoney,
} from '../lib/format'
import type { Bank, CardBrand, FiatChannel } from '../lib/types'
import { Countdown } from './Countdown'
import { CopyButton } from './CopyButton'
import { BankMark, CardBrandBadge, Notice, SectionHead, SecureLine, Spinner } from './ui'
import { useToast } from './Toast'

const CHANNELS: Array<{
  id: FiatChannel
  label: string
  sub: string
  icon: typeof Landmark
}> = [
  { id: 'transfer', label: 'Transfer', sub: 'Fastest', icon: ArrowLeftRight },
  { id: 'card', label: 'Card', sub: 'Visa · MC', icon: CreditCard },
  { id: 'bank', label: 'Bank', sub: 'NUBAN', icon: Landmark },
  { id: 'ussd', label: 'USSD', sub: '*737#', icon: Smartphone },
]

const BRAND_LABEL: Record<CardBrand, string> = {
  visa: 'Visa',
  mastercard: 'Mastercard',
  verve: 'Verve',
  unknown: 'Card',
}

function groupAccount(value: string) {
  return `${value.slice(0, 4)} ${value.slice(4, 7)} ${value.slice(7)}`
}

function ChannelRail({ session }: { session: CheckoutController }) {
  return (
    <div
      role="tablist"
      aria-label="Fiat payment channels"
      className="grid grid-cols-4 border-b border-line"
    >
      {CHANNELS.map((channel) => {
        const active = session.fiatChannel === channel.id
        const Icon = channel.icon
        return (
          <button
            key={channel.id}
            type="button"
            role="tab"
            aria-selected={active}
            data-active={active}
            onClick={() => session.selectFiatChannel(channel.id)}
            className={cn(
              'rail-tab px-1 hover:text-ink',
              active ? 'text-ink' : 'text-muted',
            )}
          >
            <Icon
              size={16}
              strokeWidth={2}
              className={active ? 'text-brand' : 'text-faint'}
            />
            <span className="text-[12px] font-semibold leading-4">{channel.label}</span>
            <span className="hidden font-mono text-[12px] uppercase tracking-[0.08em] text-faint sm:block">
              {channel.sub}
            </span>
          </button>
        )
      })}
    </div>
  )
}

function TransferView({ session }: { session: CheckoutController }) {
  const { merchant, accountNumber, remaining, verifyFiat } = session
  const grouped = groupAccount(accountNumber)
  const accountName = `BREET CHECKOUT - ${merchant.shortName.toUpperCase()}`
  const amount = formatMoney(merchant.amount, merchant.currency)

  return (
    <div className="animate-panel">
      <SectionHead
        title="Transfer to this account"
        description={`Send exactly ${amount} from your bank app. The account is reserved for this order.`}
        trailing={<span className="eyebrow text-faint">NIP</span>}
      />

      <div className="mt-4 overflow-hidden rounded-[12px] border border-line">
        <div className="flex items-center justify-between gap-3 border-b border-line bg-surface2 px-4 py-3">
          <div className="flex min-w-0 items-center gap-2.5">
            <span className="flex h-7 w-7 items-center justify-center rounded-[7px] bg-ink text-canvas">
              <Landmark size={13} />
            </span>
            <div className="min-w-0">
              <p className="truncate text-[12px] font-semibold text-ink">Titan-Paystack MFB</p>
              <p className="text-[12px] text-faint">Dedicated virtual account</p>
            </div>
          </div>
          <span className="shrink-0 rounded-full border border-line bg-surface px-2 py-0.5 font-mono text-[12px] uppercase tracking-[0.08em] text-muted">
            Reserved
          </span>
        </div>

        <div className="bg-surface px-4 py-5">
          <p className="plate-label">Account number</p>
          <div className="mt-1.5 flex flex-wrap items-center justify-between gap-2">
            <span className="mono num text-[26px] font-medium tracking-[0.05em] text-ink sm:text-[30px]">
              {grouped}
            </span>
            <CopyButton
              value={accountNumber}
              label="Copy number"
              ariaLabel="Copy number"
              className="h-8"
            />
          </div>
        </div>

        <div className="grid grid-cols-2 border-t border-line">
          <div className="min-w-0 px-4 py-3.5">
            <p className="plate-label">Account name</p>
            <p className="mono mt-1 break-words text-[12px] font-medium leading-[1.5] tracking-tight text-ink">
              {accountName}
            </p>
          </div>
          <div className="min-w-0 border-l border-line px-4 py-3.5">
            <p className="plate-label">Exact amount</p>
            <div className="mt-1 flex items-center justify-between gap-1">
              <span className="num truncate text-[12px] font-semibold text-ink">{amount}</span>
              <CopyButton
                value={String(merchant.amount)}
                label="Copy"
                ariaLabel="Copy exact amount"
                iconOnly
                className="h-6 shrink-0 border-0 bg-transparent px-1"
              />
            </div>
          </div>
        </div>
      </div>

      <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-b border-line pb-3">
        <p className="flex items-center gap-1.5 text-[12px] text-muted">
          <Clock size={12} className={cn(remaining !== null && remaining <= 120 ? 'text-warn' : 'text-faint')} />
          Account expires in
        </p>
        <Countdown seconds={remaining} size="sm" />
      </div>

      <button
        type="button"
        onClick={() => verifyFiat('fiat_bank_transfer', 'NIP bank transfer', 2600)}
        className="btn-primary mt-5"
      >
        I&apos;ve sent the money
      </button>

      <p className="mt-3 text-center text-[12px] leading-[1.5] text-faint">
        Transfers from any Nigerian bank arrive in seconds. Send the exact amount to avoid a
        shortfall.
      </p>
    </div>
  )
}

function OtpBoxes({
  value,
  onChange,
  disabled,
}: {
  value: string[]
  onChange: (next: string[]) => void
  disabled?: boolean
}) {
  const refs = useRef<Array<HTMLInputElement | null>>([])

  const setDigit = (index: number, digit: string) => {
    const next = [...value]
    next[index] = digit
    onChange(next)
  }

  return (
    <div className="flex gap-1.5 sm:gap-2">
      {value.map((digit, index) => (
        <input
          key={index}
          ref={(node) => {
            refs.current[index] = node
          }}
          value={digit}
          disabled={disabled}
          inputMode="numeric"
          autoComplete="one-time-code"
          aria-label={`Digit ${index + 1} of ${value.length}`}
          maxLength={1}
          onChange={(event) => {
            const char = digitsOnly(event.target.value).slice(-1)
            setDigit(index, char)
            if (char && index < value.length - 1) refs.current[index + 1]?.focus()
          }}
          onKeyDown={(event) => {
            if (event.key === 'Backspace' && !value[index] && index > 0) {
              refs.current[index - 1]?.focus()
            }
            if (event.key === 'ArrowLeft' && index > 0) refs.current[index - 1]?.focus()
            if (event.key === 'ArrowRight' && index < value.length - 1) refs.current[index + 1]?.focus()
          }}
          onPaste={(event) => {
            event.preventDefault()
            const pasted = digitsOnly(event.clipboardData.getData('text')).slice(0, value.length)
            if (!pasted) return
            const next = Array.from({ length: value.length }, (_, i) => pasted[i] ?? '')
            onChange(next)
            refs.current[Math.min(pasted.length, value.length - 1)]?.focus()
          }}
          className="h-12 w-full min-w-0 rounded-[9px] border border-line bg-surface2 text-center font-mono text-[19px] font-semibold text-ink outline-none transition-colors focus:border-brand focus:bg-surface focus:ring-4 focus:ring-[color:var(--brand-ring)]"
        />
      ))}
    </div>
  )
}

function CardView({ session }: { session: CheckoutController }) {
  const { merchant, setCardBrand, verifyFiat } = session
  const [number, setNumber] = useState('')
  const [expiry, setExpiry] = useState('')
  const [cvv, setCvv] = useState('')
  const [pin, setPin] = useState('')
  const [step, setStep] = useState<'form' | 'otp'>('form')
  const [otp, setOtp] = useState<string[]>(Array(6).fill(''))
  const [error, setError] = useState('')
  const [otpError, setOtpError] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const brand = detectBrand(number)
  const brandLabel = BRAND_LABEL[brand]
  const last4 = digitsOnly(number).slice(-4) || '4821'

  useEffect(() => {
    setCardBrand(brand)
  }, [brand, setCardBrand])

  const prefill = (index: number) => {
    const card = TEST_CARDS[index]
    setNumber(formatCardNumber(card.number))
    setExpiry(card.expiry)
    setCvv(card.cvv)
    setPin(card.pin)
    setError('')
  }

  const submitCard = () => {
    const digits = digitsOnly(number)
    if (digits.length < 15) {
      setError('Enter a valid card number.')
      return
    }
    if (!/^\d{2}\/\d{2}$/.test(expiry)) {
      setError('Enter the expiry as MM/YY.')
      return
    }
    if (digitsOnly(cvv).length < 3) {
      setError('Enter the 3-digit CVV on the back of your card.')
      return
    }
    setError('')
    setStep('otp')
  }

  const submitOtp = () => {
    const code = otp.join('')
    if (code.length < 6) {
      setOtpError('Enter all six digits.')
      return
    }
    if (code !== DEMO_OTP) {
      setOtpError('That code doesn’t match. Use 123456 for this demo.')
      return
    }
    setOtpError('')
    setSubmitting(true)
    verifyFiat('fiat_card', `${brandLabel} card •••• ${last4}`, 1500)
  }

  if (step === 'otp') {
    return (
      <div className="animate-panel">
        <button
          type="button"
          onClick={() => {
            setStep('form')
            setSubmitting(false)
          }}
          className="mb-4 inline-flex items-center gap-1 text-[12px] font-semibold text-muted hover:text-ink"
        >
          <ChevronLeft size={14} />
          Use a different card
        </button>

        <SectionHead
          title="Verify it’s you"
          description={`Enter the 6-digit code your bank sent to 0803***8912 for this ${brandLabel} card.`}
          trailing={<CardBrandBadge brand={brand} />}
        />

        <div className="mt-5">
          <OtpBoxes
            value={otp}
            onChange={(next) => {
              setOtp(next)
              setOtpError('')
            }}
            disabled={submitting}
          />
          {otpError ? (
            <p role="alert" className="mt-2 text-[12px] font-medium text-badText">
              {otpError}
            </p>
          ) : null}
          <button
            type="button"
            onClick={() => {
              setOtp(DEMO_OTP.split(''))
              setOtpError('')
            }}
            className="mt-3 text-[12px] font-semibold text-link hover:underline"
          >
            Fill the demo code (123456)
          </button>
        </div>

        <button
          type="button"
          onClick={submitOtp}
          disabled={submitting}
          className="btn-primary mt-5"
        >
          {submitting ? (
            <>
              <Spinner size={16} />
              Verifying with your bank
            </>
          ) : (
            `Verify and pay ${formatMoney(merchant.amount, merchant.currency)}`
          )}
        </button>

        <p className="mt-3 flex items-center justify-center gap-1.5 text-center text-[12px] text-faint">
          <Lock size={12} />
          3-D Secure check by your issuing bank
        </p>
      </div>
    )
  }

  return (
    <div className="animate-panel">
      <SectionHead
        title="Pay with card"
        description="Visa, Mastercard and Verve are accepted. Your card is charged in the merchant’s currency."
      />

      <div className="mt-4 flex flex-wrap items-center gap-1.5">
        <span className="eyebrow mr-1">Demo cards</span>
        {TEST_CARDS.map((card, index) => (
          <button
            key={card.brand}
            type="button"
            onClick={() => prefill(index)}
            className="rounded-[7px] border border-line bg-surface px-2 py-1 font-mono text-[12px] uppercase tracking-[0.06em] text-muted transition-colors hover:border-lineStrong hover:text-ink"
          >
            {card.label}
          </button>
        ))}
      </div>

      <div className="mt-4 space-y-3.5">
        <div>
          <label htmlFor="card-number" className="label">
            Card number
          </label>
          <div className="relative">
            <input
              id="card-number"
              value={number}
              onChange={(event) => {
                setNumber(formatCardNumber(event.target.value))
                setError('')
              }}
              placeholder="0000 0000 0000 0000"
              inputMode="numeric"
              autoComplete="cc-number"
              aria-invalid={Boolean(error) && digitsOnly(number).length < 15}
              className="field-mono pr-16 text-[15px] tracking-[0.06em]"
            />
            <span className="absolute right-2.5 top-1/2 -translate-y-1/2">
              <CardBrandBadge brand={brand} />
            </span>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label htmlFor="card-expiry" className="label">
              Expiry
            </label>
            <input
              id="card-expiry"
              value={expiry}
              onChange={(event) => setExpiry(formatExpiry(event.target.value))}
              placeholder="MM / YY"
              inputMode="numeric"
              autoComplete="cc-exp"
              className="field-mono text-center"
            />
          </div>
          <div>
            <label htmlFor="card-cvv" className="label">
              CVV
            </label>
            <div className="relative">
              <input
                id="card-cvv"
                value={cvv}
                onChange={(event) => setCvv(digitsOnly(event.target.value).slice(0, 4))}
                placeholder="123"
                inputMode="numeric"
                autoComplete="cc-csc"
                className="field-mono pr-9 text-center"
              />
              <Lock
                size={13}
                className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-faint"
              />
            </div>
          </div>
        </div>

        {brand === 'verve' ? (
          <div className="animate-fade">
            <label htmlFor="card-pin" className="label">
              Card PIN <span className="font-normal text-faint">(optional)</span>
            </label>
            <input
              id="card-pin"
              value={pin}
              onChange={(event) => setPin(digitsOnly(event.target.value).slice(0, 4))}
              placeholder="4 digits"
              type="password"
              inputMode="numeric"
              autoComplete="off"
              className="field-mono max-w-[180px] tracking-[0.4em]"
            />
            <p className="mt-1.5 text-[12px] text-faint">
              Verve cards may ask for a 4-digit PIN to authorize the debit.
            </p>
          </div>
        ) : null}
      </div>

      {error ? (
        <p role="alert" className="mt-3 text-[12px] font-medium text-badText">
          {error}
        </p>
      ) : null}

      <button type="button" onClick={submitCard} className="btn-primary mt-5">
        Pay {formatMoney(merchant.amount, merchant.currency)}
      </button>

      <SecureLine>Encrypted end-to-end · card details never reach the merchant</SecureLine>
    </div>
  )
}

function BankView({ session }: { session: CheckoutController }) {
  const { merchant, verifyFiat } = session
  const [query, setQuery] = useState('')
  const [bank, setBank] = useState<Bank | null>(null)
  const [account, setAccount] = useState('')
  const [nameState, setNameState] = useState<'idle' | 'loading' | 'resolved'>('idle')
  const timer = useRef<number | null>(null)

  const filtered = useMemo(() => {
    const term = query.trim().toLowerCase()
    if (!term) return FIAT_BANKS
    return FIAT_BANKS.filter((item) => item.name.toLowerCase().includes(term))
  }, [query])

  useEffect(() => {
    return () => {
      if (timer.current) window.clearTimeout(timer.current)
    }
  }, [])

  const resolve = (value: string) => {
    if (timer.current) window.clearTimeout(timer.current)
    if (value.length === 10) {
      setNameState('loading')
      timer.current = window.setTimeout(() => setNameState('resolved'), 750)
    } else {
      setNameState('idle')
    }
  }

  const handleAccount = (value: string) => {
    const digits = digitsOnly(value).slice(0, 10)
    setAccount(digits)
    resolve(digits)
  }

  return (
    <div className="animate-panel">
      <SectionHead
        title="Pay from your bank account"
        description="Choose your bank, then authorize the debit from your banking app."
      />

      <div className="relative mt-4">
        <Search
          size={15}
          className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-faint"
        />
        <input
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Search banks"
          aria-label="Search banks"
          className="field h-10 pl-9 text-[13px]"
        />
      </div>

      <div className="mt-2 grid max-h-[214px] grid-cols-2 gap-1.5 overflow-y-auto pr-0.5">
        {filtered.map((item) => {
          const active = bank?.id === item.id
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                setBank(item)
              }}
              aria-pressed={active}
              className={cn(
                'flex items-center gap-2 rounded-[9px] border px-2 py-2 text-left transition-colors',
                active
                  ? 'border-brand bg-brandSoft'
                  : 'border-line bg-surface hover:border-lineStrong hover:bg-surface2',
              )}
            >
              <BankMark bank={item} size={26} />
              <span className="min-w-0 flex-1 truncate text-[12px] font-medium text-ink">
                {item.name}
              </span>
              {active ? <Check size={13} className="shrink-0 text-brand" strokeWidth={3} /> : null}
            </button>
          )
        })}
      </div>

      <div className="mt-4">
        <div className="flex items-baseline justify-between gap-2">
          <label htmlFor="bank-account" className="label mb-1.5">
            Account number
          </label>
          <button
            type="button"
            onClick={() => {
              setAccount(DEMO_ACCOUNT_NUMBER)
              resolve(DEMO_ACCOUNT_NUMBER)
            }}
            className="mb-1.5 text-[12px] font-semibold text-link hover:underline"
          >
            Use demo account
          </button>
        </div>
        <input
          id="bank-account"
          value={account}
          onChange={(event) => handleAccount(event.target.value)}
          placeholder="10-digit NUBAN"
          inputMode="numeric"
          className="field-mono tracking-[0.18em]"
        />
        <div className="mt-2 min-h-[28px]">
          {nameState === 'loading' ? (
            <p className="flex items-center gap-2 text-[12px] text-muted">
              <Spinner size={13} />
              Looking up the account name…
            </p>
          ) : nameState === 'resolved' && bank ? (
            <div className="flex items-center gap-2 rounded-[8px] border border-line bg-okSoft px-2.5 py-1.5">
              <Check size={12} className="text-okText" strokeWidth={3} />
              <span className="text-[12px] font-semibold text-okText">{DEMO_ACCOUNT_NAME}</span>
              <span className="ml-auto font-mono text-[12px] uppercase tracking-[0.08em] text-okText/80">
                NIP enquiry
              </span>
            </div>
          ) : (
            <p className="text-[12px] text-faint">
              We verify the account name with your bank before authorizing.
            </p>
          )}
        </div>
      </div>

      <button
        type="button"
        disabled={!bank || nameState !== 'resolved'}
        onClick={() => {
          if (!bank) return
          verifyFiat('fiat_pay_with_bank', `${bank.name} account debit`, 2600)
        }}
        className="btn-primary mt-4"
      >
        Authorize {formatMoney(merchant.amount, merchant.currency)}
      </button>

      <p className="mt-3 flex items-center justify-center gap-1.5 text-center text-[12px] text-faint">
        <Landmark size={12} />
        You&apos;ll approve the debit in your bank&apos;s app
      </p>
    </div>
  )
}

function UssdView({ session }: { session: CheckoutController }) {
  const { merchant, accountNumber, remaining, armFiatTimer, verifyFiat } = session
  const [selected, setSelected] = useState<Bank | null>(null)
  const { notify } = useToast()

  const code = selected ? `${selected.ussd.replace('#', '')}000*${accountNumber.slice(-4)}#` : ''
  const amount = formatMoney(merchant.amount, merchant.currency)

  return (
    <div className="animate-panel">
      <SectionHead
        title="Pay with USSD"
        description="Pick your bank to generate a code, then dial it from the phone number linked to your account."
      />

      <div className="mt-4 overflow-hidden rounded-[12px] border border-line">
        {USSD_BANKS.map((bank, index) => {
          const active = selected?.id === bank.id
          return (
            <button
              key={bank.id}
              type="button"
              onClick={() => {
                setSelected(bank)
                armFiatTimer('fiat_ussd', `${bank.name} USSD ${bank.ussd}`)
              }}
              aria-pressed={active}
              className={cn(
                'flex w-full items-center gap-3 px-3 py-2.5 text-left transition-colors',
                index > 0 && 'border-t border-line',
                active ? 'bg-brandSoft' : 'bg-surface hover:bg-surface2',
              )}
            >
              <BankMark bank={bank} size={26} />
              <span className="min-w-0 flex-1 text-[12.5px] font-medium text-ink">{bank.name}</span>
              <span className="mono text-[12px] text-faint">{bank.ussd}</span>
              <span
                className={cn(
                  'flex h-4 w-4 items-center justify-center rounded-full border',
                  active ? 'border-brand bg-brand text-white' : 'border-lineStrong',
                )}
              >
                {active ? <Check size={10} strokeWidth={3.5} /> : null}
              </span>
            </button>
          )
        })}
      </div>

      {selected ? (
        <div className="mt-4 animate-fade">
          <div className="rounded-[12px] border border-line bg-surface2 p-4">
            <div className="flex items-center justify-between gap-2">
              <p className="plate-label">Dial this code</p>
              <Countdown seconds={remaining} size="sm" />
            </div>
            <p className="mono mt-1.5 text-[23px] font-semibold tracking-[0.02em] text-ink">
              {code}
            </p>
            <div className="mt-3 flex flex-wrap gap-2">
              <CopyButton value={code} label="Copy code" variant="inline" />
              <a
                href={`tel:${encodeURIComponent(code)}`}
                onClick={() =>
                  notify({
                    title: 'Dialing code',
                    description: `${code} opens your phone dialer on a mobile device.`,
                  })
                }
                className="inline-flex h-8 items-center gap-1.5 rounded-[7px] border border-line bg-surface px-2.5 text-[12px] font-semibold text-muted transition-colors hover:border-lineStrong hover:text-ink"
              >
                <Smartphone size={13} />
                Dial on phone
              </a>
            </div>
          </div>

          <Notice tone="neutral" icon={<Zap size={14} />} className="mt-3">
            Enter your USSD PIN to authorize <strong className="font-semibold text-ink">{amount}</strong>.
            Standard network charges from your bank may apply.
          </Notice>

          <button
            type="button"
            onClick={() => verifyFiat('fiat_ussd', `${selected.name} USSD ${selected.ussd}`, 1800)}
            className="btn-primary mt-4"
          >
            I&apos;ve completed the USSD payment
          </button>
        </div>
      ) : (
        <p className="mt-3 flex items-center gap-1.5 text-[12px] text-faint">
          <Smartphone size={12} />
          Select a bank to see your one-time USSD string.
        </p>
      )}
    </div>
  )
}

export function FiatPanel({ session }: { session: CheckoutController }) {
  return (
    <div>
      <ChannelRail session={session} />
      <div className="mt-6">
        {session.fiatChannel === 'transfer' ? <TransferView session={session} /> : null}
        {session.fiatChannel === 'card' ? <CardView session={session} /> : null}
        {session.fiatChannel === 'bank' ? <BankView session={session} /> : null}
        {session.fiatChannel === 'ussd' ? <UssdView session={session} /> : null}
      </div>
    </div>
  )
}
