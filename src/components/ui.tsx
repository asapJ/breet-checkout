import type { ReactNode } from 'react'
import { Check, Loader2, ShieldCheck } from 'lucide-react'
import { cn } from '../lib/format'
import type { Bank, CardBrand } from '../lib/types'

export function SectionHead({
  title,
  description,
  trailing,
  className,
}: {
  title: string
  description?: string
  trailing?: ReactNode
  className?: string
}) {
  return (
    <div className={cn('flex items-start justify-between gap-3', className)}>
      <div className="min-w-0">
        <h2 className="text-[19px] font-semibold leading-6 tracking-[-0.025em] text-ink">{title}</h2>
        {description ? (
          <p className="mt-1.5 max-w-[54ch] text-[12.5px] leading-[1.55] text-muted">{description}</p>
        ) : null}
      </div>
      {trailing ? <div className="shrink-0 pt-0.5">{trailing}</div> : null}
    </div>
  )
}

type NoticeTone = 'info' | 'ok' | 'warn' | 'bad' | 'neutral'

const NOTICE_STYLES: Record<NoticeTone, string> = {
  info: 'border-line bg-brandSoft',
  ok: 'border-line bg-okSoft',
  warn: 'border-line bg-warnSoft',
  bad: 'border-line bg-badSoft',
  neutral: 'border-line bg-surface2',
}

export function Notice({
  tone = 'info',
  icon,
  title,
  children,
  action,
  className,
}: {
  tone?: NoticeTone
  icon?: ReactNode
  title?: ReactNode
  children?: ReactNode
  action?: ReactNode
  className?: string
}) {
  return (
    <div className={cn('rounded-[10px] border px-3.5 py-3', NOTICE_STYLES[tone], className)}>
      <div className="flex items-start gap-2.5">
        {icon ? (
          <span
            className={cn(
              'mt-0.5 shrink-0',
              tone === 'info' && 'text-link',
              tone === 'ok' && 'text-okText',
              tone === 'warn' && 'text-warnText',
              tone === 'bad' && 'text-badText',
              tone === 'neutral' && 'text-muted',
            )}
          >
            {icon}
          </span>
        ) : null}
        <div className="min-w-0 flex-1">
          {title ? <p className="text-[12.5px] font-semibold leading-5 text-ink">{title}</p> : null}
          {children ? (
            <div className={cn('text-[12px] leading-[1.6] text-muted', Boolean(title) && 'mt-1')}>
              {children}
            </div>
          ) : null}
          {action ? <div className="mt-2.5">{action}</div> : null}
        </div>
      </div>
    </div>
  )
}

export function BankMark({ bank, size = 30 }: { bank: Bank; size?: number }) {
  return (
    <span
      aria-hidden="true"
      className="flex shrink-0 items-center justify-center rounded-[7px] font-bold text-white"
      style={{
        width: size,
        height: size,
        backgroundColor: bank.color,
        fontSize: size * 0.3,
        letterSpacing: '-0.02em',
      }}
    >
      {bank.short}
    </span>
  )
}

export function CardBrandBadge({
  brand,
  className,
}: {
  brand: CardBrand
  className?: string
}) {
  if (brand === 'unknown') {
    return (
      <span
        className={cn(
          'flex h-6 w-10 items-center justify-center rounded-[5px] border border-line bg-surface2',
          className,
        )}
        aria-hidden="true"
      >
        <span className="h-3 w-5 rounded-[2px] border border-lineStrong" />
      </span>
    )
  }

  return (
    <span
      className={cn(
        'flex h-6 w-10 items-center justify-center rounded-[5px] border border-line bg-white',
        className,
      )}
      aria-label={brand}
      title={brand}
    >
      {brand === 'mastercard' ? (
        <svg width="24" height="15" viewBox="0 0 28 18" aria-hidden="true">
          <circle cx="10.5" cy="9" r="6.4" fill="#EB001B" />
          <circle cx="17.5" cy="9" r="6.4" fill="#F79E1B" fillOpacity="0.92" />
          <path
            d="M14 4.1a6.4 6.4 0 0 0 0 9.8 6.4 6.4 0 0 0 0-9.8Z"
            fill="#FF5F00"
          />
        </svg>
      ) : brand === 'visa' ? (
        <span
          className="text-[11px] font-extrabold italic tracking-[-0.04em]"
          style={{ color: '#1A1F71' }}
        >
          VISA
        </span>
      ) : (
        <span className="text-[11px] font-extrabold tracking-[-0.02em]" style={{ color: '#00425F' }}>
          Verve
        </span>
      )}
    </span>
  )
}

export function Spinner({ size = 16, className }: { size?: number; className?: string }) {
  return <Loader2 size={size} className={cn('animate-spin', className)} />
}

export function CheckBurst({ className }: { className?: string }) {
  return (
    <span
      className={cn(
        'relative flex h-16 w-16 items-center justify-center rounded-full border border-line bg-okSoft text-okText',
        className,
      )}
    >
      <span className="absolute inset-0 animate-pingSoft rounded-full border border-ok" />
      <svg width="44" height="44" viewBox="0 0 52 52" fill="none" aria-hidden="true">
        <path
          d="M15 27.5 23 35l14.5-15.5"
          stroke="currentColor"
          strokeWidth="3.4"
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeDasharray="48"
          className="animate-draw"
        />
      </svg>
    </span>
  )
}

export function SecureLine({ children }: { children: ReactNode }) {
  return (
    <p className="mt-3 flex items-center justify-center gap-1.5 text-center text-[11.5px] leading-4 text-faint">
      <ShieldCheck size={12} className="shrink-0" />
      <span>{children}</span>
    </p>
  )
}

export function KeyValue({
  label,
  value,
  mono = false,
  strong = false,
  className,
}: {
  label: ReactNode
  value: ReactNode
  mono?: boolean
  strong?: boolean
  className?: string
}) {
  return (
    <div className={cn('flex items-baseline justify-between gap-4', className)}>
      <span className="shrink-0 text-[12px] text-muted">{label}</span>
      <span
        className={cn(
          'min-w-0 break-all text-right text-[12.5px]',
          mono && 'font-mono text-[11.5px]',
          strong ? 'font-semibold text-ink' : 'text-ink',
        )}
      >
        {value}
      </span>
    </div>
  )
}

export function Divider({ className }: { className?: string }) {
  return <div className={cn('h-px w-full bg-line', className)} />
}

export function SuccessTick({ className }: { className?: string }) {
  return (
    <span className={cn('flex h-5 w-5 items-center justify-center rounded-full bg-ok text-white', className)}>
      <Check size={13} strokeWidth={3.2} />
    </span>
  )
}
