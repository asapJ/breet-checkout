import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { Terminal, X } from 'lucide-react'
import type { Mode, WebhookEvent } from '../lib/types'
import { cn, formatClock } from '../lib/format'
import { CopyButton } from './CopyButton'

function dotFor(type: string) {
  if (type.endsWith('completed')) return 'bg-[#35c08a]'
  if (type.endsWith('failed') || type.endsWith('expired')) return 'bg-[#f0616b]'
  if (type.endsWith('partially_paid')) return 'bg-[#e0b15e]'
  if (type.endsWith('pending') || type.endsWith('under_review')) return 'bg-[#6c93ff]'
  if (type.endsWith('wrong_asset_recovered')) return 'bg-[#b18cff]'
  return 'bg-[#7c7c78]'
}

function renderJson(value: unknown, depth: number): ReactNode {
  if (value === null || value === undefined) {
    return <span className="json-null">null</span>
  }
  if (typeof value === 'string') {
    return <span className="json-str">&quot;{value}&quot;</span>
  }
  if (typeof value === 'number') {
    return <span className="json-num">{String(value)}</span>
  }
  if (typeof value === 'boolean') {
    return <span className="json-bool">{String(value)}</span>
  }
  if (Array.isArray(value)) {
    if (value.length === 0) return <span className="text-[#7c7c78]">[]</span>
    return (
      <>
        <span className="text-[#7c7c78]">[</span>
        {value.map((item, index) => (
          <div key={index} style={{ paddingLeft: 14 }}>
            {renderJson(item, depth + 1)}
            {index < value.length - 1 ? <span className="text-[#8f8f8a]">,</span> : null}
          </div>
        ))}
        <span className="text-[#7c7c78]">]</span>
      </>
    )
  }
  if (typeof value === 'object') {
    const entries = Object.entries(value as Record<string, unknown>)
    if (entries.length === 0) return <span className="text-[#7c7c78]">{'{}'}</span>
    return (
      <>
        <span className="text-[#7c7c78]">{'{'}</span>
        {entries.map(([key, child], index) => (
          <div key={key} style={{ paddingLeft: 14 }}>
            <span className="json-key">&quot;{key}&quot;</span>
            <span className="text-[#7c7c78]">: </span>
            {renderJson(child, depth + 1)}
            {index < entries.length - 1 ? <span className="text-[#8f8f8a]">,</span> : null}
          </div>
        ))}
        <span className="text-[#7c7c78]">{'}'}</span>
      </>
    )
  }
  return <span>{String(value)}</span>
}

export function WebhookDrawer({
  open,
  onClose,
  events,
  mode,
}: {
  open: boolean
  onClose: () => void
  events: WebhookEvent[]
  mode: Mode
}) {
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const closeRef = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    if (!open) return
    closeRef.current?.focus()
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose()
    }
    document.addEventListener('keydown', onKey)
    const previous = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.removeEventListener('keydown', onKey)
      document.body.style.overflow = previous
    }
  }, [onClose, open])

  useEffect(() => {
    if (events[0]?.id) setSelectedId(events[0].id)
  }, [events])

  const selected = useMemo(
    () => events.find((event) => event.id === selectedId) ?? events[0] ?? null,
    [events, selectedId],
  )

  if (!open) return null

  const json = selected ? JSON.stringify(selected.payload, null, 2) : ''

  return (
    <>
      <div
        className="fixed inset-0 z-[90] animate-fade bg-black/60 backdrop-blur-[2px]"
        onClick={onClose}
        aria-hidden="true"
      />
      <aside
        role="dialog"
        aria-modal="true"
        aria-label="Webhook inspector"
        className="fixed inset-y-0 right-0 z-[95] flex w-full max-w-[460px] animate-drawer flex-col border-l border-white/10 bg-[#070707] text-[#f4f4f2] shadow-pop"
      >
        <div className="flex items-start justify-between gap-3 border-b border-white/10 px-4 py-3.5">
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <span className="flex h-6 w-6 items-center justify-center rounded-[5px] border border-white/10 bg-white/[0.04] text-[#8fa9ff]">
                <Terminal size={13} />
              </span>
              <h2 className="text-[13px] font-semibold text-white">Webhook inspector</h2>
              <span className="rounded-[4px] border border-white/10 px-1.5 py-0.5 font-mono text-[10px] text-[#9a9a95]">
                v1
              </span>
              <span
                className={cn(
                  'ml-0.5 flex items-center gap-1 rounded-full px-1.5 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-[0.08em]',
                  mode === 'live'
                    ? 'bg-[#0b2a20] text-[#7ee7bd]'
                    : 'bg-[#2a2110] text-[#f0c87c]',
                )}
              >
                <span
                  className={cn(
                    'h-1 w-1 rounded-full',
                    mode === 'live' ? 'bg-[#35c08a]' : 'bg-[#e0b15e]',
                  )}
                />
                {mode === 'live' ? 'Live' : 'Sandbox'}
              </span>
            </div>
            <p className="mt-1 font-mono text-[10px] uppercase tracking-[0.08em] text-[#8f8f8a]">
              Normalized events · HMAC-SHA256 signed
            </p>
          </div>
          <button
            ref={closeRef}
            type="button"
            onClick={onClose}
            aria-label="Close webhook inspector"
            className="flex h-7 w-7 shrink-0 items-center justify-center rounded-[6px] border border-white/10 text-[#9a9a95] transition-colors hover:bg-white/5 hover:text-white"
          >
            <X size={15} />
          </button>
        </div>

        <div className="border-b border-white/10 px-4 py-3">
          <p className="font-mono text-[10px] font-medium uppercase tracking-[0.16em] text-[#8f8f8a]">
            Endpoint
          </p>
          <div className="mt-1.5 flex items-center gap-2 rounded-[6px] border border-white/10 bg-black/30 px-2 py-1.5">
            <span className="shrink-0 rounded-[3px] bg-[#16305a] px-1 py-0.5 font-mono text-[10px] font-bold text-[#8fa9ff]">
              POST
            </span>
            <span className="mono truncate text-[10px] text-[#c9c9c4]">
              https://merchant.example/webhooks/breet
            </span>
          </div>
        </div>

        <div className="border-b border-white/10">
          <div className="flex items-center justify-between px-4 py-2.5">
            <p className="font-mono text-[10px] font-medium uppercase tracking-[0.16em] text-[#8f8f8a]">
              Events
            </p>
            <span className="font-mono text-[10px] text-[#8f8f8a]">{events.length} received</span>
          </div>
          <div className="max-h-[132px] overflow-y-auto pb-1">
            {events.length === 0 ? (
              <p className="px-4 pb-3 text-[10.5px] text-[#8f8f8a]">No events yet.</p>
            ) : (
              events.map((event) => (
                <button
                  key={event.id}
                  type="button"
                  onClick={() => setSelectedId(event.id)}
                  className={cn(
                    'flex w-full items-center gap-2 px-4 py-1.5 text-left transition-colors',
                    selected?.id === event.id ? 'bg-white/[0.07]' : 'hover:bg-white/[0.03]',
                  )}
                >
                  <span className={cn('h-1.5 w-1.5 shrink-0 rounded-full', dotFor(event.type))} />
                  <span className="mono min-w-0 flex-1 truncate text-[10px] text-[#c9c9c4]">
                    {event.type}
                  </span>
                  <span className="mono shrink-0 text-[10px] text-[#8f8f8a]">
                    {formatClock(event.at)}
                  </span>
                </button>
              ))
            )}
          </div>
        </div>

        <div className="flex min-h-0 flex-1 flex-col">
          <div className="flex items-center justify-between px-4 py-2">
            <p className="font-mono text-[10px] font-medium uppercase tracking-[0.16em] text-[#8f8f8a]">
              Payload
            </p>
            <CopyButton value={json} label="Copy JSON" copiedLabel="Copied" variant="dark" />
          </div>
          <div className="min-h-0 flex-1 overflow-auto border-t border-white/10 bg-[#040404] px-4 py-3">
            {selected ? (
              <div className="mono text-[10px] leading-[1.8] text-[#c9c9c4]">
                {renderJson(selected.payload, 0)}
              </div>
            ) : (
              <p className="text-[10.5px] text-[#8f8f8a]">
                Trigger a payment event to inspect its payload.
              </p>
            )}
          </div>
          <div className="border-t border-white/10 px-4 py-2.5">
            <div className="flex items-center justify-between gap-2">
              <p className="font-mono text-[10px] font-medium uppercase tracking-[0.16em] text-[#8f8f8a]">
                x-breet-signature
              </p>
              <CopyButton
                value={selected?.signature ?? ''}
                label="Copy header"
                variant="dark"
              />
            </div>
            <p className="mono mt-1.5 break-all text-[10px] leading-[1.55] text-[#8f8f8a]">
              {selected?.signature ?? '—'}
            </p>
          </div>
        </div>
      </aside>
    </>
  )
}
