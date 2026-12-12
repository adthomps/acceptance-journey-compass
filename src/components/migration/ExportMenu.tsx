import { useState } from "react";
import { Button } from "@/components/ui/button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { buildBlueprint, buildHtmlGuide, buildPrompt, type Audience, type ExportInput } from "@/lib/export";

function download(name: string, body: string, type: string) {
  const url = URL.createObjectURL(new Blob([body], { type }));
  const a = document.createElement("a"); a.href = url; a.download = name; a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

const audiencesFor = (track: ExportInput["track"]): { id: Audience; label: string }[] =>
  track === "acquirer"
    ? [{ id: "partner", label: "Partner team" }, { id: "developer", label: "Developer" }]
    : track === "integrator"
      ? [{ id: "integrator", label: "Platform team" }, { id: "developer", label: "Developer" }]
      : [{ id: "operations", label: "Operations" }, { id: "developer", label: "Developer" }];

export function ExportMenu({ input, title, fileBase, includeBlueprint = true }: { input: ExportInput; title: string; fileBase: string; includeBlueprint?: boolean }) {
  const [status, setStatus] = useState("");
  async function copy(a: Audience) {
    try { await navigator.clipboard.writeText(buildPrompt(input, a)); setStatus("Prompt copied"); }
    catch { setStatus("Couldn't copy. Try the download instead."); }
  }
  return (
    <div className="flex items-center gap-2 print:hidden">
      <DropdownMenu>
        <DropdownMenuTrigger asChild><Button variant="outline">Export</Button></DropdownMenuTrigger>
        <DropdownMenuContent align="end">
          <DropdownMenuLabel>Copy prompt for an artificial intelligence assistant</DropdownMenuLabel>
          {audiencesFor(input.track).map((a) => <DropdownMenuItem key={a.id} onSelect={() => copy(a.id)}>For {a.label.toLowerCase()}</DropdownMenuItem>)}
          <DropdownMenuItem onSelect={() => download(`${fileBase}-prompt.md`, buildPrompt(input, input.track === "acquirer" ? "partner" : input.track === "integrator" ? "integrator" : "developer"), "text/markdown")}>Download prompt (Markdown file)</DropdownMenuItem>
          <DropdownMenuSeparator />
          <DropdownMenuItem onSelect={() => download(`${fileBase}-guide.html`, buildHtmlGuide(input, title), "text/html")}>Download web page guide</DropdownMenuItem>
          {includeBlueprint && <DropdownMenuItem onSelect={() => download(`${fileBase}-blueprint.json`, JSON.stringify(buildBlueprint(input), null, 2), "application/json")}>Download data blueprint</DropdownMenuItem>}
        </DropdownMenuContent>
      </DropdownMenu>
      <span role="status" className="text-sm text-accent-foreground">{status}</span>
    </div>
  );
}
