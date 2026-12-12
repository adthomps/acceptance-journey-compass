# Rounding out the experience

Today the app has: front-door chooser, three tracks (Merchant, Acquiring Partner, Tech Integrator), Move Assessment and plan, AI move plan (rule-based mock), comparison, guides library, carts, rollout plan (integrators), resources, assistant and saved plans (mock skeletons), and exports (prompt, JSON blueprint, HTML guide).

## 1. Flow gaps (highest value)
- One "My move" hub per track: assessment result, AI plan, saved plans and guide progress in one place, with a clear "what to do next".
- Connect the two planners: assessment answers prefill the AI plan form, and the AI plan links back to the phased plan.
- Acquiring Partner rollout plan, matching the integrator one (boarding waves, pricing, stored data, reporting).
- Guide progress that survives a page change within the visit (shared per-visit store), plus "continue where you left off".
- Import a JSON blueprint to restore a plan (the reverse of export).

## 2. Finding things
- Global search across guides, comparison rows and resources, scoped to the current track.
- Guides page filters by risk level and "in my plan".
- Glossary: Authorize.net term → Visa Acceptance term (ARB → Recurring Billing, CIM → TMS, etc.).

## 3. UI states and polish (APT)
- Consistent empty, loading, error and not-found states on every page (saved plans, AI plan errors, unknown guide).
- Breadcrumbs and a "back to plan" link on guide pages.
- Mobile pass on comparison tables and the header track switch.
- Accessibility pass: focus order, skip link, checkbox labels, contrast of teal on dark.
- Print-friendly guide view (browser print of the HTML guide).

## 4. Trust and content governance
- "Last reviewed" date and reviewer status on each guide and comparison row, with a "needs Visa Acceptance review" badge.
- A content-review page listing every item still TBD or unverified (sandbox sign-up, GitHub & SDKs, pseudo-code snippets).
- Feedback link per guide ("this step is wrong") that opens a prefilled email; no backend.

## 5. System readiness for later swaps (still skeletons)
- Keep AssistantProvider, PlanStore and the AI plan generator as interfaces; add a simple settings page showing "Preview mode: built-in rules, demo account".
- Page titles, descriptions and share images per page; sitemap.
- Basic usage events placeholder (no tracking service).

## Technical details
- New: `src/lib/plans/progress.ts` (per-visit guide/plan progress), `src/lib/migration/glossary.ts`, `src/lib/migration/acquirer-rollout.ts`, routes `$track.my-move.tsx`, `$track.glossary.tsx`, `$track.search.tsx`, `review.tsx`.
- Optional `reviewedOn` / `status` fields on HowToGuide and Mapping.
- Blueprint import validates against schemaVersion 4 with zod.
- Tests: acquirer rollout coverage, assessment→AI-plan prefill, blueprint round-trip, glossary/search track scoping.
- No Lovable Cloud and no AI model, per project memory.

## Suggested order
1 → 3 → 2 → 4 → 5.

## Optional ideas
- Side-by-side "before/after" code view for each API mapping.
- Cutover-day runbook generator from the plan.
