import { useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { Copy, Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { authHeaderMappings, exampleAuthnetHeaders, exampleVasHeaders, toAuthnetXml, crosswalkSources, errorCodeMappings, filterCrosswalk, responseExamples, statusMappings, transportMappings } from "@/lib/migration/api-crosswalk";
import { isTrack, trackLabel } from "@/lib/migration/track";

export const Route = createFileRoute("/$track/api-crosswalk")({
  head: () => ({ meta: [
    { title: "Payment request and error crosswalk | Authorize.net to Visa Acceptance" },
    { name: "description", content: "Side-by-side payment payloads, field mappings, transaction statuses and safe error handling for a move from Authorize.net to Visa Acceptance." },
    { property: "og:title", content: "Authorize.net to Visa Acceptance payment crosswalk" },
    { property: "og:description", content: "Compare authorization, capture, refund, void, saved customer and search requests with response handling." },
    { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" },
  ] }), component: ApiCrosswalk,
});
function Payload({ label, endpoint, payload, xml = false, raw }: { label: string; endpoint: string; payload?: object; xml?: boolean; raw?: string }) {
  const [state, setState] = useState<"idle" | "copied" | "error">("idle");
  const [format, setFormat] = useState<"json" | "xml">("json");
  const text = raw ?? (xml && format === "xml" ? toAuthnetXml(payload ?? {}) : JSON.stringify(payload, null, 2));
  async function copy() { try { await navigator.clipboard.writeText(text); setState("copied"); } catch { setState("error"); } }
  return <div className="min-w-0">
    <div className="mb-2 flex items-center justify-between gap-2"><h3 className="font-medium">{label}</h3><Button variant="ghost" size="icon" onClick={copy} aria-label={`Copy ${label} payload`} title={`Copy ${label} payload`}>{state === "copied" ? <Check /> : <Copy />}</Button></div>
    {xml && <div role="group" aria-label={`${label} request format`} className="mb-2 flex gap-1">{(["json", "xml"] as const).map(f => <Button key={f} size="sm" variant={format === f ? "secondary" : "ghost"} aria-pressed={format === f} onClick={() => setFormat(f)}>{f === "json" ? "JSON" : "XML"}</Button>)}</div>}
    <p className="mb-2 break-all font-mono text-xs text-primary">{endpoint}{xml && <span className="text-muted-foreground"> · Content-Type: {format === "xml" ? "text/xml" : "application/json"}</span>}</p>
    <pre className="max-h-96 overflow-auto rounded-md border border-border bg-card p-4 text-xs"><code>{text}</code></pre>
    <p role="status" className="min-h-5 text-xs text-muted-foreground">{state === "copied" ? "Payload copied." : state === "error" ? "Could not copy. Select the payload and copy it manually." : ""}</p>
  </div>;
}
function ApiCrosswalk() {
  const { track: raw } = Route.useParams(); const track = isTrack(raw) ? raw : "merchant";
  const [query, setQuery] = useState(""); const tasks = filterCrosswalk(query);
  return <main className="mx-auto max-w-6xl space-y-10 px-4 py-10">
    <header className="space-y-3"><p className="text-sm text-accent-foreground">{trackLabel[track]}</p><h1 className="text-3xl font-semibold">Payment request and error crosswalk</h1>
      <p className="max-w-3xl text-muted-foreground">Compare application programming interface (API) requests from Authorize.net with Visa Acceptance. These are semantic mappings, not a numeric error-code converter.</p>
      <p className="max-w-3xl text-sm text-muted-foreground">Sandbox-only examples. Authorize.net requests are shown in JSON or XML (same fields, same order). Visa Acceptance accepts JSON only, and its credentials move out of the body into signed headers (see Authentication and headers). Use the official software development kit (SDK), separate environment credentials and the documented regional host. Required fields and available actions depend on your processor and enabled products. No requests are sent from this page.</p>
      <div className="flex flex-wrap gap-3"><Link to="/$track/compare" params={{ track }} className="text-primary underline">Feature comparison</Link><a href="#auth" className="text-primary underline">Authentication and headers</a><a href="#statuses" className="text-primary underline">Transaction status mappings</a><a href="#transport" className="text-primary underline">Transport and retry handling</a><a href="#sources" className="text-primary underline">Official references</a></div>
      <Input aria-label="Search request crosswalk" placeholder="Search capture, refund, profile or a field name" value={query} onChange={e => setQuery(e.target.value)} className="max-w-lg" />
      <nav aria-label="Payment operations" className="flex flex-wrap gap-2">{tasks.map(task => <Button key={task.id} asChild variant="outline" size="sm"><a href={`#${task.id}`}>{task.title}</a></Button>)}</nav>
    </header>
    {tasks.length === 0 && <div className="space-y-2"><p className="text-muted-foreground">No matching operations.</p><Button variant="outline" onClick={() => setQuery("")}>Clear search</Button></div>}
    {tasks.map(task => <section key={task.id} id={task.id} className="scroll-mt-36 space-y-4 border-t border-border pt-6"><h2 className="text-xl font-semibold">{task.title}</h2><div className="grid gap-6 md:grid-cols-2"><Payload label="Authorize.net" xml {...task.authnet} /><Payload label="Visa Acceptance" {...task.vas} /></div>
      <div className="overflow-x-auto"><table className="w-full text-left text-sm"><thead className="text-muted-foreground"><tr><th className="p-2">Authorize.net field</th><th className="p-2">Visa Acceptance field</th><th className="p-2">What changes</th></tr></thead><tbody>{task.fields.map(field => <tr key={field.from} className="border-t border-border"><td className="break-words p-2 font-mono text-xs">{field.from}</td><td className="break-words p-2 font-mono text-xs">{field.to}</td><td className="p-2">{field.note}</td></tr>)}</tbody></table></div>
      <p className="text-sm text-muted-foreground"><span className="font-medium text-accent-foreground">Watch out: </span>{task.caution}</p>
    </section>)}
    <section id="auth" className="scroll-mt-36 space-y-4 border-t border-border pt-6"><h2 className="text-xl font-semibold">Authentication and headers</h2><p className="max-w-3xl text-sm text-muted-foreground">The biggest code change after the payload: Authorize.net reads credentials from the request body, while Visa Acceptance signs every request with headers built on your server. Placeholder values only; the official software development kit computes the digest and signature for you.</p>
      <div className="grid gap-6 md:grid-cols-2"><Payload label="Authorize.net headers" endpoint="Credentials in the body" raw={exampleAuthnetHeaders} /><Payload label="Visa Acceptance headers" endpoint="HTTP Signature authentication" raw={exampleVasHeaders} /></div>
      <div className="overflow-x-auto"><table className="w-full min-w-[760px] text-left text-sm"><thead className="text-muted-foreground"><tr><th className="p-3">Topic</th><th className="p-3">Authorize.net</th><th className="p-3">Visa Acceptance</th><th className="p-3">What to change</th></tr></thead><tbody>{authHeaderMappings.map(row => <tr key={row.topic} className="border-t border-border align-top"><td className="p-3 font-medium">{row.topic}</td><td className="break-words p-3 font-mono text-xs">{row.authnet}</td><td className="break-words p-3 font-mono text-xs">{row.vas}</td><td className="p-3">{row.action}</td></tr>)}</tbody></table></div>
    </section>
    <section id="statuses" className="scroll-mt-36 space-y-4 border-t border-border pt-6"><h2 className="text-xl font-semibold">Transaction status mappings</h2><p className="text-sm text-muted-foreground">Read Authorize.net messages.resultCode separately from transactionResponse.responseCode. Visa Acceptance status, errorInformation and processorInformation also describe different layers. Preserve the original response for support without logging secrets or card details.</p>
      <div className="grid gap-6 md:grid-cols-2"><Payload label="Authorize.net response" endpoint="Illustrative authorization response excerpt" payload={responseExamples.authnet} /><Payload label="Visa Acceptance response" endpoint="Illustrative authorization response excerpt" payload={responseExamples.vas} /></div>
      <div className="overflow-x-auto"><table className="w-full min-w-[700px] text-left text-sm"><thead className="text-muted-foreground"><tr><th className="p-3">Authorize.net</th><th className="p-3">Visa Acceptance</th><th className="p-3">Meaning</th><th className="p-3">Next action</th></tr></thead><tbody>{statusMappings.map(row => <tr key={row.id} className="border-t border-border align-top"><td className="p-3 font-mono text-xs">{row.authnet}</td><td className="p-3 font-mono text-xs">{row.vas}</td><td className="p-3">{row.meaning}</td><td className="p-3">{row.action}</td></tr>)}</tbody></table></div>
      <p className="text-sm text-muted-foreground">Address Verification Service (AVS) and card security-code checks have their own fields and code sets; do not copy the old approval rules or assume a processor response code is the transaction status. Unknown statuses require investigation, not automatic fulfillment or retries.</p>
    </section>
    <section className="space-y-4 border-t border-border pt-6"><h2 className="text-xl font-semibold">Common error codes: translate the handling, not the number</h2><p className="text-sm text-muted-foreground">These Authorize.net codes come from its official response-code reference. Visa Acceptance reason strings vary by operation and processor: the right column describes the matching investigation, not an exact code substitution.</p><div className="overflow-x-auto"><table className="w-full min-w-[650px] text-left text-sm"><thead className="text-muted-foreground"><tr><th className="p-3">Authorize.net code</th><th className="p-3">Meaning</th><th className="p-3">Visa Acceptance handling</th><th className="p-3">Next step</th></tr></thead><tbody>{errorCodeMappings.map(row => <tr key={row.code} className="border-t border-border align-top"><td className="p-3 font-mono">{row.code}</td><td className="p-3">{row.meaning}</td><td className="p-3">{row.vas}</td><td className="p-3">{row.action}</td></tr>)}</tbody></table></div></section>
    <section id="transport" className="scroll-mt-36 space-y-4 border-t border-border pt-6"><h2 className="text-xl font-semibold">Hypertext Transfer Protocol (HTTP) and retry handling</h2><p className="text-sm text-muted-foreground">General transport guidance, not a promise that every endpoint returns every code. Authorize.net can return transaction errors inside a successful HTTP response too.</p><dl className="divide-y divide-border">{transportMappings.map(row => <div key={row.code} className="grid gap-2 py-3 sm:grid-cols-[140px_1fr]"><dt className="font-mono text-sm text-primary">{row.code}</dt><dd className="text-sm">{row.meaning}</dd></div>)}</dl></section>
    <section id="sources" className="scroll-mt-36 space-y-3 border-t border-border pt-6"><h2 className="text-xl font-semibold">Official references</h2><ul className="space-y-2">{crosswalkSources.map(source => <li key={source.url}><a href={source.url} target="_blank" rel="noreferrer" className="text-sm text-primary underline">{source.label}</a></li>)}</ul><p className="text-sm text-muted-foreground">Use the SMB documentation hub for the current workflow. Confirm endpoint-specific validation and processor behavior in your sandbox before production; this crosswalk is not an exhaustive error-code dictionary.</p></section>
  </main>;
}
