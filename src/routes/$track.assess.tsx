import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { isTrack, trackLabel } from "@/lib/migration/track";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { carts } from "@/lib/migration/content";
import type { CartId } from "@/lib/migration/types";
import type { Boarding, CredentialModel, IntegrationType, Team, Usage } from "@/lib/migration/recommend";
import { expandAbbreviations } from "@/lib/migration/terminology";

export const Route = createFileRoute("/$track/assess")({
  head: () => ({
    meta: [
      { title: "Move assessment | Authorize.net to Visa Acceptance" },
      { name: "description", content: "Answer a few questions to get a tailored move path." },
      { property: "og:title", content: "Move assessment" },
      { property: "og:description", content: "Get a tailored Authorize.net to Visa Acceptance move path." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Assess,
});

const usageOptions: { id: Usage; label: string }[] = [
  { id: "portal", label: "Merchant Interface (virtual terminal, search, reports, users)" },
  { id: "boarding", label: "Reseller tools / boarding merchants" },
  { id: "accept-hosted", label: "Accept Hosted" },
  { id: "accept-ui", label: "Accept UI" },
  { id: "accept-customer", label: "Accept Customer" },
  { id: "acceptjs", label: "Accept.js" },
  { id: "sim", label: "SIM hosted form" },
  { id: "dpm", label: "Direct Post Method (DPM)" },
  { id: "simple-checkout", label: "Payment Button / Simple Checkout" },
  { id: "payment-links", label: "Payment links" },
  { id: "invoicing", label: "Invoicing" },
  { id: "xml-json", label: "Authorize.net XML/JSON API" },
  { id: "aim", label: "Advanced Integration Method (AIM)" },
  { id: "soap", label: "SOAP API" },
  { id: "arb", label: "Automated Recurring Billing (ARB) subscriptions" },
  { id: "cim", label: "Customer Information Manager (CIM) saved customers and cards" },
  { id: "webhooks", label: "Webhooks" },
  { id: "silent-post", label: "Silent Post" },
  { id: "relay", label: "Relay Response" },
  { id: "reporting", label: "Transaction Reporting API" },
  { id: "echeck", label: "ACH / eCheck" },
  { id: "wallets", label: "Apple Pay or Google Pay" },
  { id: "paypal", label: "PayPal" },
  { id: "payer-auth", label: "3-D Secure" },
];

const howOptions = [
  { id: "portal", label: "In the portal" },
  { id: "api", label: "By API" },
  { id: "both", label: "Both" },
] as const;

function Assess() {
  const navigate = useNavigate();
  const { track: raw } = Route.useParams();
  const track = isTrack(raw) ? raw : "merchant";
  const partner = track !== "merchant";
  const acquirer = track === "acquirer";
  const integrator = track === "integrator";
  const [boarding, setBoarding] = useState<Boarding>("manual");
  const [integration, setIntegration] = useState<IntegrationType>("api");
  const [credentials, setCredentials] = useState<CredentialModel>("per-merchant");
  const [usage, setUsage] = useState<Usage[]>([]);
  const [team, setTeam] = useState<Team>("none");
  const [merchants, setMerchants] = useState("");
  const [cards, setCards] = useState(false);
  const [cart, setCart] = useState<CartId | "none">("none");
  const [arbHow, setArbHow] = useState<"" | "portal" | "api" | "both">("");
  const [cimHow, setCimHow] = useState<"" | "portal" | "api" | "both">("");
  const [needHow, setNeedHow] = useState(false);

  const toggle = (u: Usage, on: boolean) => setUsage((x) => (on ? [...x, u] : x.filter((y) => y !== u)));

  const submit = () => {
    if ((usage.includes("arb") && !arbHow) || (usage.includes("cim") && !cimHow)) {
      setNeedHow(true);
      return;
    }
    setNeedHow(false);
    const n = Number(merchants);
    navigate({
      to: "/$track/plan",
      params: { track },
      search: {
        team,
        cards,
        ...(usage.length ? { usage: usage.join(",") } : {}),
        ...(partner && n > 0 ? { merchants: n } : {}),
        ...(acquirer ? { boarding } : {}),
        ...(integrator ? { integration, credentials } : {}),
        ...(!partner && cart !== "none" ? { cart } : {}),
        ...(usage.includes("arb") && arbHow ? { arbHow } : {}),
        ...(usage.includes("cim") && cimHow ? { cimHow } : {}),
      },
    });
  };

  return (
    <main className="mx-auto max-w-3xl space-y-10 px-4 py-10">
      <div>
        <p className="text-sm text-accent-foreground">{trackLabel[track]}</p>
        <h1 className="text-3xl font-semibold">Move assessment</h1>
        <p className="mt-2 text-muted-foreground">Takes about a minute. Nothing is stored.</p>
      </div>

      {partner && (
        <section className="space-y-3">
          <h2 className="font-semibold">{acquirer ? "1. Your portfolio" : "1. Your platform"}</h2>
          <div className="max-w-xs space-y-1">
            <Label htmlFor="merchants">{acquirer ? "About how many merchants?" : "About how many merchants use your platform?"}</Label>
            <Input id="merchants" type="number" min={1} value={merchants} onChange={(e) => setMerchants(e.target.value)} />
          </div>
          {integrator && (<>
          <p className="pt-2 text-sm font-medium">How does your platform connect to Authorize.net?</p>
          <RadioGroup value={integration} onValueChange={(v) => setIntegration(v as IntegrationType)}>
            <div className="flex items-center gap-2"><RadioGroupItem value="api" id="i-a" /><Label htmlFor="i-a">Direct Application Programming Interface (API) calls from our software</Label></div>
            <div className="flex items-center gap-2"><RadioGroupItem value="hosted" id="i-h" /><Label htmlFor="i-h">Hosted payment pages (Accept Hosted)</Label></div>
            <div className="flex items-center gap-2"><RadioGroupItem value="plugin" id="i-p" /><Label htmlFor="i-p">A plugin or gateway module in a cart or platform</Label></div>
          </RadioGroup>
          <p className="pt-2 text-sm font-medium">Whose credentials does your platform use?</p>
          <RadioGroup value={credentials} onValueChange={(v) => setCredentials(v as CredentialModel)}>
            <div className="flex items-center gap-2"><RadioGroupItem value="per-merchant" id="c-m" /><Label htmlFor="c-m">Each merchant's own Application Programming Interface (API) Login identifier (ID) and Transaction Key</Label></div>
            <div className="flex items-center gap-2"><RadioGroupItem value="partner" id="c-p" /><Label htmlFor="c-p">One partner credential for all merchants</Label></div>
          </RadioGroup>
          </>)}
          {acquirer && (<>
          <p className="pt-2 text-sm font-medium">How do you board merchants today?</p>
          <RadioGroup value={boarding} onValueChange={(v) => setBoarding(v as Boarding)}>
            <div className="flex items-center gap-2"><RadioGroupItem value="manual" id="b-m" /><Label htmlFor="b-m">Manually (Reseller Interface or applications)</Label></div>
            <div className="flex items-center gap-2"><RadioGroupItem value="api" id="b-a" /><Label htmlFor="b-a">Through an Application Programming Interface (API) or my own platform</Label></div>
            <div className="flex items-center gap-2"><RadioGroupItem value="both" id="b-b" /><Label htmlFor="b-b">A mix of both</Label></div>
          </RadioGroup>
          </>)}
        </section>
      )}

      <section className="space-y-3">
        <h2 className="font-semibold">{partner ? "2. What do your merchants use on Authorize.net today?" : "1. What do you use on Authorize.net today?"}</h2>
        {usageOptions.filter((o) => acquirer || o.id !== "boarding").map((o) => (
          <div key={o.id} className="flex items-start gap-2">
            <Checkbox id={`u-${o.id}`} checked={usage.includes(o.id)} onCheckedChange={(v) => toggle(o.id, v === true)} className="mt-0.5" />
            <Label htmlFor={`u-${o.id}`} className="font-normal">{expandAbbreviations(o.label)}</Label>
          </div>
        ))}
        {usage.includes("arb") && (
          <div className="space-y-2 pt-2">
            <p className="text-sm font-medium">Where do you manage ARB subscriptions?</p>
            <RadioGroup value={arbHow} onValueChange={(v) => setArbHow(v as "portal" | "api" | "both")}>
              {howOptions.map((o) => <div key={o.id} className="flex items-center gap-2"><RadioGroupItem value={o.id} id={`arb-${o.id}`} /><Label htmlFor={`arb-${o.id}`}>{o.label}</Label></div>)}
            </RadioGroup>
          </div>
        )}
        {usage.includes("cim") && (
          <div className="space-y-2 pt-2">
            <p className="text-sm font-medium">Where do you manage CIM saved customers and cards?</p>
            <RadioGroup value={cimHow} onValueChange={(v) => setCimHow(v as "portal" | "api" | "both")}>
              {howOptions.map((o) => <div key={o.id} className="flex items-center gap-2"><RadioGroupItem value={o.id} id={`cim-${o.id}`} /><Label htmlFor={`cim-${o.id}`}>{o.label}</Label></div>)}
            </RadioGroup>
          </div>
        )}
      </section>

      {!partner && (
        <section className="space-y-3">
          <h2 className="font-semibold">Which shopping cart or platform do you take payments through?</h2>
          <RadioGroup value={cart} onValueChange={(v) => setCart(v as CartId | "none")} className="grid gap-2 sm:grid-cols-2">
            <div className="flex items-center gap-2"><RadioGroupItem value="none" id="cart-none" /><Label htmlFor="cart-none">No cart or platform</Label></div>
            {carts.map((c) => (
              <div key={c.id} className="flex items-center gap-2"><RadioGroupItem value={c.id} id={`cart-${c.id}`} /><Label htmlFor={`cart-${c.id}`}>{c.name}</Label></div>
            ))}
          </RadioGroup>
        </section>
      )}

      <section className="space-y-3">
        <h2 className="font-semibold">{partner ? "3." : "2."} What development help do you have?</h2>
        <RadioGroup value={team} onValueChange={(v) => setTeam(v as Team)}>
          <div className="flex items-center gap-2"><RadioGroupItem value="none" id="t-n" /><Label htmlFor="t-n">None: we want no-code options</Label></div>
          <div className="flex items-center gap-2"><RadioGroupItem value="light" id="t-l" /><Label htmlFor="t-l">Some: a contractor or part-time developer</Label></div>
          <div className="flex items-center gap-2"><RadioGroupItem value="full" id="t-f" /><Label htmlFor="t-f">A full development team</Label></div>
        </RadioGroup>
      </section>

      <section className="space-y-3">
        <h2 className="font-semibold">{partner ? "4." : "3."} Constraints</h2>
        <div className="flex items-center gap-2">
          <Checkbox id="cards" checked={cards} onCheckedChange={(v) => setCards(v === true)} />
          <Label htmlFor="cards" className="font-normal">We have stored customer cards or subscriptions to move</Label>
        </div>
      </section>

      {needHow && <p className="text-sm text-destructive" role="alert">Say whether ARB or CIM is managed in the portal, by API, or both.</p>}
      <Button size="lg" onClick={submit}>See my move plan</Button>
    </main>
  );
}
