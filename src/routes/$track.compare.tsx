import { ApiCrosswalkLink } from "@/components/migration/ApiCrosswalkLink";
import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod";
import { Input } from "@/components/ui/input";
import { MappingGuideLink } from "@/components/migration/MappingGuideLink";
import { SideBySideLink } from "@/components/migration/SideBySideLink";
import { EffortBadge } from "@/components/migration/EffortBadge";
import { mappingsFor } from "@/lib/migration/content";
import { isTrack, trackLabel } from "@/lib/migration/track";

const areaNames: Record<string, string> = { portal: "Portal", portfolio: "Partners", hosted: "Hosted", api: "Application Programming Interfaces (APIs)" };

export const Route = createFileRoute("/$track/compare")({
  validateSearch: z.object({ q: z.string().optional(), area: z.string().optional() }),
  head: () => ({
    meta: [
      { title: "Feature comparison | Authorize.net to Visa Acceptance" },
      { name: "description", content: "Searchable Authorize.net to Visa Acceptance feature mapping." },
      { property: "og:title", content: "Feature comparison" },
      { property: "og:description", content: "Searchable Authorize.net to Visa Acceptance feature mapping." },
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
  const areaIds = track === "acquirer" ? ["portfolio", "portal", "hosted", "api"] : track === "integrator" ? ["integration", "onboarding", "portal", "hosted", "api"] : ["portal", "hosted", "api"];
  const term = q.toLowerCase();
  const rows = mappingsFor(track).filter(
    (m) => (!area || m.area === area) && (!term || `${m.authnet} ${m.vas} ${m.notes}`.toLowerCase().includes(term)),
  );

  return (
    <main className="mx-auto max-w-6xl space-y-6 px-4 py-10">
      <div><p className="text-sm text-accent-foreground">{trackLabel[track]}</p><h1 className="text-3xl font-semibold">Feature comparison</h1></div>
      <div className="flex flex-wrap items-center gap-3">
        <Input
          aria-label="Search features"
          placeholder="Search, for example recurring, boarding, webhook"
          value={q}
          onChange={(e) => navigate({ to: ".", search: (p) => ({ ...p, q: e.target.value || undefined }), replace: true })}
          className="max-w-sm"
        />
        <div className="flex flex-wrap gap-1">
          {[undefined, ...areaIds].map((a) => (
            <button
              key={a ?? "all"}
              onClick={() => navigate({ to: ".", search: (p) => ({ ...p, area: a }) })}
              className={`rounded-md px-3 py-1.5 text-sm ${area === a ? "bg-accent text-accent-foreground" : "text-muted-foreground hover:text-foreground"}`}
            >
              {a ? areaNames[a] : "All"}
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
              <tr><th className="p-3">Area</th><th className="p-3">Authorize.net</th><th className="p-3">Visa Acceptance</th><th className="p-3">Notes</th><th className="p-3">Effort</th></tr>
            </thead>
            <tbody className="divide-y divide-border">
              {rows.map((m) => (
                <tr key={m.id} className="align-top">
                  <td className="p-3 text-muted-foreground">{areaNames[m.area]}{track !== "merchant" && m.audience === "merchant" && <span className="mt-1 block text-xs text-accent-foreground">For your merchants</span>}</td>
                  <td className="p-3">{m.authnet}</td>
                  <td className="p-3 font-medium">{m.vas}</td>
                  <td className="p-3 text-muted-foreground">{m.notes}<MappingGuideLink mapping={m} track={track} /><SideBySideLink mappingId={m.id} track={track} /><ApiCrosswalkLink mappingId={m.id} track={track} /></td>
                  <td className="p-3"><EffortBadge effort={m.effort} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </main>
  );
}
