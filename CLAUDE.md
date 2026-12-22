# HealthProcure Intel — Global Healthcare Procurement Intelligence Platform

## Architecture

Design: see `DESIGN.md` (Kaur Care, Wabi-Sabi layout, sage/terracotta/cream palette). The HealthProcure Intel web pages are closed; only its API remains.

Before making any Kaur Care content or copy (reels, covers, stories, carousels, captions, comments or website copy), read `.claude/skills/kaur-care-style/SKILL.md`. The website itself follows `DESIGN.md`.

TypeScript/Node.js full-stack platform that aggregates global healthcare procurement data:
- **Scraper pipeline**: Playwright scraper for TED Europa; API-based scrapers for SAM.gov (official Get Opportunities API), UK Contracts Finder and Find a Tender Service (OCDS APIs), World Bank, CanadaBuys, WHO Procurement (via UNGM) and NHS Supply Chain (SCCL notices via the UK Find a Tender OCDS feed)
- **PostgreSQL via Supabase**: Normalized schema with currency standardization, regional benchmarks
- **Secure API tier**: Express API with tiered API key authentication (free/basic/pro/enterprise)
- **B2B Dashboard**: Tailwind CSS + Chart.js analytics dashboard for procurement visualization
- **Monetization**: Stripe subscription webhooks to provision/revoke API keys

## Commands

```bash
npm install          # Install dependencies
npm run dev          # Start dev server with hot reload (tsx watch)
npm run build        # Compile TypeScript to dist/
npm start            # Run compiled server
npm run scrape       # Run all scrapers
npm run scrape:ted   # Scrape TED Europa only
npm run scrape:sam   # Scrape SAM.gov only
npm run migrate      # Run database migrations
npm run seed         # Seed sample procurement data
npm test             # Run tests (vitest)
npm run typecheck    # Type-check without emitting
```

## Environment Variables

Copy `.env.example` to `.env` and fill in all values. Required:

| Variable | Purpose |
|---|---|
| `SUPABASE_URL` | Supabase project URL |
| `SUPABASE_ANON_KEY` | Supabase anonymous key |
| `SUPABASE_SERVICE_ROLE_KEY` | Supabase service role key (server-side) |
| `STRIPE_SECRET_KEY` | Stripe API key for subscriptions |
| `STRIPE_WEBHOOK_SECRET` | Stripe webhook signing secret |
| `API_PORT` | Server port (default 3000) |
| `RESEND_API_KEY` | Optional — powers tender alert emails via Resend |
| `ALERT_FROM_EMAIL` | Optional — sender address for alert emails |

## Project Layout

- `src/server.ts` — Express entry point with API routing
- `src/config/index.ts` — Zod-validated env configuration
- `src/db/schema.sql` — Supabase PostgreSQL schema
- `src/db/client.ts` — Supabase client singleton
- `src/db/seed.ts` — Sample healthcare procurement data
- `src/scraper/base.ts` — Abstract Playwright scraper base class
- `src/scraper/api-base.ts` — Abstract API-based scraper base class (no browser needed)
- `src/scraper/persist.ts` — Upserts scraped tenders/awards into Supabase
- `src/scraper/sources/ted.ts` — TED Europa scraper (Playwright)
- `src/scraper/sources/sam.ts` — SAM.gov scraper (official api.sam.gov Get Opportunities API — needs SAM_GOV_API_KEY)
- `src/scraper/sources/govcon.ts` — GovCon API scraper (govconapi.com, third-party aggregator over the same federal data — needs GOVCON_API_KEY, persists under `sam_gov` source)
- `src/scraper/sources/who.ts` — WHO Procurement scraper (WHO notices via UNGM public search, unverified endpoint — see file comment)
- `src/scraper/sources/nhs-supply-chain.ts` — NHS Supply Chain scraper (SCCL-buyer notices filtered from the UK Find a Tender OCDS feed)
- `src/scraper/sources/contracts-finder.ts` — Contracts Finder scraper (OCDS API, unverified endpoint — see file comment)
- `src/scraper/sources/find-a-tender.ts` — Find a Tender Service scraper (OCDS API, unverified endpoint — see file comment)
- `src/scraper/sources/uk-category-map.ts` — Keyword/CPV classifier for UK service & goods tenders
- `src/scraper/run.ts` — Scraper orchestrator with CLI flags
- `src/api/middleware/auth.ts` — API key authentication + tier enforcement
- `src/api/routes/tenders.ts` — Tender listing/filtering API
- `src/api/routes/awards.ts` — Contract awards API
- `src/api/routes/analytics.ts` — Dashboard statistics + benchmarks
- `src/api/routes/stripe-webhooks.ts` — Stripe subscription lifecycle
- `src/utils/currency.ts` — Multi-currency conversion (30+ currencies)
- `src/utils/logger.ts` — Structured JSON logging
- `src/utils/email.ts` — Resend email client for alert notifications
- `src/alerts/notifier.ts` — Matches saved tender alerts and emails digests after each scrape
- `src/types/index.ts` — TypeScript type definitions
- `design-archive/healthprocure/` — closed HealthProcure Intel pages (B2B landing, docs, products, blog, tender SEO pages, changelog, support, dashboard). Their URLs redirect to `/`. The API and Stripe webhooks still run.
- `public/wabi-sabi.css` — shared geometry for the NHS tools (see `DESIGN.md`)
- `tests/` — Vitest unit tests

## Conventions

- All env access goes through `src/config/index.ts` (Zod-validated)
- Use structured JSON logging via `src/utils/logger.ts`
- Stripe webhook payloads must be verified with signature before processing
- Never store customer PII in logs
- API keys use `hpi_` prefix followed by 64 hex characters
- Currency values are always normalized to USD for comparison
