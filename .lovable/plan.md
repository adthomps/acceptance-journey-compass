# Authorize.net → Visa Acceptance Solutions Migration Guide

A dark-first, calm, structured guidance app (APT principles: user-first, structured reusable systems, explicit assumptions) that helps merchants and developers plan a move from Authorize.net to Visa Acceptance Solutions (VAS). Inspired by the CyberSource developer MCP: a capability map, side-by-side mappings and guided recommendations.

## Who it serves
- Merchants/ops teams using the Authorize.net Merchant Interface (virtual terminal, search, reports, users).
- Teams using hosted products (Accept Hosted, payment forms, invoicing).
- Developers on the Authorize.net API, Accept.js, Webhooks/Silent Post.
- Partners, ISOs, resellers and platforms that board and manage merchant portfolios.

## Pages
```text
/                 Overview + "Start migration assessment"
/assess           Guided questionnaire -> personalized migration path
/plan             Generated plan: phases, checklist, risks (saved locally per session, printable/export)
/portal           Business Center mapping: Virtual Terminal, Transaction Search, Reporting, User Management
/portfolio        Partner & portfolio: hierarchy, Merchant Boarding API, portfolio reporting, delegated roles
/hosted           Hosted mapping: Accept Hosted -> Unified Checkout, Pay by Link, Invoicing
/api              API mapping: AIM/XML/JSON API -> REST API, Accept.js -> Microform/Unified Checkout, Webhooks
/compare          Searchable feature-by-feature comparison table (Authorize.net term -> VAS equivalent, notes, effort)
/resources        Curated links to official VAS developer docs, sandbox signup, SDKs
```

## Assessment flow
0. Role: single merchant or partner portfolio (with merchant count)
1. What do you use today? (multi-select: Merchant Interface areas, hosted forms, invoicing, API, CIM/stored cards, ARB recurring, webhooks)
2. Volume/team profile (no-code merchant, light integration, full developer team)
3. Constraints (PCI scope goal, timeline, stored customer data to migrate)
Result: recommended path (Portal-only, Hosted, API, or a mix), phased steps, effort estimate per area, and key risks such as token/card data migration, recurring billing cutover, and report reconciliation.

## Each mapping page includes
- Side-by-side "Authorize.net today / VAS equivalent" cards.
- Step-by-step migration checklist with checkboxes.
- Gotchas and validation steps (sandbox test, parallel run, cutover).
- For API: code snippets comparing request shapes (e.g. createTransactionRequest vs REST POST /pts/v2/payments), auth model (API Login/Transaction Key vs HTTP Signature/JWT), and webhook event mapping.

## Optional ideas (not in this build)
- AI assistant over the migration content (Lovable AI) for free-form questions.
- Saved plans with accounts (Lovable Cloud).

## Technical details
- TanStack Start routes per page, each with its own head() metadata.
- Migration content as typed data modules in src/lib/migration/ (capabilities, mappings, questions); recommendation logic as a pure function in src/lib/migration/recommend.ts with unit tests.
- Presentational components in src/components/migration/; shadcn UI; dark-first tokens in styles.css: blue primary, muted teal accent for selected/success states; no gradients or nested cards.
- Checklist progress and assessment answers kept in URL search state / session only; no backend needed.
- States: empty plan, partial answers, print/export view.
- Assumption: content reflects public docs; flagged "verify against official Visa Acceptance documentation" where product specifics may change. Requires your review before external use.
