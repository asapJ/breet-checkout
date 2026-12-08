import { ShoppingBag } from 'lucide-react'
import type { Merchant } from '../lib/types'
import { formatMoney } from '../lib/format'

const STORE_COPY: Record<
  string,
  { kicker: string; title: string; sub: string; cta: string; products: Array<{ name: string; price: number }> }
> = {
  mch_lagos_luxe: {
    kicker: 'New season · 2027',
    title: 'Quiet sound, loud presence.',
    sub: 'Studio-grade audio for the everyday commute, tuned in Lagos.',
    cta: 'Shop the collection',
    products: [
      { name: 'Studio over-ear', price: 185000 },
      { name: 'Everyday earbuds', price: 64000 },
      { name: 'Travel case', price: 22000 },
      { name: 'Braided cable', price: 9500 },
    ],
  },
  mch_accra_cloud: {
    kicker: 'Infrastructure',
    title: 'Ship faster across Africa.',
    sub: 'Managed cloud, payments and identity for growing teams.',
    cta: 'Start building',
    products: [
      { name: 'Starter', price: 450 },
      { name: 'Team', price: 1800 },
      { name: 'Scale', price: 4200 },
      { name: 'Enterprise', price: 12000 },
    ],
  },
  mch_pan_african: {
    kicker: 'Routes',
    title: 'One continent. Endless routes.',
    sub: 'Fly direct to 42 cities with flexible fares and no hidden fees.',
    cta: 'Find a flight',
    products: [
      { name: 'Lagos → Nairobi', price: 232 },
      { name: 'Accra → Dakar', price: 189 },
      { name: 'Nairobi → Kigali', price: 144 },
      { name: 'Cape Town → Lagos', price: 310 },
    ],
  },
}

export function StorefrontBackdrop({ merchant }: { merchant: Merchant }) {
  const copy = STORE_COPY[merchant.id] ?? STORE_COPY.mch_lagos_luxe
  const products = copy.products.slice(0, 4)

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 select-none overflow-hidden bg-[#e9e7e0] dark:bg-[#070707]"
    >
      <div className="absolute inset-0 scale-[1.02] blur-[5px] saturate-[0.9]">
        <div className="mx-auto max-w-6xl px-6 py-5 sm:px-10">
          <header className="flex items-center justify-between gap-6">
            <div className="flex items-center gap-2.5">
              <span
                className="flex h-9 w-9 items-center justify-center rounded-[10px] text-[12px] font-bold"
                style={{
                  backgroundColor: merchant.accentFrom,
                  color: merchant.accentText,
                }}
              >
                {merchant.monogram}
              </span>
              <span className="text-[15px] font-bold tracking-[-0.02em] text-[#0d0d0b] dark:text-[#f4f4f2]">
                {merchant.name}
              </span>
            </div>
            <nav className="hidden items-center gap-6 text-[12px] font-medium text-[#57574f] dark:text-[#9a9a95] sm:flex">
              <span>Shop</span>
              <span>Collections</span>
              <span>Journal</span>
              <span>About</span>
            </nav>
            <div className="flex items-center gap-3 text-[#57574f] dark:text-[#9a9a95]">
              <span className="text-[11px] font-medium">Search</span>
              <span className="relative flex h-8 w-8 items-center justify-center rounded-full border border-[#cfcfc7] dark:border-[#343434]">
                <ShoppingBag size={14} />
                <span className="absolute -right-0.5 -top-0.5 flex h-4 w-4 items-center justify-center rounded-full bg-[#0d0d0b] text-[10px] font-bold text-white dark:bg-[#f4f4f2] dark:text-[#0d0d0b]">
                  2
                </span>
              </span>
            </div>
          </header>

          <section className="mt-12 grid gap-8 lg:grid-cols-[1.1fr_0.9fr] lg:items-center">
            <div>
              <p className="font-mono text-[10px] font-medium uppercase tracking-[0.18em] text-[#6b6b64] dark:text-[#7c7c78]">
                {copy.kicker}
              </p>
              <h1 className="mt-3 max-w-[16ch] text-[52px] font-semibold leading-[0.98] tracking-[-0.05em] text-[#0d0d0b] dark:text-[#f4f4f2]">
                {copy.title}
              </h1>
              <p className="mt-4 max-w-[38ch] text-[14px] leading-[1.6] text-[#57574f] dark:text-[#9a9a95]">
                {copy.sub}
              </p>
              <div className="mt-6 flex items-center gap-3">
                <span className="rounded-full bg-[#0d0d0b] px-4 py-2 text-[11.5px] font-semibold text-white dark:bg-[#f4f4f2] dark:text-[#0d0d0b]">
                  {copy.cta}
                </span>
                <span className="rounded-full border border-[#cfcfc7] px-4 py-2 text-[11.5px] font-semibold text-[#57574f] dark:border-[#343434] dark:text-[#9a9a95]">
                  Our story
                </span>
              </div>
            </div>
            <div className="relative aspect-[4/3] overflow-hidden rounded-[16px] border border-[#d8d6cd] bg-[#dedcd3] dark:border-[#232323] dark:bg-[#101010]">
              <div
                className="absolute -right-10 -top-10 h-56 w-56 rounded-full opacity-80"
                style={{
                  backgroundImage: `radial-gradient(circle at 35% 35%, ${merchant.accentFrom}, ${merchant.accentTo})`,
                }}
              />
              <div className="absolute bottom-6 left-6 h-32 w-32 rounded-full border border-[#0d0d0b]/15 dark:border-white/10" />
              <div className="absolute bottom-12 left-16 h-40 w-40 rounded-full border border-[#0d0d0b]/10 dark:border-white/10" />
              <div className="absolute bottom-5 right-6 w-40 rounded-[10px] border border-black/5 bg-white/75 p-3 backdrop-blur dark:border-white/10 dark:bg-[#161616]/80">
                <p className="font-mono text-[10px] font-medium uppercase tracking-[0.14em] text-[#6b6b64] dark:text-[#7c7c78]">
                  Featured
                </p>
                <p className="mt-1 text-[12px] font-semibold text-[#0d0d0b] dark:text-[#f4f4f2]">
                  {products[0].name}
                </p>
                <p className="mt-0.5 text-[11px] font-medium text-[#57574f] dark:text-[#9a9a95]">
                  {formatMoney(products[0].price, merchant.currency)}
                </p>
              </div>
            </div>
          </section>

          <section className="mt-12 grid grid-cols-2 gap-4 lg:grid-cols-4">
            {products.map((product, index) => (
              <div key={product.name}>
                <div
                  className="aspect-[4/3] rounded-[10px] border border-[#d8d6cd] dark:border-[#232323]"
                  style={{
                    backgroundImage:
                      index % 2 === 0
                        ? `linear-gradient(145deg, ${merchant.accentFrom}44, #dedcd3)`
                        : 'linear-gradient(145deg, #dedcd3, #e9e7e0)',
                  }}
                />
                <p className="mt-2 text-[11.5px] font-semibold text-[#0d0d0b] dark:text-[#f4f4f2]">
                  {product.name}
                </p>
                <p className="mt-0.5 text-[10.5px] text-[#57574f] dark:text-[#9a9a95]">
                  {formatMoney(product.price, merchant.currency)}
                </p>
              </div>
            ))}
          </section>
        </div>
      </div>
      <div className="absolute inset-0 bg-[#0d0d0b]/30 dark:bg-black/75" />
    </div>
  )
}
