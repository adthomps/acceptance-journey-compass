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
