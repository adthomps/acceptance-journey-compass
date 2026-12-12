import type { Setup } from "./schema";
import type { Track } from "@/lib/migration/track";
import type { Usage } from "@/lib/migration/recommend";

/** Assessment answers as they travel in the URL. */
export interface AnswerSearch { usage?: string | undefined; boarding?: string | undefined; credentials?: string | undefined; integration?: string | undefined; cart?: string | undefined; merchants?: number | undefined; cards?: boolean | undefined }

const cartIds = ["shopify", "woocommerce", "opencart", "adobe-commerce", "salesforce", "other"] as const;

/** Turn Move Assessment answers into a starting AI move plan setup. Pure, so it is unit tested. */
export function setupFromAnswers(track: Track, a: AnswerSearch): Setup {
  const used = new Set((a.usage ? a.usage.split(",") : []) as Usage[]);
  const how = (u: Usage): Setup["arb"] => (used.has(u) ? (used.has("api") ? "both" : "portal") : "none");
  const portal: Setup["portal"] = used.has("portal") ? ["vt", "search", "reports", "users"] : [];
  if (used.has("invoicing")) portal.push("invoicing");
  const hosted: Setup["hosted"] = [];
  if (used.has("hosted")) hosted.push("accept-hosted");
  if (used.has("invoicing")) hosted.push("payment-links");
  if (used.has("legacy")) hosted.push("sim");
  const api: Setup["api"] = [];
  if (used.has("api")) api.push("xml-json", "acceptjs");
  if (used.has("webhooks")) api.push("webhooks");
  if (used.has("legacy")) api.push("aim");
  const partner: Setup["partner"] = [];
  if (track === "acquirer") {
    if (a.boarding === "manual" || a.boarding === "both") partner.push("acq-boarding-manual");
    if (a.boarding === "api" || a.boarding === "both") partner.push("acq-boarding-api");
  }
  if (track === "integrator") {
    if (a.credentials === "per-merchant") partner.push("int-per-merchant-keys");
    if (a.integration === "plugin") partner.push("int-plugin");
    if (used.has("webhooks")) partner.push("int-webhooks");
  }
  const cim = how("cim");
  const cart = cartIds.find((c) => c === a.cart);
  return {
    track, arb: how("arb"), arbCount: "",
    cim: cim === "none" && a.cards ? "api" : cim, cimCount: "",
    portal, hosted, api, partner,
    ...(track === "merchant" && cart ? { cart } : {}),
    merchants: track !== "merchant" && a.merchants ? String(a.merchants) : "",
    deadline: "", notes: "",
  };
}
