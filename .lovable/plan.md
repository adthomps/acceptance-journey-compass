# Step-by-step guides library

## Goal
Add task-based, numbered walkthroughs that sit on top of today's area pages (mappings, checklist, watch-outs). Each walkthrough answers "how do I do X on Visa Acceptance, coming from Authorize.net?", tailored to the Merchant or Partner track.

## What the user gets
- A **Guides** page per track (`/merchant/guides`, `/partner/guides`), filterable by type: Portal (no code), Low code, API (developer).
- Each guide page (`/$track/guides/$guideId`) shows:
  - who it is for, time estimate, skill level (No code / Low code / Developer), prerequisites
  - numbered steps, each with what to do, where to click or which call to make, and "Authorize.net used to…" notes
  - copyable snippets for low-code and API steps (HTML button, curl, JSON payload)
  - "How to confirm it worked" check at the end, and related guides
  - step ticks per visit, plus the existing Export menu (prompt, HTML guide, blueprint) for that one guide
- Area pages (Portal, Hosted, APIs, Portfolio) list their related guides.
- The assistant also searches guide steps and links to the matching guide.

## Starter guide set
Merchant: Portal (no code)
1. Set up users and roles, turn on two-step sign-in
2. Run a sale, refund and void in the Virtual Terminal
3. Find a transaction and export reports for reconciliation
4. Rebuild fraud filters as rules, in watch-only mode first

Merchant: Low code
5. Create a Pay by Link and share it as a link, QR code or site button
6. Replace an Authorize.net payment button on your website
7. Set up invoicing with branding and reminders
8. Move recurring billing customers without double charges

Merchant: API (developer)
9. Create sandbox keys and sign a first request with an SDK
10. Replace AIM or createTransactionRequest with a REST payment
11. Swap Accept.js for Microform or Unified Checkout
12. Move stored customer profiles (CIM) to tokens
13. Subscribe to webhooks and verify signatures (replacing Silent Post)
14. Replace SIM, DPM and SOAP integrations

Partner
15. Model your portfolio hierarchy
16. Board a merchant manually, then with the Boarding API
17. Choose portfolio keys vs per-merchant keys
18. Plan and run a pilot wave, then full waves
19. Set up partner support roles and portfolio reporting

All steps are drafted from public information and carry a "Verify against official documentation" note; portal menu paths and screen names are marked as needing confirmation by Visa Acceptance.

## Technical details
- `src/lib/migration/types.ts`: `HowToGuide { id, track: "merchant" | "partner", kind: "portal" | "lowcode" | "api", area, title, summary, minutes, prerequisites[], steps: { id, title, body, snippet?, authnetNote? }[], verify[], related[] }`.
- `src/lib/migration/howto.ts`: guide data plus `guidesFor(track, kind?)` and `guideById(track, id)` selectors (keeps content.ts from growing).
- Routes: `$track.guides.tsx` (list, `kind` in URL search), `$track.guides.$guideId.tsx` (detail, notFound for an unknown or other-track id). Header nav gets "Guides"; `segmentInOtherTrack` treats `guides` as shared, a guide detail maps to the other track's list.
- Components: `HowToSteps` (numbered steps with ticks, copy button for snippets) reused on the detail page.
- Export builders accept a single guide and render its steps in the prompt, HTML and blueprint (blueprint schemaVersion 3).
- `searchContent` also scores guide titles and steps; sources can point to a guide.
- Tests: selectors never return other-track guides, every `related` id exists, every guide has steps and a verify list, export includes steps, routing matches the new paths.
- AGENTS.md: rule that walkthroughs live in howto.ts and go through its selectors.

## Optional ideas
- Glossary page (Authorize.net term → Visa Acceptance term).
- FAQ per track and a "Day 1 after cutover" runbook.
- Decision helpers: "Which hosted option fits me?" and "Which key model fits my portfolio?".
- Screenshots of portal screens once Visa Acceptance supplies them.
