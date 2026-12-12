import type { Track } from "./track";
import { cartById } from "./content";
import type { AreaId, CartId, Effort } from "./types";
import { createAbbreviationExpander } from "./terminology";

export type Role = "merchant" | "partner";
export type Team = "none" | "light" | "full";
export type Boarding = "manual" | "api" | "both";
export type IntegrationType = "api" | "hosted" | "plugin";
export type CredentialModel = "per-merchant" | "partner";
export type Usage = "portal" | "boarding" | "hosted" | "invoicing" | "arb" | "api" | "cim" | "webhooks" | "legacy";

export interface Answers {
  role: Role;
  usage: Usage[];
  team: Team;
  merchants?: number;
  storedCards: boolean;
  boarding?: Boarding;
  integration?: IntegrationType;
  credentials?: CredentialModel;
  /** Merchant only: the shopping cart or platform payments run through. */
  cart?: CartId;
}

export interface Recommendation {
  path: string;
  areas: { id: AreaId; effort: Effort }[];
  risks: string[];
  phases: string[];
}

const label: Record<AreaId, string> = { portal: "Portal", portfolio: "Partner/Portfolio", integration: "Platform integration", onboarding: "Merchant onboarding", hosted: "Hosted", api: "API" };
const bump = (e: Effort): Effort => (e === "Low" ? "Medium" : "High");

function expandRecommendation(recommendation: Recommendation): Recommendation {
  const expand = createAbbreviationExpander();
  return { ...recommendation, path: expand(recommendation.path), risks: recommendation.risks.map(expand), phases: recommendation.phases.map(expand) };
}

export function recommend(a: Answers): Recommendation {
  const areas: { id: AreaId; effort: Effort }[] = [];
  const u = new Set(a.usage);

  if (a.role === "partner" || u.has("boarding")) {
    const big = (a.merchants ?? 0) >= 100;
    areas.push({ id: "portfolio", effort: big ? "High" : "Medium" });
  }
  if (u.has("portal") || areas.length === 0) areas.push({ id: "portal", effort: u.has("portal") && (u.has("arb") || u.has("cim")) ? "High" : "Low" });

  const apiUse = u.has("legacy") || u.has("api") || u.has("cim") || u.has("webhooks");
  const hostedUse = u.has("hosted") || u.has("invoicing") || u.has("arb");
  // A team without developers should land on hosted products, even if it uses the API today.
  if (apiUse && a.team === "none") {
    areas.push({ id: "hosted", effort: "Medium" });
  } else {
    if (hostedUse) areas.push({ id: "hosted", effort: u.has("arb") ? "High" : "Low" });
    if (apiUse) {
      let effort: Effort = "Medium";
      if (u.has("cim") || a.storedCards) effort = bump(effort);
      areas.push({ id: "api", effort: a.team === "light" ? bump(effort) : effort });
    }
  }

  const risks: string[] = [];
  if (u.has("legacy")) risks.push("Older Authorize.net integrations (SIM, AIM, DPM, SOAP) need a full rewrite to Visa Acceptance APIs or hosted checkout, not a port.");
  const storedData = a.storedCards || u.has("cim") || u.has("arb");
  if (storedData) risks.push("High risk: saved cards (CIM) and subscriptions (ARB) cannot be copied. Cards move only through a secure provider-to-provider export and import with weeks of lead time; subscriptions are then rebuilt on the new tokens.");
  if (u.has("arb")) risks.push("High risk: ARB subscriptions have no plans, so each must be grouped into a Visa Acceptance plan; without a freeze window customers can be charged twice or not at all.");
  if (a.role === "partner") risks.push("Merchant re-boarding needs underwriting lead time; migrate in waves.");
  if (apiUse) risks.push("Response codes and webhook payloads differ; retest error handling.");
  risks.push("Reconcile reports for at least one full settlement cycle after cutover.");

  const cart = a.role === "merchant" && a.cart ? cartById(a.cart) : undefined;
  if (cart && !areas.some((x) => x.id === "hosted")) areas.push({ id: "hosted", effort: "Low" });
  if (cart) risks.push(`Saved cards and subscriptions inside ${cart.name} stay with Authorize.net until moved: plan the export before switching the cart.`);
  const ids = areas.map((x) => x.id);
  const path = ids.map((i) => label[i]).join(" + ");

  const phases = [
    "Discover: inventory features, users, reports and stored data",
    "Set up: sandbox accounts, keys, users and roles",
    ...(ids.includes("portfolio") ? ["Pilot: board and migrate a small merchant group"] : []),
    ...(storedData ? ["Stored data move: request the card export early, import it, map old profile IDs to new tokens, then rebuild subscriptions"] : []),
    ...(cart ? [`Cart: switch ${cart.name} to its Visa Acceptance payment option (see the ${cart.name} guide)`] : []),
    "Build & test: configure products and run sandbox tests",
    "Parallel run: process live traffic on both for a limited window",
    "Cut over: switch traffic, migrate tokens and schedules, monitor",
    "Close out: reconcile, retire Authorize.net access",
  ];

  return expandRecommendation({ path, areas, risks, phases });
}

const waveSize = (n: number) => (n >= 500 ? "waves of about 50 merchants" : n >= 100 ? "waves of about 25 merchants" : "one or two waves");

/** Partner plans add wave sizing and boarding (acquirers) or platform rollout (integrators) on top of the shared recommendation. */
export function recommendForTrack(track: Track, a: Omit<Answers, "role">): Recommendation {
  if (track === "merchant") {
    const { merchants: _m, boarding: _b, integration: _i, credentials: _c, ...rest } = a;
    return recommend({ ...rest, usage: rest.usage.filter((u) => u !== "boarding"), role: "merchant" });
  }
  const n = a.merchants ?? 0;
  if (track === "integrator") {
    const { boarding: _b, cart: _ct, ...rest } = a;
    const r = recommend({ ...rest, usage: rest.usage.filter((u) => u !== "boarding"), role: "merchant" });
    r.areas.unshift({ id: "integration", effort: a.integration === "plugin" || n >= 100 ? "High" : "Medium" }, { id: "onboarding", effort: n >= 100 ? "High" : "Medium" });
    r.areas = r.areas.filter((x) => x.id !== "portal");
    r.path = r.areas.map((x) => label[x.id]).join(" + ");
    const build = r.phases.findIndex((p) => p.startsWith("Build"));
    r.phases.splice(build + 1, 0, "Pilot: switch a few merchants on your platform first", `Rollout: release the update and move the rest of your merchants in ${waveSize(n)}`);
    if (a.credentials !== "partner") r.risks.splice(1, 0, "Per-merchant keys mean collecting new credentials from every merchant: consider partner credentials that act for each merchant.");
    r.risks.splice(1, 0, "Every request must carry the right merchant: test routing so no merchant is charged on another's account.");
    return expandRecommendation(r);
  }
  const { cart: _ct, ...pa } = a;
  const r = recommend({ ...pa, role: "partner" });
  const pilot = r.phases.findIndex((p) => p.startsWith("Pilot"));
  r.phases.splice(pilot + 1, 0, `Waves: re-board the rest of the portfolio in ${waveSize(n)}`);
  if (a.boarding !== "api") r.risks.splice(1, 0, "Manual boarding does not scale: plan Merchant Boarding API automation before the big waves.");
  return expandRecommendation(r);
}
