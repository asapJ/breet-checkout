import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from 'react'
import { CheckCircle2, CircleAlert, Info, X } from 'lucide-react'
import type { ToastMessage } from '../lib/types'
import { cn } from '../lib/format'

interface ToastContextValue {
  notify: (toast: Omit<ToastMessage, 'id'>) => void
}

const ToastContext = createContext<ToastContextValue>({ notify: () => {} })

export function useToast() {
  return useContext(ToastContext)
}

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<ToastMessage[]>([])
  const counter = useRef(0)
  const timers = useRef<number[]>([])

  const dismiss = useCallback((id: number) => {
    setToasts((prev) => prev.filter((toast) => toast.id !== id))
  }, [])

  const notify = useCallback(
    (toast: Omit<ToastMessage, 'id'>) => {
      counter.current += 1
      const id = counter.current
      setToasts((prev) => [...prev.slice(-2), { ...toast, id }])
      const timer = window.setTimeout(() => dismiss(id), 3600)
      timers.current.push(timer)
    },
    [dismiss],
  )

  useEffect(() => {
    return () => timers.current.forEach((timer) => window.clearTimeout(timer))
  }, [])

  return (
    <ToastContext.Provider value={{ notify }}>
      {children}
      <div
        role="status"
        aria-live="polite"
        aria-atomic="false"
        className="pointer-events-none fixed inset-x-0 bottom-[76px] z-[80] flex flex-col items-center gap-2 px-4 sm:bottom-[84px] sm:items-end sm:px-5"
      >
        {toasts.map((toast) => (
          <div
            key={toast.id}
            className={cn(
              'pointer-events-auto flex w-full max-w-[360px] animate-toastIn items-start gap-3 rounded-[12px] border border-white/10 bg-[color:var(--toast-bg)] px-3.5 py-3 text-[color:var(--toast-fg)] shadow-pop',
            )}
          >
            <span
              className={cn(
                'mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full',
                toast.tone === 'success' && 'text-ok',
                toast.tone === 'error' && 'text-bad',
                (!toast.tone || toast.tone === 'default') && 'text-[#8fa9ff]',
              )}
            >
              {toast.tone === 'success' ? (
                <CheckCircle2 size={17} strokeWidth={2.4} />
              ) : toast.tone === 'error' ? (
                <CircleAlert size={17} strokeWidth={2.4} />
              ) : (
                <Info size={17} strokeWidth={2.4} />
              )}
            </span>
            <div className="min-w-0 flex-1">
              <p className="text-[13px] font-semibold leading-5">{toast.title}</p>
              {toast.description ? (
                <p className="mt-0.5 text-[12px] leading-[1.5] opacity-70">{toast.description}</p>
              ) : null}
            </div>
            <button
              type="button"
              onClick={() => dismiss(toast.id)}
              aria-label="Dismiss notification"
              className="mt-0.5 rounded-md p-0.5 opacity-50 transition-opacity hover:opacity-100"
            >
              <X size={14} />
            </button>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  )
}
