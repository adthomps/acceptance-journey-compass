import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import type { Role, Team, Usage } from "@/lib/migration/recommend";

export const Route = createFileRoute("/assess")({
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
  { id: "hosted", label: "Accept Hosted or hosted payment forms" },
  { id: "invoicing", label: "Invoicing or payment links" },
  { id: "arb", label: "Automated Recurring Billing (ARB)" },
  { id: "api", label: "Payment API / Accept.js" },
  { id: "cim", label: "Stored customer profiles (CIM)" },
  { id: "webhooks", label: "Webhooks or Silent Post" },
  { id: "legacy", label: "Deprecated Authorize.net options: SIM, AIM, DPM or SOAP API" },
];

function Assess() {
  const navigate = useNavigate();
  const [role, setRole] = useState<Role>("merchant");
  const [usage, setUsage] = useState<Usage[]>([]);
  const [team, setTeam] = useState<Team>("none");
  const [merchants, setMerchants] = useState("");
  const [cards, setCards] = useState(false);

  const toggle = (u: Usage, on: boolean) => setUsage((x) => (on ? [...x, u] : x.filter((y) => y !== u)));

  const submit = () => {
    const n = Number(merchants);
    navigate({
      to: "/plan",
      search: {
        role,
        team,
        cards,
        ...(usage.length ? { usage: usage.join(",") } : {}),
        ...(role === "partner" && n > 0 ? { merchants: n } : {}),
      },
    });
  };

  return (
    <main className="mx-auto max-w-3xl space-y-10 px-4 py-10">
      <div>
        <h1 className="text-3xl font-semibold">Move assessment</h1>
        <p className="mt-2 text-muted-foreground">Takes about a minute. Nothing is stored.</p>
      </div>

      <section className="space-y-3">
        <h2 className="font-semibold">1. Who are you moving for?</h2>
        <RadioGroup value={role} onValueChange={(v) => setRole(v as Role)}>
          <div className="flex items-center gap-2"><RadioGroupItem value="merchant" id="r-m" /><Label htmlFor="r-m">My own business (single merchant)</Label></div>
          <div className="flex items-center gap-2"><RadioGroupItem value="partner" id="r-p" /><Label htmlFor="r-p">A portfolio of merchants (partner, ISO, reseller, platform)</Label></div>
        </RadioGroup>
        {role === "partner" && (
          <div className="max-w-xs space-y-1 pt-2">
            <Label htmlFor="merchants">About how many merchants?</Label>
            <Input id="merchants" type="number" min={1} value={merchants} onChange={(e) => setMerchants(e.target.value)} />
          </div>
        )}
      </section>

      <section className="space-y-3">
        <h2 className="font-semibold">2. What do you use on Authorize.net today?</h2>
        {usageOptions.map((o) => (
          <div key={o.id} className="flex items-start gap-2">
            <Checkbox id={`u-${o.id}`} checked={usage.includes(o.id)} onCheckedChange={(v) => toggle(o.id, v === true)} className="mt-0.5" />
            <Label htmlFor={`u-${o.id}`} className="font-normal">{o.label}</Label>
          </div>
        ))}
      </section>

      <section className="space-y-3">
        <h2 className="font-semibold">3. What development help do you have?</h2>
        <RadioGroup value={team} onValueChange={(v) => setTeam(v as Team)}>
          <div className="flex items-center gap-2"><RadioGroupItem value="none" id="t-n" /><Label htmlFor="t-n">None: we want no-code options</Label></div>
          <div className="flex items-center gap-2"><RadioGroupItem value="light" id="t-l" /><Label htmlFor="t-l">Some: a contractor or part-time developer</Label></div>
          <div className="flex items-center gap-2"><RadioGroupItem value="full" id="t-f" /><Label htmlFor="t-f">A full development team</Label></div>
        </RadioGroup>
      </section>

      <section className="space-y-3">
        <h2 className="font-semibold">4. Constraints</h2>
        <div className="flex items-center gap-2">
          <Checkbox id="cards" checked={cards} onCheckedChange={(v) => setCards(v === true)} />
          <Label htmlFor="cards" className="font-normal">We have stored customer cards or subscriptions to move</Label>
        </div>
      </section>

      <Button size="lg" onClick={submit}>See my move plan</Button>
    </main>
  );
}
