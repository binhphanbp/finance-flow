# FinanceFlow — Live Crypto Markets & Paper-Trading Platform

[![CI](https://github.com/binhphanbp/finance-flow/actions/workflows/ci.yml/badge.svg)](https://github.com/binhphanbp/finance-flow/actions/workflows/ci.yml)
![Next.js](https://img.shields.io/badge/Next.js-16.4-black?logo=next.js)
![React](https://img.shields.io/badge/React-19-149eca?logo=react)
![TypeScript](https://img.shields.io/badge/TypeScript-5-3178c6?logo=typescript)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-v4-06b6d4?logo=tailwindcss)

**Live Demo**: [https://finance-flow-xi-dusky.vercel.app](https://finance-flow-xi-dusky.vercel.app)

> **Engineering Case Study**: Re-architecting a 3-year-old static HTML/SCSS/Grunt marketing site into a full-featured **Next.js 16 App Router FinTech platform** featuring live cryptocurrency WebSocket streaming, interactive financial charts, a `$10,000` paper-trading portfolio sandbox, staking yield projections, global `⌘K` command search, and dual `USD ⇄ VND` currency support.

---

## 30-Second Recruiter Walkthrough

Try these 4 interactive highlights right away (zero sign-up required):

1. **Press `Ctrl + K` (or `⌘K`)** anywhere to search live crypto prices, jump to articles, switch `USD ⇄ VND`, or trigger quick actions.
2. **Visit `/tokens` → click any coin (e.g., Bitcoin or Solana)** to explore multi-timeframe Recharts curves (`24H / 7D / 30D / 1Y`), supply progress, and place a simulated Buy/Sell order.
3. **Open `/portfolio`** to inspect your live `$10,000` paper-trading workspace—asset allocation donut chart, real-time unrealized PnL ticking against WebSocket feeds, quick order ticket, and persistent `localStorage` state (with one-click *Reset $10K Demo*).
4. **Scroll to the Staking Yield Simulator on `/`** to adjust deposit size, choose a Proof-of-Stake asset, toggle daily compounding, and watch the projected growth curve update instantly.

---

## Legacy Modernization: Before vs After

| Dimension | Legacy Source (2023) | Modernized FinanceFlow (2026) |
|---|---|---|
| **Architecture** | 8 duplicated static `.html` files + Grunt | **Next.js 16 (App Router)**, React Server Components, SSG & Route Handlers |
| **Styling** | Compiled SCSS + global overrides | **Tailwind CSS v4** (`@theme inline` design tokens) + responsive fluid typography |
| **Market Data** | 4 hardcoded tokens with identical mock values | **18 live crypto assets** via CoinGecko ISR + Binance fallback + live WebSocket stream |
| **Product Depth** | Marketing copy only, dead placeholder links | Interactive **Price Charts**, **`$10K` Paper Trading Portfolio**, **Staking Calculator**, **Watchlist**, **`⌘K` Palette** |
| **Forms & API** | Vanilla DOM validation, no server endpoints | **React Hook Form + Zod v4** shared schemas + rate-limited Next.js API Route Handlers |
| **Quality & Ops** | No tests, no CI, no error boundaries | **Vitest unit suite**, **GitHub Actions CI**, `error.tsx` / `loading.tsx`, security headers |

---

## System Architecture

```mermaid
flowchart LR
    Browser["Client Browser (React 19)"]
    WS["Binance Public WebSocket (Throttled 1.6s Batch)"]
    NextServer["Next.js 16 App Router + Route Handlers"]
    Gecko["CoinGecko Markets & Chart API (ISR Cache)"]
    Fallback["Deterministic Modelled Fallback"]
    LocalStore["Versioned localStorage (Paper Portfolio & USD/VND)"]

    Browser <-->|"Live miniTicker stream"| WS
    Browser <-->|"GET /api/market & /api/market/[id]/chart"| NextServer
    NextServer -->|"revalidate: 60s / 300s"| Gecko
    NextServer -.->|"Graceful fallback on 429/timeout"| Fallback
    Browser <-->|"Persistent $10K sandbox + watchlist"| LocalStore
```

### Key Engineering Decisions

- **Throttled WebSocket Batching (`1.6s` flush window)**: Incoming Binance `@miniTicker` frames are buffered in a mutable `Map` ref and flushed in a single batched React state update—preventing main-thread render thrashing during high market volatility while preserving live price flashes.
- **Zero-Crash Graceful Degradation**: Every external API request enforces an `AbortSignal.timeout` and cascades cleanly (`CoinGecko ISR → Binance REST → Modelled Snapshot`), guaranteeing zero broken screens even under strict public API rate limits.
- **Pure Testable Financial Engine ([src/lib/finance.ts](src/lib/finance.ts))**: PnL calculations, weighted average cost basis, daily compound staking schedules, trading fees, and `Intl.NumberFormat` multi-currency formatting (`USD` / `VND`) are isolated as pure TypeScript functions covered by **Vitest**.
- **Shared Client/Server Validation & Protection**: [src/lib/schemas.ts](src/lib/schemas.ts) drives both React Hook Form (`zodResolver`) and API routes (`/api/contact`, `/api/newsletter`), paired with sliding-window rate limiting ([src/lib/rate-limit.ts](src/lib/rate-limit.ts)) and HTTP security headers in [next.config.ts](next.config.ts).

---

## Tech Stack

- **Core**: Next.js 16.4 (Turbopack), React 19, TypeScript 5 (strict)
- **Styling & Animation**: Tailwind CSS v4, `DM Sans` (`next/font/google`), Motion (`motion/react`), Embla Carousel, Lucide React
- **Data Visualization**: Recharts 3 (Interactive Area Charts & Portfolio Allocation Donut)
- **Forms & Validation**: React Hook Form + Zod v4
- **Testing & CI**: Vitest 5 + GitHub Actions

---

## Local Development

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

### Verification Scripts

```bash
npm run typecheck  # Strict TypeScript check
npm run lint       # ESLint (Next.js core-web-vitals + TypeScript)
npm test           # Run Vitest unit test suite
npm run build      # Production build & static route generation
```
