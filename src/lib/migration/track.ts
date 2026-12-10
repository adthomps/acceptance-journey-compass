// Track = who the visitor is moving for. It is the first URL segment (/merchant/..., /partner/...).
export type Track = "merchant" | "partner";
export const tracks: Track[] = ["merchant", "partner"];
export const isTrack = (v: unknown): v is Track => v === "merchant" || v === "partner";

export const trackLabel: Record<Track, string> = { merchant: "Merchant", partner: "Partner / Portfolio" };

/** Guide pages that exist in each track (served by /$track/$area). */
export const trackAreas: Record<Track, string[]> = {
  merchant: ["portal", "hosted", "api"],
  partner: ["portfolio", "merchants"],
};

const shared = ["guides", "assess", "plan", "compare", "resources", "ask", "ai-plan", "saved"];

export interface NavItem { label: string; seg: string }
export const trackNav: Record<Track, NavItem[]> = {
  merchant: [
    { label: "Assess", seg: "assess" }, { label: "Guides", seg: "guides" }, { label: "Portal", seg: "portal" }, { label: "Hosted", seg: "hosted" },
    { label: "APIs", seg: "api" }, { label: "Compare", seg: "compare" }, { label: "Resources", seg: "resources" },
    { label: "Ask", seg: "ask" }, { label: "AI plan", seg: "ai-plan" }, { label: "Saved", seg: "saved" },
  ],
  partner: [
    { label: "Assess", seg: "assess" }, { label: "Guides", seg: "guides" }, { label: "Portfolio", seg: "portfolio" }, { label: "Your merchants", seg: "merchants" },
    { label: "Compare", seg: "compare" }, { label: "Resources", seg: "resources" }, { label: "Ask", seg: "ask" }, { label: "AI plan", seg: "ai-plan" }, { label: "Saved", seg: "saved" },
  ],
};

/** First path segment after the track to open when switching to `to`; "" means that track's home. */
export function segmentInOtherTrack(pathname: string, to: Track): string {
  const seg = pathname.split("/").filter(Boolean)[1] ?? "";
  if (seg === "plan") return "assess"; // a plan's answers belong to the track it was made in
  return shared.includes(seg) || trackAreas[to].includes(seg) ? seg : "";
}

/** Guide page for a content area inside a track: partners see merchant areas on "Your merchants". */
export function areaSegment(track: Track, area: string): string {
  if (track === "partner") return area === "portfolio" ? "portfolio" : "merchants";
  return area === "portfolio" ? "portal" : area;
}
