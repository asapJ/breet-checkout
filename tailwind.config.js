/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        canvas: 'var(--canvas)',
        surface: 'var(--surface)',
        surface2: 'var(--surface-2)',
        surface3: 'var(--surface-3)',
        line: 'var(--border)',
        lineStrong: 'var(--border-strong)',
        ink: 'var(--text)',
        muted: 'var(--text-2)',
        faint: 'var(--text-3)',
        brand: 'var(--brand)',
        brandHover: 'var(--brand-hover)',
        brandSoft: 'var(--brand-soft)',
        link: 'var(--link)',
        ok: 'var(--ok)',
        okText: 'var(--ok-text)',
        okSoft: 'var(--ok-soft)',
        warn: 'var(--warn)',
        warnText: 'var(--warn-text)',
        warnSoft: 'var(--warn-soft)',
        bad: 'var(--bad)',
        badText: 'var(--bad-text)',
        badSoft: 'var(--bad-soft)',
      },
      fontFamily: {
        sans: ['"Plus Jakarta Sans Variable"', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        mono: ['"JetBrains Mono Variable"', 'ui-monospace', 'SFMono-Regular', 'monospace'],
      },
      boxShadow: {
        card: 'var(--shadow-card)',
        pop: 'var(--shadow-pop)',
        btn: '0 1px 2px rgba(13,13,11,.12)',
      },
      keyframes: {
        rise: {
          from: { opacity: '0', transform: 'translateY(10px)' },
          to: { opacity: '1', transform: 'translateY(0)' },
        },
        fade: {
          from: { opacity: '0' },
          to: { opacity: '1' },
        },
        panel: {
          from: { opacity: '0', transform: 'translateY(6px)' },
          to: { opacity: '1', transform: 'translateY(0)' },
        },
        scan: {
          '0%': { transform: 'translateX(-100%)' },
          '100%': { transform: 'translateX(300%)' },
        },
        draw: {
          from: { strokeDashoffset: '48' },
          to: { strokeDashoffset: '0' },
        },
        pingSoft: {
          '0%': { transform: 'scale(1)', opacity: '0.55' },
          '80%, 100%': { transform: 'scale(1.9)', opacity: '0' },
        },
        shimmer: {
          '0%': { backgroundPosition: '200% 0' },
          '100%': { backgroundPosition: '-200% 0' },
        },
        bar: {
          from: { transform: 'scaleX(0)' },
          to: { transform: 'scaleX(1)' },
        },
        sheet: {
          from: { opacity: '0', transform: 'translateY(14px) scale(.99)' },
          to: { opacity: '1', transform: 'translateY(0) scale(1)' },
        },
        toastIn: {
          from: { opacity: '0', transform: 'translateY(8px) scale(.98)' },
          to: { opacity: '1', transform: 'translateY(0) scale(1)' },
        },
        drawer: {
          from: { transform: 'translateX(100%)' },
          to: { transform: 'translateX(0)' },
        },
      },
      animation: {
        rise: 'rise .5s cubic-bezier(.22,.8,.3,1) both',
        fade: 'fade .25s ease both',
        panel: 'panel .22s cubic-bezier(.22,.8,.3,1) both',
        scan: 'scan 1.3s ease-in-out infinite',
        draw: 'draw .5s cubic-bezier(.65,0,.35,1) .15s both',
        pingSoft: 'pingSoft 1.8s cubic-bezier(0,0,.2,1) infinite',
        shimmer: 'shimmer 1.8s linear infinite',
        sheet: 'sheet .24s cubic-bezier(.22,.8,.3,1) both',
        toastIn: 'toastIn .2s cubic-bezier(.22,.8,.3,1) both',
        drawer: 'drawer .28s cubic-bezier(.22,.8,.3,1) both',
      },
    },
  },
  plugins: [],
}
