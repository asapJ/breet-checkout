# Breet Unified Checkout — interactive prototype

A fully client-side prototype of Breet's unified fiat + crypto hosted checkout.
Every rail, state and webhook is simulated in the browser — there is no backend
and no network call leaves the page.

Built with **React 19 · TypeScript · Vite · Tailwind CSS · lucide-react**.

## Run it

```bash
npm install
npm run dev      # http://localhost:5173
```

```bash
npm run build    # type-check + production bundle in dist/
npm run preview  # serve the production build
npm run lint     # oxlint
```

## Deploy

The site is a static Vite bundle — no server, no environment variables, no
network calls at runtime. `vercel.json` pins the build:

```json
{ "framework": "vite", "installCommand": "npm ci",
  "buildCommand": "npm run build", "outputDirectory": "dist" }
```

**From the dashboard:** import `asapJ/breet-checkout` at
[vercel.com/new](https://vercel.com/new). Vercel reads `vercel.json`, so the
framework, install/build commands and output directory are already set — accept
the defaults and deploy. Node is pinned to 22.x via `engines` in `package.json`
(Vite 8 needs ≥ 20.19).

**From the CLI:**

```bash
npm i -g vercel
vercel          # preview URL
vercel --prod   # production
```

The config also adds long-lived caching for the hashed `/assets/*` files, an
SPA rewrite so any path serves `index.html`, and `nosniff` /
`Referrer-Policy` / `Permissions-Policy` headers. `public/robots.txt` keeps
this mock prototype out of search results; delete that file when you want the
demo indexed.

## What's inside

### Left slab — merchant & order
“The credential and the counter”: an engraved ink panel with the merchant
monogram, oversized tabular amount, order reference, line items, fee, and a
context-aware status card (dedicated-account timer, rate lock, partial-payment
shortfall, settled receipt, etc.).

### Right panel — payment flows
| Rail | Flow |
| --- | --- |
| **Bank transfer** | Dedicated NIP virtual account, copyable number/amount, 30-min account expiry |
| **Card** | Brand-detecting formatted inputs, test cards, 3-D Secure OTP step |
| **Bank** | Bank picker, NUBAN name enquiry, authorization |
| **USSD** | Bank selector with live `*737*000*…*amount#` string |
| **Pay with Breet** | In-app approval QR with zero-gas confirmation timer |
| **Exchange Pay** | Exchange picker (Binance Pay, Busha, Quidax, …) + approval hand-off |
| **Crypto Wallet** | Asset → network picker, deterministic QR + exact amount + copyable address |

### State machine
`selecting → awaiting_payment → verifying_fiat / pending → completed`, plus
`partially_paid`, `wrong_asset_recovered`, `expired`, `under_review`, and
`declined`. Terminal screens include the unified receipt and a pausable
5-second auto-redirect countdown.

### Demo & QA bar
The fixed dark bar at the bottom is the pitch tool:

- **State triggers** — transfer received, card declined, partial transfer,
  mempool, underpaid, wrong asset, expiries, KYT review, complete payment.
- **Merchant presets** — Lagos Luxe (NGN), Accra Cloud (GHS), Pan-African
  Travel (USD).
- **Session switches** — hosted page ↔ storefront modal (embed), sandbox ↔ live.
- **Webhook inspector** — live event list, normalized JSON payload, and a fake
  `x-breet-signature` header; fiat and crypto share one schema with
  `payment_category` / `payment_rail`.

### Theme
Light and dark are driven by CSS variables and `darkMode: 'class'`. The theme is
applied before React mounts to avoid a flash, persisted under `breet-theme`,
and reflected in the browser `theme-color`.

## Notes

- All QR codes are deterministic SVG generated from the payload string — no
  external images or network requests.
- Copy actions use the Clipboard API with an inline “Copied” confirmation.
- Layout is tested from 375 px up; focus states are visible and animations
  respect `prefers-reduced-motion`.
- Mock data (banks, USSD prefixes, assets, networks, addresses, exchanges, test
  cards) lives in `src/lib/data.ts`.

## Source map

```
src/
  components/    # OrderSummary, PaymentPanel, FiatPanel, CryptoPanel, StatusViews,
                 # SimulatorBar, WebhookDrawer, QRCode, Countdown, CopyButton, Toast…
  lib/
    useCheckout.ts  # session state machine, timers, webhook event log
    data.ts         # merchants, banks, assets, networks, exchanges, test cards
    types.ts        # domain types
    format.ts       # money / crypto / address formatting helpers
  index.css      # design tokens, slab engraving, component classes
```

Prototype only. Nothing here moves real money.
