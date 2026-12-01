# FinanceFlow — Live Crypto Markets & Paper-Trading Platform

[![CI](https://github.com/binhphanbp/finance-flow/actions/workflows/ci.yml/badge.svg)](https://github.com/binhphanbp/finance-flow/actions/workflows/ci.yml)
![Next.js](https://img.shields.io/badge/Next.js-16.4-black?logo=next.js)
![React](https://img.shields.io/badge/React-19-149eca?logo=react)
![TypeScript](https://img.shields.io/badge/TypeScript-5-3178c6?logo=typescript)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-v4-06b6d4?logo=tailwindcss)

**Live Production**: [https://finance-flow-xi-dusky.vercel.app](https://finance-flow-xi-dusky.vercel.app)

> **Engineering Case Study**: Re-architecting a 3-year-old static HTML/SCSS/Grunt landing site into a production-ready **Next.js 16 App Router FinTech platform** featuring a 3-tier resilient market data pipeline (CoinGecko ISR → Binance Klines/WebSocket → deterministic fallback), real-time USD/VND FX conversion, interactive price charts, a `$10,000` paper-trading portfolio sandbox with RFC-4180 CSV ledger exports, live WebSocket price alerts, staking yield projections, global `⌘K` search, PWA manifest, JSON-LD SEO, and compliance/security pages.

---

## 30-Second Recruiter & Product Walkthrough

Explore every production workflow immediately (zero signup required):

1. **Press `Ctrl + K` (or `⌘K`)** anywhere to jump to live tokens, pages, security docs, articles, or toggle **live `USD ⇄ VND` pricing**.
2. **Visit `/tokens` → click any coin (e.g., Bitcoin, Solana, or Chainlink)** to inspect real multi-timeframe charts (`24H / 7D / 30D / 1Y` backed by CoinGecko + Binance Klines), the **24H Intraday Range Bar**, live open position PnL, **WebSocket Price Alerts**, and instant simulated Buy/Sell orders.
3. **Open `/portfolio`** to manage your `$10,000` paper-trading workspace—searchable custom **Asset Picker**, live **Asset Allocation Donut Chart**, real-time unrealized PnL, persistent `localStorage` state, **1-click CSV Ledger Export**, active Price Alerts, and *Reset $10K*.
4. **Test the Staking Yield Simulator & Interactive Product Tour on `/`** and inspect **Security & Architecture (`/security`)**, **Privacy (`/legal/privacy`)**, and **Terms (`/legal/terms`)**.

---

## Legacy Modernization: Before vs After

| Dimension | Legacy Source (2023) | Modernized FinanceFlow (2026) |
|---|---|---|
| **Architecture** | 8 duplicated static `.html` files + Grunt | **Next.js 16 (App Router)**, React Server Components, SSG (`48` static routes) & API Route Handlers |
| **Styling & UX** | Compiled SCSS + global overrides | **Tailwind CSS v4** (`@theme inline` design tokens), responsive `360px`–`1440px+` layout, WCAG Skip Link & PWA Manifest |
| **Market Data** | 4 hardcoded tokens with identical mock values | **18 live crypto assets** with official logos, CoinGecko ISR + Binance Klines/WebSocket stream + live USD/VND FX |
| **Product Depth** | Static marketing copy & dead links | **Multi-Timeframe Charts**, **`$10K` Paper Portfolio**, **CSV Export**, **Live Price Alerts**, **Staking Calculator**, **Watchlist**, **`⌘K` Palette** |
| **Forms & Backend** | Vanilla JS DOM validation | **React Hook Form + Zod v4** shared schemas, IP rate limiting, `/api/health`, optional **Resend / Webhook** delivery (`.env.example`) |
| **Trust, SEO & Ops** | No tests, no legal pages, no CI | **21 Vitest unit/API tests**, **GitHub Actions CI**, Security/Privacy/Terms pages, JSON-LD SEO, dynamic OG image, security headers |

---

## System Architecture

```mermaid
flowchart LR
    Browser["Client Browser (React 19 PWA)"]
    WS["Binance Public WebSocket (1.6s Throttled Batch)"]
    NextServer["Next.js 16 App Router + API Routes"]
    Gecko["CoinGecko Markets & Chart API (ISR)"]
    BinanceRest["Binance 24h Ticker & Klines (Tier-2)"]
    FX["Open Exchange Rates USD/VND (6h ISR)"]
    Notify["Optional Resend / Lead Webhook"]
    LocalStore["localStorage (Portfolio, Alerts, Watchlist, FX Pref)"]

    Browser <-->|"Live miniTicker stream + Price Alerts"| WS
    Browser <-->|"GET /api/market, /api/market/[id]/chart, /api/health"| NextServer
    NextServer -->|"Tier-1"| Gecko
    NextServer -.->|"Tier-2 Failover"| BinanceRest
    NextServer -->|"Live FX"| FX
    NextServer -.->|"POST /api/contact & /api/newsletter"| Notify
    Browser <-->|"Persistent sandbox + CSV export"| LocalStore
```

### Key Engineering Decisions

- **3-Tier Market & Chart Resilience ([src/lib/market-service.ts](src/lib/market-service.ts))**: Every upstream API enforces `AbortSignal.timeout` and cascades cleanly (`CoinGecko ISR → Binance REST / Klines → Deterministic Modelled Curve`), paired with throttled `1.6s` WebSocket tick batching to keep charts and tables live without React render thrashing.
- **Pure, Testable Financial & Security Core ([src/lib/finance.ts](src/lib/finance.ts))**: Portfolio PnL, weighted cost basis, daily compound staking projections, 24h range calculations, price alert evaluation, and RFC-4180 CSV generation (with spreadsheet formula-injection neutralization) are isolated pure TypeScript functions covered by Vitest.
- **Real-World Deployment Readiness**: Includes `.env.example` with optional Resend email and generic webhook dispatchers ([src/lib/notifications.ts](src/lib/notifications.ts)), `/api/health` observability endpoint, IP sliding-window rate limiting ([src/lib/rate-limit.ts](src/lib/rate-limit.ts)), PWA [manifest.ts](src/app/manifest.ts), structured JSON-LD (`WebApplication`, `Article`, `FAQPage`), and HTTP security headers in [next.config.ts](next.config.ts).

---

## Tech Stack

- **Core**: Next.js 16.4 (Turbopack), React 19, TypeScript 5 (strict)
- **Styling & Motion**: Tailwind CSS v4, `DM Sans` (`next/font/google`), Motion (`motion/react`), Embla Carousel, Lucide React
- **Data Visualization**: Recharts 3 (Interactive Area Charts & Portfolio Allocation Donut)
- **Forms & Validation**: React Hook Form + Zod v4
- **Testing & CI**: Vitest 5 (Unit + Route Handler Integration) + GitHub Actions

---

## Local Development & Production Configuration

```bash
npm install
cp .env.example .env.local   # Optional: configure Resend or Webhook for live form delivery
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

### Verification Scripts

```bash
npm run typecheck  # Strict TypeScript check
npm run lint       # ESLint (Next.js core-web-vitals + TypeScript)
npm test           # Run Vitest unit & API integration suite (21 tests)
npm run build      # Production build & static/SSG route generation
```
