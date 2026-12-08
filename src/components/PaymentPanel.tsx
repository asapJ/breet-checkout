import { Banknote, Coins } from 'lucide-react'
import type { CheckoutController } from '../lib/useCheckout'
import { cn } from '../lib/format'
import type { Category } from '../lib/types'
import { CryptoPanel } from './CryptoPanel'
import { FiatPanel } from './FiatPanel'
import { StatusViews } from './StatusViews'

function ModeTab({
  active,
  title,
  subtitle,
  icon: Icon,
  divider,
  onClick,
}: {
  active: boolean
  title: string
  subtitle: string
  icon: typeof Banknote
  divider?: boolean
  onClick: () => void
}) {
  return (
    <button
      type="button"
      role="tab"
      aria-selected={active}
      onClick={onClick}
      className={cn(
        'group relative flex min-w-0 items-start gap-2.5 pb-4 pt-1 text-left transition-colors',
        divider && 'border-l border-line pl-4',
        active ? 'text-ink' : 'text-muted hover:text-ink',
      )}
    >
      <Icon
        size={17}
        strokeWidth={2}
        className={cn('mt-0.5 shrink-0', active ? 'text-brand' : 'text-faint')}
      />
      <span className="min-w-0">
        <span className="block truncate text-[13px] font-semibold tracking-[-0.01em]">{title}</span>
        <span className="mt-0.5 hidden truncate font-mono text-[12px] uppercase tracking-[0.08em] text-faint lg:block">
          {subtitle}
        </span>
      </span>
      {active ? <span className="absolute inset-x-0 -bottom-px h-0.5 bg-brand" /> : null}
    </button>
  )
}

export function PaymentPanel({
  session,
  onOpenWebhook,
}: {
  session: CheckoutController
  onOpenWebhook: () => void
}) {
  const flowStatus =
    session.status === 'selecting' || session.status === 'awaiting_payment'
  const tabs: Array<{
    id: Category
    title: string
    subtitle: string
    icon: typeof Banknote
  }> = [
    {
      id: 'fiat',
      title: 'Pay with fiat',
      subtitle: `${session.merchant.currency} · Bank · Card · USSD`,
      icon: Banknote,
    },
    {
      id: 'crypto',
      title: 'Pay with crypto',
      subtitle: 'USDT · BTC · Breet · Exchange',
      icon: Coins,
    },
  ]

  return (
    <div className="flex h-full flex-col">
      <div
        role="tablist"
        aria-label="Payment category"
        className="grid grid-cols-2 border-b border-line"
      >
        {tabs.map((tab, index) => (
          <ModeTab
            key={tab.id}
            active={session.category === tab.id}
            title={tab.title}
            subtitle={tab.subtitle}
            icon={tab.icon}
            divider={index > 0}
            onClick={() => session.selectCategory(tab.id)}
          />
        ))}
      </div>

      <div className="mt-6 flex-1">
        {flowStatus ? (
          <div key={session.category} className="animate-fade">
            {session.category === 'fiat' ? (
              <FiatPanel session={session} />
            ) : (
              <CryptoPanel session={session} />
            )}
          </div>
        ) : (
          <StatusViews session={session} onOpenWebhook={onOpenWebhook} />
        )}
      </div>
    </div>
  )
}
