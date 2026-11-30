# FinanceFlow

A modern cryptocurrency trading & portfolio platform re-engineered from a legacy static HTML/SCSS/Grunt project into a production-ready **Next.js 16 (App Router)** web application.

## Tech Stack

- **Framework**: [Next.js 16](https://nextjs.org/) (App Router, Server Components, Static Generation, Route Handlers)
- **UI & Styling**: [React 19](https://react.dev/), [Tailwind CSS v4](https://tailwindcss.com/), `DM Sans` via `next/font/google`
- **Language**: [TypeScript 5](https://www.typescriptlang.org/) (strict mode)
- **Motion & Carousel**: [Motion](https://motion.dev/) (`prefers-reduced-motion` aware) & [Embla Carousel](https://www.embla-carousel.com/)
- **Forms & Validation**: [React Hook Form](https://react-hook-form.com/) + [Zod v4](https://zod.dev/) (shared client & server schemas)
- **Icons & Assets**: [Lucide React](https://lucide.dev/) + `next/image` (AVIF/WebP optimization)

## Pages & Features

- **Home (`/`)**: Floating 3D planet hero, Investors strip, asymmetric Crypto Portfolio Bento Grid, Daily Rewards & Desktop showcase, Explore CTA banner, Embla Testimonials Carousel, Get Started + accessible YouTube Video Modal, Latest News, and iOS/Android Download cards.
- **About (`/about`)**: Core Values grid, Mission & Story, sticky 2014–2026 Timeline, Team showcase, and Investors.
- **Pricing (`/pricing`)**: Interactive Monthly / Annual (Save 20%) billing switcher with 3 structured tiers linked directly to pre-filled Contact inquiries.
- **Tokens (`/tokens`)**: Live search, category filtering (`Layer 1`, `Payments`, `DeFi`), sortable Market Cap & Price columns, 7D SVG trend sparklines, and official project links.
- **Blog (`/blog` & `/blog/[slug]`)**: Featured horizontal post, interactive newsletter signup (`/api/newsletter`), category tabs, working pagination, statically generated dynamic article pages, reading time, and share bar.
- **Contact (`/contact`)**: Validated contact form (`/api/contact`) with plan pre-fill support, direct email channels, and animated FAQ Accordion.
- **Custom 404 (`not-found.tsx`) & SEO**: Branded 404 screen, OpenGraph metadata, `sitemap.xml`, and `robots.txt`.

## Getting Started

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) to view the app.

## Scripts

```bash
npm run dev        # Start local development server
npm run typecheck  # Run TypeScript compiler check
npm run lint       # Run ESLint (Next.js core-web-vitals + TypeScript)
npm run build      # Build production bundle
npm run start      # Start production server
```
