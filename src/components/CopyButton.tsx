import { useState } from 'react'
import { Check, Copy } from 'lucide-react'
import { cn } from '../lib/format'
import { useToast } from './Toast'

interface CopyButtonProps {
  value: string
  label?: string
  copiedLabel?: string
  className?: string
  iconOnly?: boolean
  ariaLabel?: string
  variant?: 'inline' | 'ghost' | 'solid' | 'dark'
  onCopied?: () => void
}

async function writeClipboard(value: string) {
  try {
    await navigator.clipboard.writeText(value)
    return true
  } catch {
    try {
      const area = document.createElement('textarea')
      area.value = value
      area.style.position = 'fixed'
      area.style.opacity = '0'
      document.body.appendChild(area)
      area.select()
      document.execCommand('copy')
      document.body.removeChild(area)
      return true
    } catch {
      return false
    }
  }
}

export function CopyButton({
  value,
  label = 'Copy',
  copiedLabel = 'Copied',
  className,
  iconOnly = false,
  ariaLabel,
  variant = 'inline',
  onCopied,
}: CopyButtonProps) {
  const [copied, setCopied] = useState(false)
  const { notify } = useToast()

  const handleCopy = async () => {
    const ok = await writeClipboard(value)
    if (!ok) {
      notify({ title: 'Could not copy', description: 'Select the value and copy it manually.', tone: 'error' })
      return
    }
    setCopied(true)
    onCopied?.()
    window.setTimeout(() => setCopied(false), 1800)
  }

  return (
    <button
      type="button"
      onClick={handleCopy}
      aria-label={ariaLabel ?? `${label} ${value}`}
      className={cn(
        'inline-flex items-center justify-center gap-1.5 rounded-[7px] font-semibold transition-all duration-150',
        variant === 'inline' &&
          'h-8 border border-line bg-surface px-2.5 text-[12px] text-muted hover:border-lineStrong hover:text-ink',
        variant === 'ghost' && 'h-8 px-2 text-[12px] text-link hover:bg-brandSoft',
        variant === 'solid' && 'h-9 bg-brand px-3 text-[12px] text-white hover:bg-brandHover',
        variant === 'dark' &&
          'h-7 border border-white/15 bg-white/[0.05] px-2 text-[12px] text-[#c9c9c4] hover:bg-white/[0.1] hover:text-white',
        copied && 'border-ok text-okText',
        copied && variant === 'dark' && 'border-[color:rgba(53,192,138,0.4)] text-[#7ee7bd]',
        className,
      )}
    >
      {copied ? <Check size={13} strokeWidth={3} /> : <Copy size={13} />}
      {!iconOnly ? <span>{copied ? copiedLabel : label}</span> : null}
    </button>
  )
}
