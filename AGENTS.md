<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.

## What Lovable manages

Rules outside this block are the project's own. Change the pieces below in
Lovable, not by hand. With the [Lovable MCP](https://mcp.lovable.dev)
connected, `send_message` asks Lovable to do it; otherwise ask the user to
use the editor.

- **Database.** Do not add or edit `supabase/migrations/` or `drizzle/`.
  Ask Lovable to change the schema.
- **Generated files.** Do not edit a file whose header says it is automatically
  generated.
- **AI gateway.** Keep model calls on Lovable's gateway, and keep
  `LOVABLE_API_KEY` out of browser code.
- **Connectors.** Lovable provides native connectors. `list_connectors` shows
  which are enabled; `get_connector_setup_url` only returns the dashboard link. When a
  connector is enabled, calls go through the connector gateway and need
  `LOVABLE_API_KEY`. When Lovable does not provide one, users can bring their
  own key and store it in Secrets.
- **Secrets.** Lovable manages them. Do not put secret values in the repo.
<!-- LOVABLE:END -->

## Project rules
- Migration content (mappings, guides, resources) lives as typed data in src/lib/migration/content.ts; pages render it, so content edits never touch components.
- Recommendation logic is a pure function in src/lib/migration/recommend.ts, covered by src/test/recommend.test.ts.
- No backend: assessment answers travel in the /plan URL search params; checklist progress is per-visit state.
- Dark-first theme: the html element carries the `dark` class; blue primary, muted teal accent tokens in src/styles.css.
- Assistant answers go through the AssistantProvider interface in src/lib/assistant/provider.ts; the skeleton uses local content search so a model-backed server provider can swap in without UI changes.
- Saved plans go through the PlanStore interface in src/lib/plans/store.ts; the skeleton is in-memory with a demo user so an account-backed store can swap in later.
- Export builders (AI prompt, JSON blueprint, standalone HTML guide) are pure functions in src/lib/export; AI move plans export through the same builders via ExportInput.aiPlan, covered by src/test/export.test.ts; HTML output escapes text and carries no scripts.
- The audience track (merchant | acquirer | integrator) is the first URL segment; /partner is the partner-type chooser and old /partner/* links 301 to /acquirer/* (/$track/...); routes, nav and switching rules live in src/lib/migration/track.ts, so pages never infer the audience another way.
- Content per track goes through selectors in content.ts (mappingsFor, resourcesFor) using each row's audience tag; plans go through recommendForTrack.
- Old single-track URLs stay as 301 redirect route files so shared links keep working.
- Step-by-step walkthroughs live as typed data in src/lib/migration/howto.ts and are read only through guidesFor/guideById, so each track sees only its own guides.
- Comparison rows link to guides via Mapping.guideId (a guide in the row's audience track); MappingGuideLink shows it only when it matches the viewer's track.
- Compare groups interactions with Mapping.compareArea (portal, hosted, api or isv), independently of the planning area; a product appears only where the user performs that interaction, not as a duplicate product-only row.
- AI move plan steps link to how-to guides by guideId in the planner's own track (tested in ai-plan.test.ts).
- AI move plans: setup schema in src/lib/ai-plan/schema.ts; plan.server.ts is a rule-based mock behind the createAiMovePlan server function (no AI model, per the user) so a model-backed generator can swap in without UI changes.
- Shopping carts/ISV platforms are a typed `carts` list in content.ts, merchant-only (/merchant/carts, cart answer ignored for partners); their guides are built by cartGuide() in howto.ts so every cart guide shares one shape.
- Guide step ticks go through src/lib/plans/progress.ts (in-memory per visit, no browser storage) so My move can show progress without an account.
- Assessment → AI plan prefill is the pure setupFromAnswers() in src/lib/ai-plan/prefill.ts; /ai-plan reuses the /plan answer search params.
- Blueprint import is the pure parseBlueprint() in src/lib/export/import.ts; it accepts schemaVersion 1–4 and only reopens plans and guides.
- Acquirer rollout phases live in src/lib/migration/acquirer-rollout.ts; /$track/rollout serves both partner tracks.
- Track search (src/lib/migration/search.ts) and glossary (glossary.ts) are pure and track-scoped; /review lists unsourced guides and TBD resources.
- Side-by-side portal walkthroughs live as typed, sourced data in src/lib/migration/side-by-side.ts; comparison rows link to them by Mapping.id via SideBySideLink, so paths are edited in one place.

- API request crosswalk payloads, semantic status mappings and comparison associations live in src/lib/migration/api-crosswalk.ts; all tracks render the same pure reference data so examples never execute payment requests.

- Task-specific SMB walkthroughs use src/lib/migration/portal-walkthrough.ts and the existing guide/export contract; portal links are verified environment sign-ins, never invented authenticated deep links.
- Official SMB help links per topic (Pay by Link, subscriptions, invoices, customers, account billing, user management) live only in src/lib/migration/smb-help.ts; content files import smbHelp so links never drift.
