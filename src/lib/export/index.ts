// Pure export builders: AI prompt (Markdown), blueprint (JSON) and standalone HTML guide.
import { buildCustomerMappingTemplate, hasCustomerMapping } from "@/lib/migration/customer-mapping";
import { guides, mappings } from "@/lib/migration/content";
import type { AreaId, HowToGuide } from "@/lib/migration/types";
import type { Track } from "@/lib/migration/track";
import type { Answers, Recommendation } from "@/lib/migration/recommend";
import { guideById } from "@/lib/migration/howto";
import { describeSetup, type AiPlan, type Setup } from "@/lib/ai-plan/schema";

export type Audience = "developer" | "operations" | "partner" | "integrator";
export interface ExportInput { track: Track; answers?: Answers; rec?: Recommendation; areas: AreaId[]; howto?: HowToGuide; aiPlan?: { setup: Setup; plan: AiPlan } }

const focus: Record<Audience, string> = {
  developer: "Focus on Representational State Transfer (REST) Application Programming Interface (API) calls, JSON Web Token (JWT) authentication with official Software Development Kits (SDKs), Unified Checkout tokens, Token Management Service (TMS) and webhook signature verification. Produce code in my stack.",
  operations: "Focus on Visa Acceptance for SMB Portal setup: users and roles, Virtual Terminal, search, reports, fraud rules and staff training.",
  integrator: "Focus on rebuilding my platform's payment calls for many merchants: credential model, per-merchant routing, plugin release, in-product onboarding, webhooks per merchant and rollout waves.",
  partner: "Focus on the partner hierarchy, Merchant Boarding Application Programming Interface (API) automation, delegated roles, portfolio keys and cutover waves.",
};

export function buildPrompt(input: ExportInput, audience: Audience): string {
  const { answers, rec, areas } = input;
  const audienceLine = { merchant: "I am a single merchant moving my own business.", acquirer: "I am an acquiring partner moving a portfolio of merchants.", integrator: "I am a tech integrator partner moving the payments in my software, used by many merchants." }[input.track];
  const out: string[] = [
    "# Role",
    "You are a payments integration expert helping move from Authorize.net to Visa Acceptance Solutions (Cybersource).",
    "", "# Goal", audienceLine, focus[audience], "",
  ];
  if (answers) {
    out.push("# My situation",
      `- Type: ${input.track}${answers.merchants ? ` (${answers.merchants} merchants)` : ""}`,
      `- Uses today: ${answers.usage.join(", ") || "not specified"}`,
      `- Development team: ${answers.team}`,
      `- Stored cards: ${answers.storedCards ? "yes" : "no"}`, "");
  }
  if (rec) {
    out.push(`# Recommended path\n${rec.path}`, "", "## Areas",
      ...rec.areas.map((a) => `- ${guides[a.id]?.title} (effort: ${a.effort})`), "",
      "## Phases", ...rec.phases.map((p, i) => `${i + 1}. ${p}`), "",
      "## Risks", ...rec.risks.map((r) => `- ${r}`), "");
  }
  if (input.howto) {
    out.push(`# Task: ${input.howto.title}`, input.howto.summary,
      ...(input.howto.primaryAction ? ["", `${input.howto.primaryAction.label}: ${input.howto.primaryAction.url}`] : []),
      ...(input.howto.secondaryAction ? [`${input.howto.secondaryAction.label}: ${input.howto.secondaryAction.url}`] : []),
      ...(input.howto.risk ? ["", `Risk: ${input.howto.risk}`] : []), "", "## Steps",
      ...input.howto.steps.map((s, i) => `${i + 1}. ${s.title}: ${s.body}${s.action ? `\n   ${s.action.label}: ${s.action.url}` : ""}${s.snippet ? `\n\n\`\`\`\n${s.snippet}\n\`\`\`` : ""}`), "",
      "## Done when", ...input.howto.verify.map((v) => `- ${v}`),
      ...(input.howto.sources?.length ? ["", "## Official sources", ...input.howto.sources.map((s) => `- ${s.label}: ${s.url}`)] : []), "");
  }
  if (input.aiPlan) {
    const { setup, plan } = input.aiPlan;
    out.push("# My current Authorize.net setup", describeSetup(setup), "", "# Draft move plan", plan.summary, "", "## Prioritized steps",
      ...plan.steps.map((s) => { const g = s.guideId ? guideById(setup.track, s.guideId) : undefined; return `${s.priority}. ${s.title} (area: ${s.area}, effort: ${s.effort}): ${s.why}${g ? `\n   Guide "${g.title}": ${g.steps.map((x) => x.title).join(" → ")}` : ""}`; }), "",
      "## Risks", ...plan.risks.map((r) => `- ${r.level}: ${r.risk} Mitigation: ${r.mitigation}`), "",
      "## Next steps", ...plan.nextSteps.map((n) => `- ${n}`), "",
      "# Task", "Review this draft plan, challenge its order and risks, fill gaps, and turn each step into concrete tasks for my team.", "");
  }
  out.push("# Feature mappings (Authorize.net → Visa Acceptance)");
  for (const m of mappings.filter((m) => areas.includes(m.area))) out.push(`- ${m.authnet} → ${m.vas}: ${m.notes}`);
  out.push("", "# Rules",
    "- Verify every product name, endpoint and field against https://developer.visaacceptance.com/ before relying on it.",
    "- Never put Application Programming Interface (API) keys or request signing in browser code.",
    "- Map Accept.js, Accept UI, Accept Hosted, SIM and DPM to Unified Checkout; Simple Checkout to Pay by Link; AIM, XML/JSON and SOAP payment calls to direct REST.",
    "- Mention Flex Microform only when reviewed code shows a requirement Unified Checkout cannot meet.",
    "- Offer JWT only. Existing CIM profiles and ARB subscriptions need a manual per-merchant move; do not write export steps.",
    "- Name environments Production and Sandbox. Ask me when an account value is not shown; never guess.",
    "- Ask me clarifying questions before writing large amounts of code.");
  return out.join("\n");
}

export function buildBlueprint(input: ExportInput) {
  return {
    schemaVersion: 4,
    howto: input.howto ?? null,
    ...(input.howto && hasCustomerMapping(input.howto.id) ? { customerMapping: buildCustomerMappingTemplate() } : {}),
    aiPlan: input.aiPlan ?? null,
    track: input.track,
    generatedAt: new Date().toISOString(),
    source: "Authorize.net → Visa Acceptance move guide",
    answers: input.answers ?? null,
    recommendation: input.rec ?? null,
    areas: input.areas.map((id) => {
      const g = guides[id];
      return {
        id, title: g?.title, summary: g?.summary,
        mappings: mappings.filter((m) => m.area === id),
        checklist: g?.checklist ?? [], gotchas: g?.gotchas ?? [],
      };
    }),
  };
}

export function escapeHtml(s: string) {
  return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}

function guideTasks(track: Track, id?: string): string {
  const g = id ? guideById(track, id) : undefined;
  if (!g) return "";
  const e = escapeHtml;
  return `<details><summary>Guide: ${e(g.title)} (${g.steps.length} steps)</summary><ul class="check">${g.steps.map((x) => `<li><label><input type="checkbox"> <b>${e(x.title)}</b></label><br><small>${e(x.body)}</small></li>`).join("")}</ul></details>`;
}

export function buildHtmlGuide(input: ExportInput, title: string): string {
  const e = escapeHtml;
  const rec = input.rec;
  const sections = input.areas.map((id) => {
    const g = guides[id]; if (!g) return "";
    const rows = mappings.filter((m) => m.area === id)
      .map((m) => `<tr><td>${e(m.authnet)}</td><td><b>${e(m.vas)}</b><br><small>${e(m.notes)}</small></td><td>${m.effort}</td></tr>`).join("");
    const code = (g.code ?? []).map((c) => `<h4>${e(c.title)}</h4><div class="grid"><div><small>Authorize.net</small><pre>${e(c.authnet)}</pre></div><div><small>Visa Acceptance</small><pre>${e(c.vas)}</pre></div></div>`).join("");
    return `<section><h2>${e(g.title)}</h2><p>${e(g.summary)}</p>
<table><thead><tr><th>Authorize.net</th><th>Visa Acceptance</th><th>Effort</th></tr></thead><tbody>${rows}</tbody></table>
<h3>Checklist</h3><ul class="check">${g.checklist.map((c) => `<li><label><input type="checkbox"> ${e(c.label)}</label></li>`).join("")}</ul>
<h3>Watch out for</h3><ul>${g.gotchas.map((x) => `<li>${e(x)}</li>`).join("")}</ul>${code}</section>`;
  }).join("");
  const summary = rec ? `<section><h2>Recommended path: ${e(rec.path)}</h2><h3>Phases</h3><ol>${rec.phases.map((p) => `<li>${e(p)}</li>`).join("")}</ol><h3>Key risks</h3><ul>${rec.risks.map((r) => `<li>${e(r)}</li>`).join("")}</ul></section>` : "";
  const h = input.howto;
  const howto = h ? `<section><h2>${e(h.title)}</h2><p>${e(h.summary)}</p>${[h.primaryAction, h.secondaryAction].filter((a) => a !== undefined).map((a) => `<p><a href="${e(a.url)}">${e(a.label)}</a></p>`).join("")}<ol>${h.steps.map((s) => `<li><label><input type="checkbox"> <b>${e(s.title)}</b></label><br>${e(s.body)}${s.action ? ` <a href="${e(s.action.url)}">${e(s.action.label)}</a>` : ""}${s.snippet ? `<pre>${e(s.snippet)}</pre>` : ""}</li>`).join("")}</ol><h3>Done when</h3><ul>${h.verify.map((v) => `<li>${e(v)}</li>`).join("")}</ul>${h.sources?.length ? `<h3>Official sources</h3><ul>${h.sources.map((s) => `<li><a href="${e(s.url)}">${e(s.label)}</a></li>`).join("")}</ul>` : ""}</section>` : "";
  const ap = input.aiPlan?.plan;
  const aiPlan = ap ? `<section><h2>Prioritized steps</h2><p>${e(ap.summary)}</p><ol>${ap.steps.map((s) => `<li><label><input type="checkbox"> <b>${e(s.title)}</b></label> <small>(${e(s.area)}, ${e(s.effort)} effort)</small><br>${e(s.why)}${guideTasks(input.aiPlan!.setup.track, s.guideId)}</li>`).join("")}</ol><h3>Risks</h3><ul>${ap.risks.map((r) => `<li><b>${e(r.level)} risk:</b> ${e(r.risk)}<br><small>${e(r.mitigation)}</small></li>`).join("")}</ul><h3>Next steps</h3><ul class="check">${ap.nextSteps.map((n) => `<li><label><input type="checkbox"> ${e(n)}</label></li>`).join("")}</ul><h3>Setup provided</h3><pre>${e(describeSetup(input.aiPlan!.setup))}</pre></section>` : "";
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${e(title)}</title>
<style>body{background:#0b1120;color:#e2e8f0;font:15px/1.6 system-ui,sans-serif;max-width:960px;margin:0 auto;padding:32px 16px}h1,h2{color:#fff}h2{border-bottom:1px solid #1e293b;padding-bottom:6px;margin-top:40px}a{color:#60a5fa}table{width:100%;border-collapse:collapse}td,th{border:1px solid #1e293b;padding:8px;text-align:left;vertical-align:top}small{color:#94a3b8}pre{background:#111827;border:1px solid #1e293b;padding:12px;overflow:auto;font-size:12px}.grid{display:grid;grid-template-columns:1fr 1fr;gap:12px}.check{list-style:none;padding:0}input{accent-color:#2dd4bf}@media print{body{background:#fff;color:#000}h1,h2{color:#000}}</style></head>
<body><h1>${e(title)}</h1><p><small>Generated ${e(new Date().toLocaleDateString())}. Based on public documentation; verify against <a href="https://developer.visaacceptance.com/">official Visa Acceptance documentation</a> before acting.</small></p>${summary}${aiPlan}${howto}${sections}</body></html>`;
}
