# Split the whole experience into Merchant and Partner tracks

## Goal
One clean starting page asks "Who are you moving for?" — **My business (Merchant)** or **A portfolio of merchants (Partner / Portfolio)**. Every page after that is shaped by the choice: navigation, guides, comparison rows, resources, assessment questions, plan, exports, assistant answers and saved plans.

## How it works for the user
```text
/  (chooser: two large options, short description of each)
 ├── /merchant            Merchant home
 │    ├── /merchant/assess     merchant questions only
 │    ├── /merchant/plan       merchant plan + exports
 │    ├── /merchant/portal     Business Center
 │    ├── /merchant/hosted     Unified Checkout, Pay by Link, Invoicing, recurring
 │    ├── /merchant/api        REST API, webhooks, AIM/SOAP
 │    ├── /merchant/compare    merchant rows only
 │    ├── /merchant/resources  merchant + shared resources
 │    └── /merchant/ask, /merchant/saved
 └── /partner             Partner home
      ├── /partner/assess      portfolio size, boarding method, merchant integrations
      ├── /partner/plan        wave-based plan + exports
      ├── /partner/portfolio   Partner Business Center, boarding, hierarchy, meta keys
      ├── /partner/merchants   what your merchants must move (portal/hosted/api, condensed)
      ├── /partner/compare     partner rows + merchant rows tagged "for your merchants"
      ├── /partner/resources   partner + shared resources
      └── /partner/ask, /partner/saved
```
- The header shows the current track as a labelled switch ("Merchant | Partner"); switching goes to the same page in the other track when it exists, otherwise that track's home.
- The track lives in the URL, so links and saved plans always open in the right track. No browser storage.
- Old URLs (/assess, /portal, /compare, etc.) redirect to the chooser, or to /partner/portfolio for /portfolio.
- Unknown track segment shows a not-found page with links to both tracks.

## Per-page behaviour
- **Assessment:** role question removed (track decides it). Merchant: usage, dev team, stored cards. Partner: merchant count, boarding method (manual / API / both), which products your merchants use, dev team.
- **Plan:** merchant plan as today. Partner plan adds pilot wave, wave sizing by merchant count, re-boarding lead time.
- **Guides:** each guide and mapping row carries an audience tag (merchant, partner, both); pages show only matching items.
- **Exports:** prompt audience defaults to the track (Partner track offers "partner" and "developer"; Merchant offers "operations" and "developer"); HTML guide and blueprint include the track.
- **Assistant:** searches only the current track's content; source links stay in the track.
- **Saved:** list filtered by track; each saved plan records its track.
- States: empty plan (no answers yet → start assessment), empty search, empty saved list per track.

## Technical details
- Routes: `src/routes/$track.tsx` layout with `params.parse` validating `merchant | partner` (notFound otherwise) and providing the track through route context; child files `$track.assess.tsx`, `$track.plan.tsx`, etc. Partner-only (`portfolio`, `merchants`) and merchant-only (`portal`, `hosted`, `api`) children redirect to the track home when opened under the wrong track.
- `src/lib/migration/track.ts`: `Track` type, nav definition per track, `pathInOtherTrack()` pure helper.
- `types.ts`: add `audience` to `Mapping` and `ChecklistItem`; reuse `ResourceAudience`.
- `content.ts`: tag every mapping/checklist item; add `forTrack()` selectors beside `resourcesFor()`.
- `recommend.ts`: split into `recommendMerchant()` and `recommendPartner()` sharing helpers; `answers.ts` gets one schema per track.
- `provider.ts`: `searchContent(question, track)`; `store.ts`: `track` on saved plans, `list(track)`.
- `export/index.ts`: `track` in `ExportInput` and blueprint (schemaVersion 2).
- `index.tsx` becomes the chooser; `SiteHeader` reads the track from params, shows only that track's links.
- Old routes replaced by redirect files; remove `role` from search params.
- Tests: `track.test.ts` (other-track path mapping), update recommend, assistant, export, resources tests; routing test that `/merchant/plan` and `/partner/portfolio` match and `/foo/plan` does not.
- AGENTS.md: rule that the track is a URL segment and content filtering goes through `forTrack()` selectors.
- Browser check: choose each track from `/`, walk assess → plan, switch track in header.

## Optional ideas
- "Both" mode for partners who also process as a merchant.
- Rename internal "migration" folders to "move".
