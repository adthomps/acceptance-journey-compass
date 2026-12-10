import { useState } from "react";
import { Button } from "@/components/ui/button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { buildBlueprint, buildHtmlGuide, buildPrompt, type Audience, type ExportInput } from "@/lib/export";

function download(name: string, body: string, type: string) {
  const url = URL.createObjectURL(new Blob([body], { type }));
  const a = document.createElement("a"); a.href = url; a.download = name; a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

const audiences: { id: Audience; label: string }[] = [
  { id: "developer", label: "Developer" }, { id: "operations", label: "Operations" }, { id: "partner", label: "Partner" },
];

export function ExportMenu({ input, title, fileBase }: { input: ExportInput; title: string; fileBase: string }) {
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
          <DropdownMenuLabel>Copy AI prompt</DropdownMenuLabel>
          {audiences.map((a) => <DropdownMenuItem key={a.id} onSelect={() => copy(a.id)}>For {a.label.toLowerCase()}</DropdownMenuItem>)}
          <DropdownMenuItem onSelect={() => download(`${fileBase}-prompt.md`, buildPrompt(input, "developer"), "text/markdown")}>Download prompt (.md)</DropdownMenuItem>
          <DropdownMenuSeparator />
          <DropdownMenuItem onSelect={() => download(`${fileBase}-guide.html`, buildHtmlGuide(input, title), "text/html")}>Download HTML guide</DropdownMenuItem>
          <DropdownMenuItem onSelect={() => download(`${fileBase}-blueprint.json`, JSON.stringify(buildBlueprint(input), null, 2), "application/json")}>Download blueprint (.json)</DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
      <span role="status" className="text-sm text-accent-foreground">{status}</span>
    </div>
  );
}
