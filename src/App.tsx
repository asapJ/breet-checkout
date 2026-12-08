import { useCallback, useState } from 'react'
import { Analytics } from '@vercel/analytics/react'
import { ArrowUpRight, ShieldCheck, X } from 'lucide-react'
import { OrderSummary } from './components/OrderSummary'
import { PaymentPanel } from './components/PaymentPanel'
import { SimulatorBar } from './components/SimulatorBar'
import { StorefrontBackdrop } from './components/StorefrontBackdrop'
import { ThemeToggle } from './components/ThemeToggle'
import { WebhookDrawer } from './components/WebhookDrawer'
import { useToast } from './components/Toast'
import { SESSION_ID } from './lib/data'
import { cn } from './lib/format'
import { useCheckout } from './lib/useCheckout'
import { useTheme } from './lib/useTheme'

function Wordmark() {
  return (
    <div className="flex items-center gap-2.5">
      <span className="flex h-[30px] w-[30px] items-center justify-center rounded-[8px] bg-ink text-[17px] font-bold leading-none text-canvas">
        <span className="-top-px relative">b</span>
      </span>
      <div className="flex items-baseline gap-1.5">
        <span className="text-[15.5px] font-bold tracking-[-0.04em] text-ink">breet</span>
        <span className="text-[12px] font-medium text-faint">checkout</span>
      </div>
    </div>
  )
}

function ModePill({
  session,
  onToggle,
}: {
  session: ReturnType<typeof useCheckout>
  onToggle: () => void
}) {
  const live = session.mode === 'live'
  return (
    <button
      type="button"
      onClick={onToggle}
      aria-pressed={live}
      aria-label={`${live ? 'Live' : 'Sandbox'} mode. Switch to ${live ? 'sandbox' : 'live'} mode.`}
      className={cn(
        'flex h-8 items-center gap-1.5 rounded-full border px-2.5 font-mono text-[12px] font-medium uppercase tracking-[0.08em] transition-colors',
        live
          ? 'border-[color:rgba(14,159,110,0.3)] bg-okSoft text-okText dark:border-[color:rgba(53,192,138,0.3)]'
          : 'border-[color:rgba(217,145,0,0.28)] bg-warnSoft text-warnText dark:border-[color:rgba(224,177,94,0.28)]',
      )}
    >
      <span className={cn('h-1.5 w-1.5 rounded-full', live ? 'bg-ok' : 'bg-warn')} />
      {live ? 'Live' : 'Sandbox'}
    </button>
  )
}

export default function App() {
  const session = useCheckout()
  const { theme, toggle } = useTheme()
  const { notify } = useToast()
  const [drawerOpen, setDrawerOpen] = useState(false)

  const openDrawer = useCallback(() => setDrawerOpen(true), [])
  const closeDrawer = useCallback(() => setDrawerOpen(false), [])

  const handleModeToggle = () => {
    const next = session.mode === 'live' ? 'sandbox' : 'live'
    session.setMode(next)
    notify({
      title: next === 'live' ? 'Live mode enabled' : 'Back in sandbox',
      description:
        next === 'live'
          ? 'Visual only — this prototype still simulates every payment.'
          : 'Simulated rails and test data are active.',
    })
  }

  const handleReturn = () => {
    notify({
      title: `Returning to ${session.merchant.name}`,
      description: `${session.merchant.storeHost} · this is a prototype, so no navigation happens.`,
    })
  }

  const card = (
    <div className="board animate-rise grid md:grid-cols-[360px_1fr] lg:grid-cols-[420px_1fr]">
      <OrderSummary session={session} onReturn={handleReturn} />
      <section className="min-w-0 bg-surface p-5 sm:p-7 lg:p-9">
        <PaymentPanel session={session} onOpenWebhook={openDrawer} />
      </section>
    </div>
  )

  const trust =
    session.category === 'fiat'
      ? `PCI-DSS compliant · Instant ${session.merchant.currency} bank and card processing`
      : 'Instant fiat settlement · AML/KYT protected'

  return (
    <div className="relative min-h-[100dvh]">
      {session.embed ? <StorefrontBackdrop merchant={session.merchant} /> : null}

      {session.embed ? (
        <div className="relative z-10 mx-auto flex min-h-[100dvh] w-full max-w-5xl flex-col justify-center px-3 pb-24 pt-5 sm:px-5">
          <div className="mb-2 flex items-center justify-between gap-3 text-white/85">
            <span className="mono truncate text-[12px] tracking-tight">
              breet-checkout.js
              <span className="hidden sm:inline"> · storefront modal</span>
            </span>
            <button
              type="button"
              onClick={() => session.setEmbed(false)}
              className="flex h-7 shrink-0 items-center gap-1.5 rounded-full border border-white/25 bg-black/30 px-2.5 text-[12px] font-semibold backdrop-blur transition-colors hover:bg-black/45"
            >
              <X size={12} />
              <span className="hidden sm:inline">Close preview</span>
              <span className="sm:hidden">Close</span>
            </button>
          </div>
          <div className="animate-sheet overflow-hidden rounded-[18px] shadow-pop ring-1 ring-black/30">
            {card}
          </div>
          <p className="mx-auto mt-3 w-fit rounded-full bg-black/45 px-3 py-1 text-center text-[12px] font-medium text-white/90 backdrop-blur-sm">
            Drop-in checkout on {session.merchant.storeHost} · powered by Breet
          </p>
        </div>
      ) : (
        <>
          <header className="relative z-10 mx-auto flex w-full max-w-[1120px] items-center justify-between gap-3 px-4 py-5 sm:px-6 md:py-7">
            <Wordmark />
            <div className="flex items-center gap-1.5 sm:gap-2">
              <span className="mono mr-1 hidden items-center gap-1.5 text-[12px] text-faint xl:flex">
                <span className="h-1 w-1 rounded-full bg-brand" />
                {SESSION_ID}
              </span>
              <button
                type="button"
                onClick={() =>
                  notify({ title: 'Help centre', description: 'Support is not wired up in this prototype.' })
                }
                className="hidden h-8 items-center gap-1 rounded-full border border-line bg-surface px-2.5 text-[12px] font-medium text-muted transition-colors hover:text-ink sm:flex"
              >
                Help
                <ArrowUpRight size={11} />
              </button>
              <ModePill session={session} onToggle={handleModeToggle} />
              <ThemeToggle theme={theme} onToggle={toggle} />
            </div>
          </header>

          <main className="relative z-10 mx-auto w-full max-w-[1120px] px-3 pb-28 pt-1 sm:px-6 md:pb-32">
            {card}

            <footer className="mt-6 flex flex-col items-center gap-2 px-2 text-center">
              <p className="flex flex-wrap items-center justify-center gap-x-1.5 gap-y-1 text-[12px] leading-5 text-muted">
                <ShieldCheck size={13} className="shrink-0 text-ok" />
                <span>
                  Secured by <span className="font-semibold text-ink">Breet</span> · {trust}
                </span>
              </p>
              <div className="flex items-center gap-3 font-mono text-[12px] uppercase tracking-[0.1em] text-faint">
                <span>Terms</span>
                <span aria-hidden="true">/</span>
                <span>Privacy</span>
                <span aria-hidden="true">/</span>
                <span>Support</span>
                <span aria-hidden="true" className="hidden sm:inline">/</span>
                <span className="hidden sm:inline">Breet Business</span>
              </div>
            </footer>
          </main>
        </>
      )}

      <SimulatorBar session={session} onOpenWebhook={openDrawer} />

      <WebhookDrawer
        open={drawerOpen}
        onClose={closeDrawer}
        events={session.events}
        mode={session.mode}
      />
      <Analytics />
    </div>
  )
}
