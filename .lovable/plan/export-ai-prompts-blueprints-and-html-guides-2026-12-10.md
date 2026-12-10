# Export: AI prompts, blueprints and HTML guides

Replace "Print / save PDF" on the plan page with an **Export** menu offering three formats built for working with AI tools and teams.

## Export formats

1. **AI prompt (Markdown, copy or .md download)**
   A ready-to-paste prompt for ChatGPT, Claude, Cursor or a Cybersource developer MCP-enabled assistant. It contains: role and goal, the user's answers, recommended path, areas with effort, phases, risks, the relevant Authorize.net → Visa Acceptance mappings, and instructions ("produce code in my stack, verify against official docs, never put keys in browser code").
   Variants by audience: Developer (API, webhooks, SDK signing), Operations (portal setup), Partner (boarding and hierarchy).

2. **Blueprint (JSON, .json download)**
   A machine-readable, versioned plan (`schemaVersion: 1`) with answers, areas, mappings, checklist items with ids and phases. Usable by AI agents, ticket generators or scripts, and re-importable later.

3. **Guide (standalone HTML, .html download)**
   A single self-contained file with inline styles in the app's dark theme, readable offline and shareable by email: plan summary, area guides, checklists as real checkboxes, side-by-side code examples and the "verify against official documentation" note. Opening it in a browser lets anyone print to PDF if they still need it.

Each guide page (Portal, Partners, Hosted, APIs) also gets "Copy AI prompt" and "Download HTML guide" for that area alone.

## Technical details

- New pure module `src/lib/export/` : `buildPrompt(plan, audience)`, `buildBlueprint(plan)`, `buildHtmlGuide(plan)`; all take the `recommend()` output plus content from `content.ts`, no network, no backend.
- HTML builder escapes all text; no scripts in the exported file.
- Shared `ExportMenu` component (dropdown) used on `/plan` and `AreaGuidePage`; downloads via Blob + object URL, copy via clipboard API with a success/error toast.
- Tests in `src/test/export.test.ts`: blueprint includes every recommended area and its schema version, prompt includes the user's answers, HTML escapes `<` in content.
- AGENTS.md rule: export builders are pure functions in src/lib/export.

## Optional ideas

- "Open in ChatGPT/Claude" links prefilled with the prompt.
- Import a blueprint JSON to restore a plan.
