import { ApiCrosswalkLink } from "@/components/migration/ApiCrosswalkLink";
import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod";
import { Input } from "@/components/ui/input";
import { MappingGuideLink } from "@/components/migration/MappingGuideLink";
import { SideBySideLink } from "@/components/migration/SideBySideLink";
import { EffortBadge } from "@/components/migration/EffortBadge";
import { IsvReplacementTable } from "@/components/migration/IsvReplacementTable";
import { compareAreaIds, compareAreaNames, mappingsFor, isvReplacements, isvReplacementById } from "@/lib/migration/content";
import { isTrack, trackLabel } from "@/lib/migration/track";

export const Route = createFileRoute("/$track/compare")({
  validateSearch: z.object({ q: z.string().optional(), area: z.string().optional() }),
  head: () => ({
    meta: [
      { title: "Compare interactions | Authorize.net to Visa Acceptance" },
      { name: "description", content: "Compare Authorize.net and Visa Acceptance portal tasks, hosted solutions, API calls and shopping-cart solutions." },
      { property: "og:title", content: "Compare interactions" },
      { property: "og:description", content: "Compare Authorize.net and Visa Acceptance portal tasks, hosted solutions, API calls and shopping-cart solutions." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Compare,
});

function Compare() {
  const { q = "", area } = Route.useSearch();
  const navigate = Route.useNavigate();
  const { track: raw } = Route.useParams();
  const track = isTrack(raw) ? raw : "merchant";
  const selectedArea = compareAreaIds.find((id) => id === area);
  const term = q.toLowerCase();
  const rows = mappingsFor(track).filter(
    (m) => (!selectedArea || m.compareArea === selectedArea) && (!term || `${m.authnet} ${m.vas} ${m.notes}`.toLowerCase().includes(term)),
  );

  return (
    <main className="mx-auto max-w-6xl space-y-6 px-4 py-10">
      <div className="space-y-3">
        <div><p className="text-sm text-accent-foreground">{trackLabel[track]}</p><h1 className="text-3xl font-semibold">Compare interactions</h1></div>
        <p className="max-w-3xl text-sm text-muted-foreground">Compare the work you do, not just product names. Saved customers and subscriptions appear under Portal Interactions for manual work and under Application Programming Interfaces (APIs) for Extensible Markup Language (XML), JavaScript Object Notation (JSON) or Simple Object Access Protocol (SOAP) integrations. Accept Customer remains the hosted saved-card interaction.</p>
      </div>
      <div className="flex flex-wrap items-center gap-3">
        <Input
          aria-label="Search interactions"
          placeholder="Search, for example saved customers, recurring, boarding"
          value={q}
          onChange={(e) => navigate({ to: ".", search: (p) => ({ ...p, q: e.target.value || undefined }), replace: true })}
          className="max-w-sm"
        />
        <div className="flex flex-wrap gap-1">
          {[undefined, ...compareAreaIds].map((a) => (
            <button
              key={a ?? "all"}
              aria-pressed={selectedArea === a}
              onClick={() => navigate({ to: ".", search: (p) => ({ ...p, area: a }) })}
              className={`rounded-md px-3 py-1.5 text-sm ${selectedArea === a ? "bg-accent text-accent-foreground" : "text-muted-foreground hover:text-foreground"}`}
            >
              {a ? compareAreaNames[a] : "All"}
            </button>
          ))}
        </div>
      </div>
      {rows.length === 0 ? (
        <p className="py-10 text-center text-muted-foreground">No matching features. Try another search.</p>
      ) : (
        <div className="overflow-x-auto rounded-lg border border-border">
          <table className="w-full text-sm">
            <thead className="bg-card text-left text-muted-foreground">
              <tr><th className="p-3">Interaction</th><th className="p-3">Authorize.net</th><th className="p-3">Visa Acceptance</th><th className="p-3">Notes</th><th className="p-3">Effort</th></tr>
            </thead>
            <tbody className="divide-y divide-border">
              {rows.map((m) => (
                <tr key={m.id} className="align-top">
                  <td className="p-3 text-muted-foreground">{compareAreaNames[m.compareArea]}{track !== "merchant" && m.audience === "merchant" && <span className="mt-1 block text-xs text-accent-foreground">For your merchants</span>}</td>
                  <td className="p-3">{m.authnet}</td>
                  <td className="p-3 font-medium">{m.vas}{isvReplacementById(m.id.replace(/^cart-/, ""))?.url && <a href={isvReplacementById(m.id.replace(/^cart-/, ""))?.url} target="_blank" rel="noreferrer" className="mt-2 block text-primary hover:underline">Open replacement listing<span className="sr-only"> (opens in a new tab)</span></a>}</td>
                  <td className="p-3 text-muted-foreground">{m.notes}<MappingGuideLink mapping={m} track={track} /><SideBySideLink mappingId={m.id} track={track} /><ApiCrosswalkLink mappingId={m.id} track={track} /></td>
                  <td className="p-3"><EffortBadge effort={m.effort} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      {(!selectedArea || selectedArea === "isv") && <IsvReplacementTable items={isvReplacements.filter((item) => !term || `${item.platform} ${item.product} ${item.notes} ${item.status}`.toLowerCase().includes(term))} />}
    </main>
  );
}
