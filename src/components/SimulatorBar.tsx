import { useState, type ReactNode } from 'react'
import {
  ChevronDown,
  ChevronUp,
  MonitorSmartphone,
  RotateCcw,
  Terminal,
  Webhook,
} from 'lucide-react'
import type { CheckoutController } from '../lib/useCheckout'
import { MERCHANTS } from '../lib/data'
import { cn, formatMoney } from '../lib/format'
import type { FiatChannel, RailId, SessionStatus } from '../lib/types'

const STATUS_LABEL: Record<SessionStatus, string> = {
  selecting: 'Selecting',
  awaiting_payment: 'Awaiting payment',
  verifying_fiat: 'Verifying',
  pending: 'Confirming',
  partially_paid: 'Partially paid',
  wrong_asset_recovered: 'Recovered',
  expired: 'Expired',
  under_review: 'Under review',
  completed: 'Paid',
  declined: 'Declined',
}

const STATUS_DOT: Record<SessionStatus, string> = {
  selecting: 'bg-[#7c7c78]',
  awaiting_payment: 'bg-[#6c93ff]',
  verifying_fiat: 'bg-[#6c93ff]',
  pending: 'bg-[#6c93ff]',
  partially_paid: 'bg-[#e0b15e]',
  wrong_asset_recovered: 'bg-[#35c08a]',
  expired: 'bg-[#e0b15e]',
  under_review: 'bg-[#6c93ff]',
  completed: 'bg-[#35c08a]',
  declined: 'bg-[#f0616b]',
}

const FIAT_METHOD: Record<FiatChannel, string> = {
  transfer: 'NIP bank transfer',
  card: 'Verve card •••• 4821',
  bank: 'Bank account debit',
  ussd: 'GTBank USSD *737#',
}

const FIAT_RAIL: Record<FiatChannel, RailId> = {
  transfer: 'fiat_bank_transfer',
  card: 'fiat_card',
  bank: 'fiat_pay_with_bank',
  ussd: 'fiat_ussd',
}

function Trigger({
  children,
  onClick,
  accent,
}: {
  children: ReactNode
  onClick: () => void
  accent?: boolean
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        'rounded-[6px] border px-2 py-1.5 text-left text-[11.5px] font-medium leading-[1.35] transition-colors',
        accent
          ? 'border-[#2b4a9e] bg-[#12224a] text-[#c7d7ff] hover:border-[#3b6bf6] hover:bg-[#172a58] hover:text-white'
          : 'border-white/10 bg-white/[0.03] text-[#c9c9c4] hover:border-white/20 hover:bg-white/[0.07] hover:text-white',
      )}
    >
      {children}
    </button>
  )
}

function GroupLabel({ children }: { children: ReactNode }) {
  return (
    <p className="mb-2 font-mono text-[11px] font-medium uppercase tracking-[0.16em] text-[#8f8f8a]">
      {children}
    </p>
  )
}

export function SimulatorBar({
  session,
  onOpenWebhook,
}: {
  session: CheckoutController
  onOpenWebhook: () => void
}) {
  const [open, setOpen] = useState(false)
  const { status, merchant, asset, network } = session
  const fiatRail = FIAT_RAIL[session.fiatChannel]

  return (
    <>
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-x-0 bottom-0 z-[59] h-10 bg-gradient-to-t from-canvas to-transparent"
      />
      <div className="fixed inset-x-0 bottom-0 z-[60] px-2 pb-2 sm:px-4 sm:pb-3">
        <div className="mx-auto max-w-[1120px] overflow-hidden rounded-[14px] border border-white/10 bg-[#0a0a0a] text-[#f4f4f2] shadow-pop">
          <div className="flex items-center gap-2 px-2.5 py-2 sm:px-3">
            <button
              type="button"
              onClick={() => setOpen((current) => !current)}
              aria-expanded={open}
              className="flex min-w-0 flex-1 items-center gap-2.5 text-left"
            >
              <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-[6px] border border-white/10 bg-white/[0.04] text-[#8fa9ff]">
                <Terminal size={14} />
              </span>
              <span className="shrink-0 text-[11.5px] font-semibold text-white">Demo controls</span>
              <span className="hidden h-3.5 w-px bg-white/10 sm:block" />
              <span className="hidden items-center gap-1.5 sm:flex">
                <span className={cn('h-1.5 w-1.5 rounded-full', STATUS_DOT[status])} />
                <span className="font-mono text-[11px] uppercase tracking-[0.08em] text-[#9a9a95]">
                  {STATUS_LABEL[status]}
                </span>
              </span>
              {session.embed ? (
                <span className="hidden rounded-[4px] bg-[#12224a] px-1.5 py-0.5 font-mono text-[11px] uppercase tracking-[0.06em] text-[#8fa9ff] md:inline">
                  Modal
                </span>
              ) : null}
              <span className="ml-auto flex items-center gap-1 font-mono text-[11px] uppercase tracking-[0.08em] text-[#8f8f8a]">
                {open ? 'Hide' : 'Open'}
                {open ? <ChevronDown size={13} /> : <ChevronUp size={13} />}
              </span>
            </button>

            <div className="flex shrink-0 items-center gap-1">
              <button
                type="button"
                onClick={onOpenWebhook}
                className="relative flex h-7 items-center gap-1.5 rounded-[6px] border border-white/10 bg-white/[0.04] px-2 text-[11px] font-medium text-[#c9c9c4] transition-colors hover:bg-white/[0.09] hover:text-white"
              >
                <Webhook size={12} />
                <span className="hidden sm:inline">Webhook</span>
                <span className="rounded bg-[#12224a] px-1 font-mono text-[11px] font-semibold text-[#8fa9ff]">
                  {session.events.length}
                </span>
              </button>
              <button
                type="button"
                onClick={() => session.resetSession()}
                aria-label="Reset session"
                title="Reset session"
                className="flex h-7 w-7 items-center justify-center rounded-[6px] border border-white/10 bg-white/[0.04] text-[#9a9a95] transition-colors hover:bg-white/[0.09] hover:text-white"
              >
                <RotateCcw size={12} />
              </button>
            </div>
          </div>

          {open ? (
            <div className="max-h-[56vh] overflow-y-auto border-t border-white/10 px-3 pb-3 pt-3">
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                <div>
                  <GroupLabel>Merchant scenario</GroupLabel>
                  <div className="space-y-1.5">
                    {MERCHANTS.map((item) => {
                      const active = item.id === merchant.id
                      return (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => session.resetSession(item)}
                          className={cn(
                            'flex w-full items-center justify-between gap-2 rounded-[6px] border px-2 py-1.5 text-left transition-colors',
                            active
                              ? 'border-[#3b6bf6] bg-[#12224a]'
                              : 'border-white/10 bg-white/[0.03] hover:bg-white/[0.07]',
                          )}
                        >
                          <span className="min-w-0">
                            <span className="block truncate text-[11.5px] font-semibold text-[#f4f4f2]">
                              {item.shortName}
                            </span>
                            <span className="block truncate font-mono text-[11px] uppercase tracking-[0.06em] text-[#8f8f8a]">
                              {item.currency} · {item.settleTo}
                            </span>
                          </span>
                          <span className="mono shrink-0 text-[11px] text-[#9a9a95]">
                            {formatMoney(item.amount, item.currency)}
                          </span>
                        </button>
                      )
                    })}
                  </div>
                </div>

                <div>
                  <GroupLabel>Fiat triggers</GroupLabel>
                  <div className="grid grid-cols-2 gap-1.5">
                    <Trigger onClick={() => session.simulateFiatReceived()} accent>
                      Transfer received
                    </Trigger>
                    <Trigger onClick={() => session.simulateDecline()}>Card declined</Trigger>
                    <Trigger onClick={() => session.simulatePartial('fiat')}>Partial transfer</Trigger>
                    <Trigger
                      onClick={() => session.complete(fiatRail, FIAT_METHOD[session.fiatChannel])}
                    >
                      Complete payment
                    </Trigger>
                    <Trigger onClick={() => session.expireSession('fiat')}>Expire account</Trigger>
                  </div>
                </div>

                <div>
                  <GroupLabel>Crypto triggers</GroupLabel>
                  <div className="grid grid-cols-2 gap-1.5">
                    <Trigger
                      onClick={() =>
                        session.startPending('chain', 'on_chain', `${asset} on ${network.name}`)
                      }
                      accent
                    >
                      Mempool detected
                    </Trigger>
                    <Trigger onClick={() => session.simulatePartial('crypto')}>
                      Underpaid −1 USDT
                    </Trigger>
                    <Trigger onClick={() => session.simulateWrongAsset()}>Wrong asset</Trigger>
                    <Trigger onClick={() => session.expireSession('crypto')}>Quote expired</Trigger>
                    <Trigger onClick={() => session.simulateUnderReview()}>KYT review</Trigger>
                    <Trigger
                      onClick={() => session.complete('on_chain', `${asset} on ${network.name}`)}
                    >
                      Complete payment
                    </Trigger>
                  </div>
                </div>

                <div>
                  <GroupLabel>Session</GroupLabel>
                  <div className="space-y-1.5">
                    <button
                      type="button"
                      role="switch"
                      aria-checked={session.embed}
                      onClick={() => session.setEmbed(!session.embed)}
                      className="flex w-full items-center justify-between gap-2 rounded-[6px] border border-white/10 bg-white/[0.03] px-2 py-1.5 text-left transition-colors hover:bg-white/[0.07]"
                    >
                      <span className="flex items-center gap-1.5 text-[11.5px] font-medium text-[#c9c9c4]">
                        <MonitorSmartphone size={12} />
                        Storefront modal
                      </span>
                      <span
                        className={cn(
                          'relative h-4 w-7 shrink-0 rounded-full transition-colors',
                          session.embed ? 'bg-[#3b6bf6]' : 'bg-white/15',
                        )}
                      >
                        <span
                          className={cn(
                            'absolute top-0.5 h-3 w-3 rounded-full bg-white transition-all',
                            session.embed ? 'left-3.5' : 'left-0.5',
                          )}
                        />
                      </span>
                    </button>

                    <button
                      type="button"
                      role="switch"
                      aria-checked={session.mode === 'live'}
                      onClick={() =>
                        session.setMode(session.mode === 'live' ? 'sandbox' : 'live')
                      }
                      className="flex w-full items-center justify-between gap-2 rounded-[6px] border border-white/10 bg-white/[0.03] px-2 py-1.5 text-left transition-colors hover:bg-white/[0.07]"
                    >
                      <span className="flex items-center gap-1.5 text-[11.5px] font-medium text-[#c9c9c4]">
                        <span
                          className={cn(
                            'h-1.5 w-1.5 rounded-full',
                            session.mode === 'live' ? 'bg-[#35c08a]' : 'bg-[#e0b15e]',
                          )}
                        />
                        {session.mode === 'live' ? 'Live mode' : 'Sandbox mode'}
                      </span>
                      <span className="font-mono text-[11px] uppercase tracking-[0.08em] text-[#8f8f8a]">
                        Toggle
                      </span>
                    </button>

                    <div className="grid grid-cols-2 gap-1.5">
                      <Trigger onClick={onOpenWebhook}>Open inspector</Trigger>
                      <Trigger onClick={() => session.resetSession()}>Reset session</Trigger>
                    </div>

                    <p className="mono pt-0.5 text-[11px] leading-[1.5] text-[#8f8f8a]">
                      {session.activeRail} · {session.events.length} events
                    </p>
                  </div>
                </div>
              </div>
            </div>
          ) : null}
        </div>
      </div>
    </>
  )
}
