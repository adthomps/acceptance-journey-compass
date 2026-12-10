export type Effort = "Low" | "Medium" | "High";
export type AreaId = "portal" | "portfolio" | "hosted" | "api";

export interface Mapping {
  id: string;
  area: AreaId;
  audience: "merchant" | "partner";
  authnet: string;
  vas: string;
  notes: string;
  effort: Effort;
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

export type ResourceAudience = "merchant" | "partner" | "both";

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

export interface HowToStep {
  id: string;
  title: string;
  body: string;
  snippet?: string;
  authnetNote?: string;
}

/** A task-based, numbered walkthrough for one track. */
export interface HowToGuide {
  id: string;
  track: "merchant" | "partner";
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
}
