export type Effort = "Low" | "Medium" | "High";
export type AreaId = "portal" | "portfolio" | "integration" | "onboarding" | "hosted" | "api";
/** Compare groups describe the interaction, independently of the guide's planning area. */
export type CompareAreaId = "portal" | "hosted" | "api" | "isv";
export type Audience = "merchant" | "acquirer" | "integrator";
/** Shopping cart or ISV platform a merchant takes payments through; "other" covers everything else. */
export type CartId = "shopify" | "woocommerce" | "opencart" | "adobe-commerce" | "salesforce" | "other";
export interface Cart { id: CartId; name: string; desc: string; guideId: string }

export interface IsvReplacement {
  id: string;
  platform: string;
  product: string;
  status: "Marketplace listing" | "Documented integration" | "To be determined";
  url?: string;
  notes: string;
}

export interface Mapping {
  id: string;
  area: AreaId;
  compareArea: CompareAreaId;
  audience: Audience;
  authnet: string;
  vas: string;
  notes: string;
  effort: Effort;
  /** Step-by-step guide for this row, in the row's audience track. */
  guideId?: string;
}

export interface ChecklistItem {
  id: string;
  label: string;
}

export interface CodeCompare {
  title: string;
  authnet: string;
  vas: string;
}

/** "both" means every track. */
export type ResourceAudience = Audience | "both";

export interface Resource {
  title: string;
  url?: string;
  desc: string;
  audience: ResourceAudience;
}

export interface AreaGuide {
  id: AreaId;
  title: string;
  summary: string;
  audience: string;
  checklist: ChecklistItem[];
  gotchas: string[];
  code?: CodeCompare[];
}

export type GuideKind = "portal" | "lowcode" | "api";

export interface GuideLink {
  label: string;
  url: string;
}

export interface HowToStep {
  id: string;
  title: string;
  body: string;
  snippet?: string;
  authnetNote?: string;
  /** A real portal page or official documentation that helps complete this step. */
  action?: GuideLink;
}

/** A task-based, numbered walkthrough for one track. */
export interface HowToGuide {
  id: string;
  track: Audience;
  kind: GuideKind;
  area: AreaId;
  title: string;
  summary: string;
  minutes: number;
  /** Shown as a high-risk callout when set. */
  risk?: string;
  prerequisites: string[];
  steps: HowToStep[];
  verify: string[];
  related: string[];
  /** Main destination for a task-based guide, such as the production portal. */
  primaryAction?: GuideLink;
  /** Alternate destination, such as the sandbox portal. */
  secondaryAction?: GuideLink;
  /** Official material used to write and verify the guide. */
  sources?: GuideLink[];
}
