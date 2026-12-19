import { useState } from "react";
import { Button } from "@/components/ui/button";
import { buildCustomerMappingTemplate, customerMappingFields } from "@/lib/migration/customer-mapping";

export function CustomerMappingReference() {
  const [status, setStatus] = useState("");
  function download() {
    try {
      const body = JSON.stringify(buildCustomerMappingTemplate(), null, 2);
      const url = URL.createObjectURL(new Blob([body], { type: "application/json;charset=utf-8" }));
      const link = document.createElement("a");
      link.href = url;
      link.download = "customer-profile-token-mapping-template.json";
      document.body.appendChild(link);
      link.click();
      link.remove();
      setTimeout(() => URL.revokeObjectURL(url), 30_000);
      setStatus("Mapping template download requested. Keep completed mappings in your own secure records.");
    } catch {
      setStatus("Could not prepare the download. Try Export → Download data blueprint for the same mapping template.");
    }
  }
  return <section aria-labelledby="customer-mapping-title" className="space-y-4 border-t border-border pt-6">
    <h2 id="customer-mapping-title" className="text-xl font-semibold">Customer profile-to-token mapping</h2>
    <p className="text-sm text-muted-foreground">Map Customer Information Manager (CIM) profile identifiers to confirmed Token Management Service (TMS) identifiers. Existing profiles and subscriptions require a manual per-merchant move; this worksheet does not move data or provide card-data export steps.</p>
    <div className="overflow-x-auto"><table className="w-full min-w-[700px] table-fixed text-left text-sm"><thead><tr className="text-muted-foreground"><th className="p-2">Blueprint key</th><th className="p-2">Authorize.net reference</th><th className="p-2">Visa Acceptance reference</th><th className="p-2">Check before using</th></tr></thead><tbody>{customerMappingFields.map(field => <tr key={field.key} className="border-t border-border align-top"><td className="break-all p-2 font-mono text-xs">{field.key}</td><td className="break-all p-2 font-mono text-xs">{field.source}</td><td className="break-all p-2 font-mono text-xs">{field.target}</td><td className="p-2">{field.note}</td></tr>)}</tbody></table></div>
    <p className="text-sm text-muted-foreground">The keys in the downloaded worksheet are our mapping format, not a request accepted by either provider. Unknown values are null. Ask the merchant or provider when a value is not shown; keep Production and Sandbox in separate files.</p>
    <Button variant="outline" onClick={download}>Download profile mapping template (JSON)</Button>
    <p role="status" className="text-sm text-accent-foreground">{status}</p>
    <p className="text-sm text-muted-foreground">This downloads a blank file only. No completed mappings, card details or credentials are collected or saved here. Edit the file in your own secure records. Import on My move reopens guides and plans only—it does not read or validate your mapping rows.</p>
  </section>;
}
