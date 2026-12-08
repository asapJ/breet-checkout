# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Nigerian buyers paying a merchant in Naira, and diaspora or crypto-native buyers paying the same merchant in stablecoins or other assets. They arrive from a merchant storefront, usually on a phone, and their job is to complete one payment with minimum uncertainty: confirm the amount and destination, choose a familiar rail, and know when the order is settled. Reviewers from Breet's product and engineering team also use the prototype to evaluate rails, edge states, and the normalized webhook contract.

## Product Purpose

A hosted checkout that lets a merchant accept local fiat and crypto through one integration. Success means the buyer understands exactly what they owe and where it goes, completes payment without fear of sending to the wrong place, and the merchant receives one normalized settlement event regardless of rail.

## Positioning

One session spans Nigerian fiat rails and multi-rail crypto settlement, with the same order, reference, receipt, and `checkout.session.completed` webhook. Breet's proprietary in-app rail makes a crypto payment feel as immediate and gas-free as a wallet transfer inside a consumer app.

## Operating Context

The buyer is in a checkout context, often on mobile data, sometimes switching between a banking app, a wallet, and the checkout page. Amounts, account numbers, addresses, and countdowns are copied and re-entered elsewhere. The prototype is evaluated live in a browser by Breet reviewers using a demo/QA bar.

## Capabilities and Constraints

- Client-side prototype only: every payment rail, timer, confirmation, and webhook is simulated in the browser; no backend and no real money movement.
- Must retain all fiat rails (bank transfer, card + 3DS OTP, bank authorization, USSD) and crypto rails (Pay with Breet, Exchange Pay, crypto wallet with asset/network picking and QR deposit).
- Must retain the full state set: selecting, awaiting payment, verifying fiat, pending, partially paid, wrong asset recovered, expired, under review, completed, declined.
- Must retain merchant presets (Lagos Luxe NGN, Accra Cloud GHS, Pan-African Travel USD), hosted vs. storefront-modal modes, sandbox/live switching, and the live webhook/API inspector.
- Mock banks, USSD prefixes, test cards, assets, networks, addresses, and FX rates are fixed demo data; deterministic SVG QR codes, no external image URLs.
- Responsive from 375px up; keyboard focus states; reduced-motion support.
- Terminology must stay native to Breet and the merchant; no external gateway branding.

## Brand Commitments

- Breet Business is the named platform; merchant branding appears inside the checkout session.
- The checkout should read as modern, simple, and senior-crafted rather than decorative or generic.
- Dark mode is bound to the supplied reference: a near-black background and near-white foreground, with quiet neutral borders and a single blue interactive accent. Light mode is not pinned and may be derived.

## Evidence on Hand

- Authoritative implementation plan: `/Users/prince/Downloads/breet_checkout_prototype_implementation_plan.md` (rails, copy, mock data, states).
- Working prototype in this repository with all flows and states implemented.
- No real customers, testimonials, benchmarks, certifications, or production endpoints. Future work must not invent them.

## Product Principles

1. **The destination is the product.** Amount, merchant, account/address, and network must be unmistakable before any payment action.
2. **One contract, many rails.** Fiat and crypto may look different to pay, but they settle and report identically.
3. **Progressive disclosure.** Familiar fiat first; blockchain detail appears only when the buyer chooses a crypto rail.
4. **Show the hard states.** Partial payment, wrong asset, expiry, review, and decline are first-class screens, not error afterthoughts.
5. **The demo is part of the pitch.** Reviewers must be able to reach any state in one click without breaking the customer-facing illusion.

## Accessibility & Inclusion

Mobile-first from 375px, visible focus states, reduced-motion support, readable contrast in both themes, and no reliance on colour alone for status.
