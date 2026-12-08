import { Moon, Sun } from 'lucide-react'
import type { Theme } from '../lib/types'

export function ThemeToggle({ theme, onToggle }: { theme: Theme; onToggle: () => void }) {
  const next = theme === 'dark' ? 'light' : 'dark'
  return (
    <button
      type="button"
      onClick={onToggle}
      aria-label={`Switch to ${next} theme`}
      title={`Switch to ${next} theme`}
      className="group flex h-8 w-8 items-center justify-center rounded-full border border-line bg-surface text-muted transition-colors hover:border-lineStrong hover:text-ink"
    >
      {theme === 'dark' ? (
        <Sun size={15} className="transition-transform duration-300 group-hover:rotate-45" />
      ) : (
        <Moon size={15} className="transition-transform duration-300 group-hover:-rotate-12" />
      )}
    </button>
  )
}
