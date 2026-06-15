# World Cup Match Intelligence

This repository now contains two parts:

- `api/`: FastAPI backend for auth, commerce, schedule, live data, predictions, and agent/report workflows.
- `app/`, `components/`, `lib/`: Next.js App Router frontend for the desktop homepage experience.

## Frontend scope

The homepage is positioned as a premium AI World Cup match intelligence product for the US market:

- no chat UI
- no casino styling
- no pricing cards on the homepage
- sourced prediction previews are generated through GPT plus web search when requested
- locked board rows stay in Source check / Pending state until a sourced prediction is generated

## Frontend files

- `app/page.tsx`
- `components/Header.tsx`
- `components/Hero.tsx`
- `components/FeaturedMatchCard.tsx`
- `components/TodayMatchCard.tsx`
- `components/LiveMatchCard.tsx`
- `components/PredictionBoard.tsx`
- `components/ProReportCard.tsx`
- `components/TrustedDataStrip.tsx`
- `components/Footer.tsx`
- `lib/mockData.ts`

## Current restoration status

Latest UI restoration work is focused on matching the reference image more tightly without changing page structure:

- strengthened hero stadium layering and heading density
- added functional side rail arrows to the horizontal content sections
- tightened Today / Live / Pro Reports card proportions
- refined the Pro Reports cover treatment toward report-cover styling
- tightened trusted-data and footer spacing for closer reference alignment
- refined the login route so the form floats higher inside one shared hero image panel instead of reading like a separate split layout
- tuned the login mobile/compact view so the form no longer sinks to the bottom and the player image reads as one uninterrupted backdrop
- locked the login hero to a reference-style overlay layout so compact widths still preserve the poster-plus-floating-form composition
- tightened the login overlay proportions again so the headline block and floating form align closer to the reference spacing
- stripped the login page header back to a logo-only variant so it matches the standalone reference mock instead of the shared content-page nav
- compressed the login card and lowered the left poster copy so the overall composition tracks the reference poster proportions more closely
- forced the login page to keep a landscape poster composition from medium widths upward instead of collapsing too early into a tall form layout
- tightened the login hero height and regrouped the left poster copy so the panel reads closer to the compact reference mock
- softened the login panel outlines so the outer frame and floating card edge read closer to the reference instead of looking over-bounded
- reduced the remaining login outlines again and leaned more on subtle shadow layering so the card edges feel less drawn-in
- removed most of the visible login page strokes and switched the separation to very soft inset edge shading for a less boxed-in look
- ran a shared-shell consistency pass across secondary routes to tighten header/footer density, reduce dark-card heaviness, normalize hero typography, and clean up route-specific UI anomalies
- implemented the confirmed reference-image restoration pass for `/login`, `/live`, `/matches`, `/ai-predictions`, `/pro-reports`, `/stats`, and `/about` using real HTML/CSS components, packaged flags, report covers, social icons, and shared dark Header/Footer styling

## Multi-page route status

The reference-based secondary route set is now wired into the frontend:

- `app/login/page.tsx`
- `app/live/page.tsx`
- `app/matches/page.tsx`
- `app/ai-predictions/page.tsx`
- `app/pro-reports/page.tsx`
- `app/stats/page.tsx`
- `app/about/page.tsx`
- shared shell components in `components/SiteHeader.tsx`, `components/SiteFooter.tsx`, `components/PageHero.tsx`, `components/TeamFlagPng.tsx`

Current work on these routes is still restoration-oriented:

- follow the collage in `public/assets/design-reference/all-pages-reference-collage.png`
- keep the dark editorial dashboard visual system
- use packaged PNG report covers and circular flag assets
- avoid adding chat UI, pricing sections, or unrelated modules
- the login page now uses a single shared hero background with the form card overlaid on top, matching the reference structure more closely
- the latest pass further tightens shared type scale, header and footer density, homepage hero stat wrapping, and route-page vertical rhythm to stay closer to the reference collage

## Run the frontend

If your shell PATH is broken on this machine, use the bundled Node runtime from Codex:

```powershell
& "C:/Users/Administrator/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/bin/node.exe" ./.tools/pnpm-exe/package/dist/pnpm.mjs install
& "C:/Users/Administrator/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/bin/node.exe" ./node_modules/next/dist/bin/next lint
& "C:/Users/Administrator/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/bin/node.exe" ./node_modules/next/dist/bin/next build
```

## Backend note

The primary prediction path is natural-language sourced search: `/api/predictions/sourced-search` and `/api/agent/chat` use GPT plus Tavily-backed web search. API-Football fixture routes remain legacy/optional for verified fixture workflows, but they are not required for the main sourced-search readiness check.

Prediction board rows must stay locked or marked as Source check / Pending unless a sourced GPT result exists. Do not present unsourced local fallback picks as real recommendations.
