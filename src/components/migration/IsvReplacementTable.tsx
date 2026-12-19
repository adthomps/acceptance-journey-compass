import type { IsvReplacement } from "@/lib/migration/types";

export function IsvReplacementTable({ items }: { items: IsvReplacement[] }) {
  return (
    <section className="space-y-3" aria-labelledby="isv-replacements-title">
      <h2 id="isv-replacements-title" className="text-xl font-semibold">SMB replacement listings and integrations</h2>
      <p className="max-w-3xl text-sm text-muted-foreground">These are Visa Acceptance for SMB replacement options. A marketplace listing confirms the product is listed, not that your store version, region or existing saved cards are supported. Documented integration means an official guide exists; to be determined means a replacement is not yet confirmed, not that none exists.</p>
      {items.length === 0 ? <p className="text-sm text-muted-foreground">No replacement listings match this search.</p> : (
        <div className="overflow-x-auto rounded-lg border border-border">
          <table className="w-full text-left text-sm">
            <caption className="sr-only">Visa Acceptance for SMB platform replacements and confirmation status</caption>
            <thead className="bg-card text-muted-foreground"><tr><th scope="col" className="p-3">Platform</th><th scope="col" className="p-3">Replacement</th><th scope="col" className="p-3">Evidence</th><th scope="col" className="p-3">Before you move</th></tr></thead>
            <tbody className="divide-y divide-border">{items.map((item) => (
              <tr key={item.id} className="align-top">
                <th scope="row" className="p-3 font-medium">{item.platform}</th>
                <td className="p-3">{item.url ? <a href={item.url} target="_blank" rel="noreferrer" className="text-primary hover:underline">{item.product}<span className="sr-only"> (opens in a new tab)</span></a> : item.product}</td>
                <td className="p-3 text-muted-foreground">{item.status}</td>
                <td className="min-w-64 p-3 text-muted-foreground">{item.notes}</td>
              </tr>
            ))}</tbody>
          </table>
        </div>
      )}
      <p className="text-xs text-muted-foreground">Saved customer profiles, card tokens, subscriptions and open invoices need a separate move plan. Installing a replacement does not transfer them.</p>
    </section>
  );
}