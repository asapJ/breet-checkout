import { cn, formatCountdown } from '../lib/format'

interface CountdownProps {
  seconds: number | null
  className?: string
  size?: 'sm' | 'md' | 'lg'
  tone?: 'default' | 'warn' | 'muted' | 'light'
  showIcon?: boolean
}

export function Countdown({
  seconds,
  className,
  size = 'md',
  tone = 'default',
  showIcon = false,
}: CountdownProps) {
  if (seconds === null) return null
  const urgent = seconds <= 120
  const resolvedTone = urgent && tone === 'default' ? 'warn' : tone

  return (
    <span
      role="timer"
      aria-label={`${Math.floor(seconds / 60)} minutes ${seconds % 60} seconds remaining`}
      className={cn(
        'num inline-flex items-center gap-1.5 font-mono font-medium tabular-nums',
        size === 'sm' && 'text-[12px]',
        size === 'md' && 'text-[14px]',
        size === 'lg' && 'text-[19px]',
        resolvedTone === 'default' && 'text-ink',
        resolvedTone === 'warn' && 'text-warnText',
        resolvedTone === 'muted' && 'text-faint',
        resolvedTone === 'light' && 'text-white',
        className,
      )}
    >
      {showIcon ? (
        <span
          className={cn(
            'inline-block h-1.5 w-1.5 rounded-full',
            urgent ? 'animate-pulse bg-warn' : 'bg-ok',
          )}
        />
      ) : null}
      {formatCountdown(seconds)}
    </span>
  )
}
