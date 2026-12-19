import type { Setup } from "./schema";
import type { Track } from "@/lib/migration/track";
import type { Usage } from "@/lib/migration/recommend";

/** Assessment answers as they travel in the URL. */
export interface AnswerSearch { usage?: string | undefined; boarding?: string | undefined; credentials?: string | undefined; integration?: string | undefined; cart?: string | undefined; merchants?: number | undefined; cards?: boolean | undefined; arbHow?: string | undefined; cimHow?: string | undefined }

const cartIds = ["shopify", "woocommerce", "opencart", "adobe-commerce", "salesforce", "other"] as const;
const howValues = ["portal", "api", "both"] as const;

function answeredHow(value: string | undefined): Setup["arb"] | undefined {
  return howValues.find((item) => item === value);
}

/** Turn Move Assessment answers into a starting AI move plan setup. Pure, so it is unit tested. */
export function setupFromAnswers(track: Track, a: AnswerSearch): Setup {
  const used = new Set((a.usage ? a.usage.split(",") : []) as Usage[]);
  const portal: Setup["portal"] = used.has("portal") ? ["vt", "search", "reports", "users"] : [];
  if (used.has("invoicing")) portal.push("invoicing");
  const hosted: Setup["hosted"] = [];
  if (used.has("accept-hosted")) hosted.push("accept-hosted");
  if (used.has("accept-ui")) hosted.push("accept-ui");
  if (used.has("accept-customer")) hosted.push("accept-customer");
  if (used.has("sim")) hosted.push("sim");
  if (used.has("dpm")) hosted.push("dpm");
  if (used.has("simple-checkout")) hosted.push("payment-button");
  if (used.has("payment-links")) hosted.push("payment-links");
  const api: Setup["api"] = [];
  if (used.has("xml-json")) api.push("xml-json");
  if (used.has("aim")) api.push("aim");
  if (used.has("soap")) api.push("soap");
  if (used.has("acceptjs")) api.push("acceptjs");
  if (used.has("webhooks") || used.has("silent-post")) api.push("webhooks");
  if (used.has("reporting")) api.push("reporting");
  if (used.has("relay")) api.push("relay");
  const partner: Setup["partner"] = [];
  if (track === "acquirer") {
    if (a.boarding === "manual" || a.boarding === "both") partner.push("acq-boarding-manual");
    if (a.boarding === "api" || a.boarding === "both") partner.push("acq-boarding-api");
  }
  if (track === "integrator") {
    if (a.credentials === "per-merchant") partner.push("int-per-merchant-keys");
    if (a.integration === "plugin") partner.push("int-plugin");
    if (used.has("webhooks") || used.has("silent-post")) partner.push("int-webhooks");
  }
  const cart = cartIds.find((c) => c === a.cart);
  const notes = [
    used.has("hosted") ? "An older assessment said hosted payment forms. Say which hosted product is in use." : "",
    used.has("api") ? "An older assessment said Payment API. Say whether that is XML/JSON, AIM, SOAP, or Accept.js." : "",
    used.has("legacy") ? "An older assessment said SIM, AIM, DPM, or SOAP. Say which of those are in use." : "",
    used.has("arb") && !answeredHow(a.arbHow) ? "ARB is in use. Say whether it is managed in the portal, by API, or both." : "",
    used.has("cim") && !answeredHow(a.cimHow) ? "CIM is in use. Say whether it is managed in the portal, by API, or both." : "",
    used.has("echeck") ? "ACH/eCheck is in use. It follows the current checkout or direct API." : "",
    used.has("wallets") ? "Apple Pay or Google Pay is in use. It follows the current checkout or direct API." : "",
    used.has("paypal") ? "PayPal is in use. It follows the current checkout or direct API." : "",
    used.has("payer-auth") ? "3-D Secure is in use. It follows the current checkout or direct API." : "",
    a.cards && !used.has("cim") ? "Stored cards or subscriptions were checked. Say whether CIM or ARB is in use." : "",
  ].filter(Boolean).join(" ");
  return {
    track,
    arb: used.has("arb") ? (answeredHow(a.arbHow) ?? "none") : "none",
    arbCount: "",
    cim: used.has("cim") ? (answeredHow(a.cimHow) ?? "none") : "none",
    cimCount: "",
    portal, hosted, api, partner,
    ...(track === "merchant" && cart ? { cart } : {}),
    merchants: track !== "merchant" && a.merchants ? String(a.merchants) : "",
    deadline: "", notes,
  };
}
