# Two partner types: Acquiring Partner and Tech Integrator Partner

## Goal
Partners pick what kind of partner they are, and every page after that shows only what fits them. Merchants are unchanged.

- **Acquiring Partner**: ISOs, resellers and acquirers that board, underwrite and manage a portfolio of merchants (today's partner content).
- **Tech Integrator Partner**: ISVs, platforms, carts and developers that build payments into software used by many merchants. They focus on the integration, credentials, onboarding inside their product and rolling out the move to their merchants.

## Flow
```text
/  (front page: "My business" | "I'm a partner")
├── Merchant ───────────────► /merchant/...            (unchanged)
└── Partner ──► /partner  (choose type)
                 ├── Acquiring Partner ──► /acquirer/...
                 └── Tech Integrator ────► /integrator/...
```
- The header switch becomes Merchant | Acquiring | Tech Integrator and keeps the current page wherever the other path has it.
- Old `/partner/...` links redirect to the matching `/acquirer/...` page, so shared links keep working.

## Pages per partner type
| Page | Acquiring Partner | Tech Integrator Partner |
| --- | --- | --- |
| Home | Portfolio move overview | Platform move overview |
| Assess | Portfolio size, boarding method, stored cards, waves | Integration type (API, hosted, plugin/cart), merchant credential model, number of merchants on the platform, stored cards |
| Guide areas | Portfolio, Your merchants | Platform integration, Merchant onboarding in your product, Your merchants |
| Guides | Hierarchy, boarding, keys model, waves, partner support | Partner REST credentials, onboarding merchants through your product, rebuilding payment calls, webhooks per merchant, plugin/cart update and rollout, merchant communications |
| Compare | Portfolio rows first, then merchant rows | Integrator rows first (credentials, onboarding, multi-merchant API calls, plugins), then merchant rows |
| Resources, Ask, AI plan (mock), Saved, Export | Filtered to acquiring content | Filtered to integrator content |

## Content to add (needs Visa Acceptance review)
- About 6 new comparison rows for integrators, for example: per-merchant Authorize.net API Login ID → partner credentials acting for each merchant; Authorize.net solution ID → Visa Acceptance partner/solution identifiers; cart plugins and gateways → updated plugin releases.
- About 6 new integrator guides and a checklist for the platform integration area.
- Integrator resources (mostly marked TBD until links are confirmed).
- Integrator-specific move plan: an integration rewrite phase, a pilot with a few merchants, then rollout to the rest; stored card warnings stay High risk.

## Technical details
- `Track` in src/lib/migration/track.ts becomes `"merchant" | "acquirer" | "integrator"`, with labels, nav, areas and switching rules there; `isPartner(track)` helper for shared partner logic.
- New route `src/routes/partner.tsx` becomes the type chooser; old `/partner/*` URLs redirect (301) through a splat route to `/acquirer/*`.
- Audience tags on mappings, resources and guides gain `acquirer` and `integrator`; current `partner` rows become `acquirer`. Selectors (`mappingsFor`, `resourcesFor`, `guidesFor`) take the new track.
- `recommendForTrack` gains an integrator branch; assessment answers schema adds integrator questions.
- Saved plans, export audience line, assistant search and the mock AI plan pick up the new track; the AI plan stays a rule-based mock.
- Tests: track switching and redirects, selectors keep each type's content separate, integrator plan rules, export audience. Browser walk of both partner types.
- Update AGENTS.md track rule.

## Open questions for review
- Official names and access steps for partner credentials and the partner portal.
- Whether integrators also board merchants themselves or always go through an acquiring partner.
