import { createFileRoute, Link } from "@tanstack/react-router";
import { guideById } from "@/lib/migration/howto";
import { carts } from "@/lib/migration/content";
import { useServerFn } from "@tanstack/react-start";
import { useMutation } from "@tanstack/react-query";
import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { ExportMenu } from "@/components/migration/ExportMenu";
import { EffortBadge } from "@/components/migration/EffortBadge";
import { isTrack } from "@/lib/migration/track";
import { createAiMovePlan } from "@/lib/ai-plan/plan.functions";
import type { Setup } from "@/lib/ai-plan/schema";
import type { AreaId } from "@/lib/migration/types";
import { answersSearchSchema } from "@/lib/migration/answers";
import { setupFromAnswers } from "@/lib/ai-plan/prefill";
import { expandAbbreviations } from "@/lib/migration/terminology";

export const Route = createFileRoute("/$track/ai-plan")({
  validateSearch: answersSearchSchema,
  head: () => ({ meta: [
    { title: "Move plan builder | Authorize.net to Visa Acceptance" },
    { name: "description", content: "Describe your Authorize.net setup and get a prioritized Visa Acceptance move plan with risks and next steps." },
    { property: "og:title", content: "Move plan builder" },
    { property: "og:description", content: "A prioritized Visa Acceptance move plan from your Authorize.net setup." },
    { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" },
  ] }),
  component: AiPlanPage,
});

type Usage = Setup["arb"];
const usageOptions: { v: Usage; label: string }[] = [
  { v: "none", label: "Not used" }, { v: "portal", label: "In the portal" }, { v: "api", label: "By API" }, { v: "both", label: "Both" },
];
const portalOptions: { v: Setup["portal"][number]; label: string }[] = [
  { v: "vt", label: "Virtual Terminal" }, { v: "search", label: "Transaction search" }, { v: "reports", label: "Reports" },
  { v: "users", label: "Users and roles" }, { v: "fraud", label: "Advanced Fraud Detection Suite (AFDS) filters" }, { v: "invoicing", label: "Invoicing" },
];
const hostedOptions: { v: Setup["hosted"][number]; label: string }[] = [
  { v: "accept-hosted", label: "Accept Hosted (hosted payment page)" }, { v: "accept-ui", label: "Accept UI (pop-up card form)" }, { v: "accept-customer", label: "Accept Customer (hosted saved-card pages)" }, { v: "sim", label: "SIM hosted form" }, { v: "dpm", label: "Direct Post Method (DPM)" },
  { v: "payment-button", label: "Payment Button / Simple Checkout" }, { v: "payment-links", label: "Payment links or invoice links" },
];
const apiOptions: { v: Setup["api"][number]; label: string }[] = [
  { v: "xml-json", label: "Authorize.net XML/JSON API" }, { v: "aim", label: "Advanced Integration Method (AIM)" }, { v: "soap", label: "SOAP API" },
  { v: "acceptjs", label: "Accept.js (your own payment form)" }, { v: "webhooks", label: "Webhooks / Silent Post" }, { v: "reporting", label: "Transaction Reporting API" }, { v: "relay", label: "Relay Response" },
];

const partnerOptions: Record<"acquirer" | "integrator", { v: Setup["partner"][number]; label: string }[]> = {
  acquirer: [
    { v: "acq-boarding-manual", label: "Board merchants manually (forms, underwriting)" }, { v: "acq-boarding-api", label: "Board merchants by API" },
    { v: "acq-reseller-portal", label: "Reseller Interface staff logins" }, { v: "acq-pricing", label: "Pricing, fees and residuals" },
    { v: "acq-support", label: "First-line merchant support" }, { v: "acq-reporting", label: "Portfolio reporting" },
  ],
  integrator: [
    { v: "int-per-merchant-keys", label: "Per-merchant API Login IDs and keys" }, { v: "int-solution-id", label: "Authorize.net solution ID" },
    { v: "int-plugin", label: "Plugin or shopping cart extension" }, { v: "int-onboarding", label: "In-app merchant sign-up" },
    { v: "int-webhooks", label: "Webhooks for many merchants" }, { v: "int-merchant-comms", label: "Merchant communications" },
  ],
};

function planAreas(track: Setup["track"], used: string[]): AreaId[] {
  const allowed: AreaId[] = track === "integrator" ? ["integration", "onboarding", "hosted"] : track === "acquirer" ? ["portfolio", "portal", "hosted", "api"] : ["portal", "hosted", "api"];
  return allowed.filter((a) => used.includes(a) || (a === "integration" && used.includes("api")) || (a === "onboarding" && used.includes("portfolio")));
}

function toggle<T>(list: T[], v: T): T[] { return list.includes(v) ? list.filter((x) => x !== v) : [...list, v]; }

function AiPlanPage() {
  const { track: raw } = Route.useParams();
  const track = isTrack(raw) ? raw : "merchant";
  const answers = Route.useSearch();
  const fromAssessment = !!answers.team;
  const [s, setS] = useState<Omit<Setup, "track">>(() => { const { track: _t, ...rest } = setupFromAnswers(track, answers); return rest; });
  const run = useServerFn(createAiMovePlan);
  const m = useMutation({ mutationFn: (data: Setup) => run({ data }).then((r) => ({ r, setup: data })) });

  function onSubmit(e: FormEvent) { e.preventDefault(); if (!m.isPending) { setDone([]); m.mutate({ ...s, track }); } }
  const result = m.data?.r;
  const sentSetup = m.data?.setup;
  const [done, setDone] = useState<number[]>([]);

  return (
    <main className="mx-auto max-w-4xl space-y-8 px-4 py-10">
      <div>
        <h1 className="text-3xl font-semibold">Move plan builder</h1>
        <p className="mt-2 max-w-2xl text-muted-foreground">Tell us how you use Authorize.net today. This preview turns it into a prioritized Visa Acceptance move plan with risks and next steps.</p>
        {fromAssessment && <p role="status" className="mt-3 rounded-md border border-accent/60 p-3 text-sm">Filled in from your Move Assessment. Add counts and details, then create the plan. <Link to="/$track/plan" params={{ track }} search={answers} className="text-primary hover:underline">Back to your phased plan</Link></p>}
      </div>

      <form onSubmit={onSubmit} className="space-y-6">
        {track !== "merchant" && (
          <fieldset className="space-y-2">
            <legend className="font-medium">{track === "acquirer" ? "Portfolio work you do today" : "Platform work you do today"}</legend>
            <div className="grid gap-2 sm:grid-cols-2">{partnerOptions[track].map((o) => (
              <label key={o.v} className="flex items-center gap-2 text-sm"><input type="checkbox" className="accent-primary" checked={s.partner.includes(o.v)} onChange={() => setS({ ...s, partner: toggle(s.partner, o.v) })} />{expandAbbreviations(o.label)}</label>
            ))}</div>
          </fieldset>
        )}
        <fieldset className="space-y-2">
          <legend className="font-medium">Automated Recurring Billing (ARB) subscriptions{track !== "merchant" && " across your merchants"}</legend>
          <UsageRadios name="arb" value={s.arb} onChange={(v) => setS({ ...s, arb: v })} />
          {s.arb !== "none" && <Input aria-label="Number of active subscriptions" placeholder="About how many active subscriptions?" value={s.arbCount} maxLength={40} onChange={(e) => setS({ ...s, arbCount: e.target.value })} />}
        </fieldset>
        <fieldset className="space-y-2">
          <legend className="font-medium">Customer Information Manager (CIM) saved customers and cards{track !== "merchant" && " across your merchants"}</legend>
          <UsageRadios name="cim" value={s.cim} onChange={(v) => setS({ ...s, cim: v })} />
          {s.cim !== "none" && <Input aria-label="Number of saved customer profiles" placeholder="About how many saved customer profiles?" value={s.cimCount} maxLength={40} onChange={(e) => setS({ ...s, cimCount: e.target.value })} />}
        </fieldset>
        <fieldset className="space-y-2">
          <legend className="font-medium">{track === "merchant" ? "Merchant Interface features you use" : "Merchant Interface features your merchants use"}</legend>
          <div className="grid gap-2 sm:grid-cols-2">{portalOptions.map((o) => (
            <label key={o.v} className="flex items-center gap-2 text-sm"><input type="checkbox" className="accent-primary" checked={s.portal.includes(o.v)} onChange={() => setS({ ...s, portal: toggle(s.portal, o.v) })} />{expandAbbreviations(o.label)}</label>
          ))}</div>
        </fieldset>
        <fieldset className="space-y-2">
          <legend className="font-medium">{track === "integrator" ? "Hosted integrations your software uses" : track === "acquirer" ? "Hosted integrations your merchants use" : "Hosted integrations you use"}</legend>
          <p className="text-xs text-muted-foreground">Payment pages, forms, buttons and links that Authorize.net hosts for you.</p>
          <div className="grid gap-2 sm:grid-cols-2">{hostedOptions.map((o) => (
            <label key={o.v} className="flex items-center gap-2 text-sm"><input type="checkbox" className="accent-primary" checked={s.hosted.includes(o.v)} onChange={() => setS({ ...s, hosted: toggle(s.hosted, o.v) })} />{expandAbbreviations(o.label)}</label>
          ))}</div>
        </fieldset>
        {track === "merchant" && (
          <label className="block space-y-1 text-sm"><span className="font-medium">Shopping cart or platform</span>
            <select className="block w-full rounded-md border border-input bg-background px-3 py-2" value={s.cart ?? "none"} onChange={(e) => { const { cart: _c, ...rest } = s; setS(e.target.value === "none" ? rest : { ...rest, cart: e.target.value as NonNullable<Setup["cart"]> }); }}>
              <option value="none">No cart or platform</option>
              {carts.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
          </label>
        )}
        <fieldset className="space-y-2">
          <legend className="font-medium">{track === "integrator" ? "Direct integrations your software uses" : track === "acquirer" ? "Direct integrations your merchants use" : "Direct integrations you use"}</legend>
          <p className="text-xs text-muted-foreground">Code on your own servers or pages that calls Authorize.net directly.</p>
          <div className="grid gap-2 sm:grid-cols-2">{apiOptions.map((o) => (
            <label key={o.v} className="flex items-center gap-2 text-sm"><input type="checkbox" className="accent-primary" checked={s.api.includes(o.v)} onChange={() => setS({ ...s, api: toggle(s.api, o.v) })} />{expandAbbreviations(o.label)}</label>
          ))}</div>
        </fieldset>
        <div className="grid gap-4 sm:grid-cols-2">
          {track !== "merchant" && <label className="space-y-1 text-sm"><span className="font-medium">Merchants in your portfolio</span><Input value={s.merchants} maxLength={40} onChange={(e) => setS({ ...s, merchants: e.target.value })} placeholder="For example, 250" /></label>}
          <label className="space-y-1 text-sm"><span className="font-medium">Target date (optional)</span><Input value={s.deadline} maxLength={80} onChange={(e) => setS({ ...s, deadline: e.target.value })} placeholder="For example, end of quarter two" /></label>
        </div>
        <label className="block space-y-1 text-sm"><span className="font-medium">Anything else (optional)</span>
          <Textarea value={s.notes} maxLength={2000} onChange={(e) => setS({ ...s, notes: e.target.value })} placeholder="Platforms, custom code, team size, constraints…" /></label>
        <p className="text-xs text-muted-foreground">Don't enter card numbers, keys or customer data. Preview: plans come from simple built-in rules, not an artificial intelligence model yet.</p>
        <Button type="submit" disabled={m.isPending}>{m.isPending ? "Building your plan…" : "Create my move plan"}</Button>
      </form>

      {m.isError && <p role="alert" className="text-destructive">We couldn't reach the plan service. Your answers are kept, so you can try again.</p>}
      {result && !result.ok && <p role="alert" className="text-destructive">{result.error}</p>}
      {result?.ok && (
        <section aria-label="Your move plan" className="space-y-8 border-t border-border pt-8">
          <div className="grid grid-cols-[minmax(0,1fr)_auto] items-start gap-3">
            <p className="min-w-0">{result.plan.summary}</p>
            {sentSetup && <ExportMenu input={{ track, areas: planAreas(track, result.plan.steps.map((x) => x.area)), aiPlan: { setup: sentSetup, plan: result.plan } }} title="Move plan from your Authorize.net setup" fileBase="ai-move-plan" />}
          </div>
          <div>
            <h2 className="text-xl font-semibold">Prioritized steps</h2>
            <p className="text-sm text-muted-foreground" role="status">{done.length} of {result.plan.steps.length} tasks done · tick a task when it's finished; ticks last for this visit only.</p>
            <ol className="mt-3 divide-y divide-border rounded-lg border border-border">
              {result.plan.steps.map((st) => {
                const g = st.guideId ? guideById(track, st.guideId) : undefined;
                const isDone = done.includes(st.priority);
                return (
                <li key={st.priority} className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-start gap-3 p-3 text-sm">
                  <input type="checkbox" className="mt-1 accent-primary" aria-label={`Done: ${st.title}`} checked={isDone} onChange={() => setDone(isDone ? done.filter((d) => d !== st.priority) : [...done, st.priority])} />
                  <div className="min-w-0">
                    <p className={`font-medium ${isDone ? "text-muted-foreground line-through" : ""}`}><span className="text-primary">{st.priority}.</span> {st.title}</p>
                    <p className="text-muted-foreground">{st.why}</p>
                    {g && <Link to="/$track/guides/$guideId" params={{ track, guideId: g.id }} className="mt-1 inline-block text-primary underline-offset-4 hover:underline">Follow the guide: {g.title} ({g.steps.length} steps, about {g.minutes} minutes)</Link>}
                  </div>
                  <EffortBadge effort={st.effort} />
                </li>
                );
              })}
            </ol>
          </div>
          <div>
            <h2 className="text-xl font-semibold">Risks</h2>
            <ul className="mt-3 space-y-2">
              {result.plan.risks.map((r, i) => (
                <li key={i} className={`rounded-md border p-3 text-sm ${r.level === "High" ? "border-destructive/50" : "border-border"}`}>
                  <p className="font-medium">{r.level} risk: {r.risk}</p><p className="text-muted-foreground">{r.mitigation}</p>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h2 className="text-xl font-semibold">Next steps</h2>
            <ul className="mt-3 list-disc space-y-1 pl-5 text-sm">{result.plan.nextSteps.map((n, i) => <li key={i}>{n}</li>)}</ul>
          </div>
        </section>
      )}
    </main>
  );
}

function UsageRadios({ name, value, onChange }: { name: string; value: Usage; onChange: (v: Usage) => void }) {
  return (
    <div className="flex flex-wrap gap-4">{usageOptions.map((o) => (
      <label key={o.v} className="flex items-center gap-2 text-sm"><input type="radio" className="accent-primary" name={name} checked={value === o.v} onChange={() => onChange(o.v)} />{expandAbbreviations(o.label)}</label>
    ))}</div>
  );
}
