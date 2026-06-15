# Frontend Backend Alignment Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Replace frontend mock/toast-only behavior with backend-backed data and actions while preserving the existing UI layout and styling.

**Architecture:** Add small backend endpoints for missing frontend concepts, reuse existing auth/commerce/team/live modules where possible, then add frontend data/action clients that keep component markup and classes intact. The frontend should use backend data with static local data only as loading/error continuity, not as the primary source.

**Tech Stack:** Next.js App Router, React 18, FastAPI, Pydantic, SQLAlchemy, pytest.

---

### Task 1: Backend Site Data API

**Files:**
- Create: `api/app/schemas/site.py`
- Create: `api/app/services/site_data_service.py`
- Create: `api/app/routers/site.py`
- Modify: `api/app/main.py`
- Test: `api/tests/test_site_router.py`

- [ ] Write tests for `/api/site/snapshot`, `/api/site/ai-predictions`, `/api/site/stats`, and `/api/site/live-center/{slug}`.
- [ ] Implement response models matching the current frontend data shapes.
- [ ] Build the service from existing team registry and deterministic published data.
- [ ] Register the router.
- [ ] Run `cd api && pytest tests/test_site_router.py -q`.

### Task 2: Backend Interaction APIs

**Files:**
- Modify: `api/app/db/models.py`
- Create: `api/alembic/versions/20260611_0007_add_watchlist_newsletter.py`
- Create: `api/app/schemas/engagement.py`
- Create: `api/app/routers/engagement.py`
- Modify: `api/app/main.py`
- Test: `api/tests/test_engagement_router.py`

- [ ] Write tests for watchlist add/list/delete and newsletter subscribe.
- [ ] Add `WatchlistItem` and `NewsletterSubscription` models.
- [ ] Implement authenticated watchlist endpoints and public newsletter endpoint.
- [ ] Register the router.
- [ ] Run `cd api && pytest tests/test_engagement_router.py -q`.

### Task 3: Checkout Completion Endpoint

**Files:**
- Modify: `api/app/schemas/commerce.py`
- Modify: `api/app/routers/commerce.py`
- Test: `api/tests/test_commerce_checkout_router.py`

- [ ] Write tests for creating a checkout session from a product.
- [ ] Implement a backend checkout response that creates/reuses an order and returns a local completion URL.
- [ ] Keep provider-specific payment details behind this response so a real provider can replace it later.
- [ ] Run `cd api && pytest tests/test_commerce_checkout_router.py -q`.

### Task 4: Frontend API Client and Auth Wiring

**Files:**
- Create: `lib/apiClient.ts`
- Modify: `components/auth/CompactAuthCard.tsx`
- Modify: `app/page.tsx`
- Modify: `lib/premiumAccess.ts`

- [ ] Add a shared client for backend base URL, JSON requests, and token storage.
- [ ] Submit login/register forms to backend auth endpoints.
- [ ] Preserve current auth card markup and classes.
- [ ] Replace homepage auth modal demo behavior with the same auth client.

### Task 5: Frontend Data Wiring Without Visual Changes

**Files:**
- Modify: `app/page.tsx`
- Modify: `app/matches/page.tsx`
- Modify: `app/live/page.tsx`
- Modify: `app/ai-predictions/page.tsx`
- Modify: `app/pro-reports/page.tsx`
- Modify: `app/stats/page.tsx`
- Modify: `components/live-center/LiveCenterPage.tsx`

- [ ] Load backend site data for home, matches, live, predictions, reports, stats, and live-center pages.
- [ ] Keep existing static data as initial/loading continuity.
- [ ] Do not change class names, spacing, text hierarchy, or layout structure unless required for data props.

### Task 6: Frontend Actions

**Files:**
- Modify: `app/checkout/page.tsx`
- Modify: `components/ai-predictions/AIPredictionsPage.tsx`
- Modify: `components/pro-reports/ProReportsPage.tsx`
- Modify: `components/secondary/SecondaryLayout.tsx`
- Modify: `components/live-center/LiveCenterFooter.tsx`

- [ ] Wire checkout button to backend checkout endpoint.
- [ ] Wire watchlist buttons to backend watchlist endpoint.
- [ ] Wire newsletter subscribe buttons to backend newsletter endpoint.
- [ ] Leave visual classes untouched.

### Task 7: Verification

- [ ] Run targeted backend tests.
- [ ] Run full backend pytest if dependencies are available.
- [ ] Run frontend lint/build if dependencies are available.
- [ ] Report any dependency or external-provider blockers with exact command output.
