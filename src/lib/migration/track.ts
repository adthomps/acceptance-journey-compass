// Track = who the visitor is moving for. It is the first URL segment (/merchant/..., /partner/...).
export type Track = "merchant" | "acquirer" | "integrator";
export const tracks: Track[] = ["merchant", "acquirer", "integrator"];
export const isTrack = (v: unknown): v is Track => v === "merchant" || v === "acquirer" || v === "integrator";
/** Both partner types share partner-only logic such as portfolio size and waves. */
export const isPartner = (t: Track): boolean => t !== "merchant";

export const trackLabel: Record<Track, string> = { merchant: "Merchant", acquirer: "Acquiring Partner", integrator: "Technology Integrator Partner" };
export const trackShortLabel: Record<Track, string> = { merchant: "Merchant", acquirer: "Acquiring", integrator: "Technology Integrator" };

/** Guide pages that exist in each track (served by /$track/$area). */
export const trackAreas: Record<Track, string[]> = {
  merchant: ["portal", "hosted", "api"],
  acquirer: ["portfolio", "merchants"],
  integrator: ["integration", "onboarding", "merchants"],
};

const shared = ["api-crosswalk", "mle-setup", "my-move", "search", "glossary", "guides", "assess", "plan", "compare", "resources", "ask", "ai-plan", "saved"];

export interface NavItem { label: string; seg: string }
export const trackNav: Record<Track, NavItem[]> = {
  merchant: [
    { label: "My move", seg: "my-move" }, { label: "Assess", seg: "assess" }, { label: "Guides", seg: "guides" }, { label: "Portal", seg: "portal" }, { label: "Hosted", seg: "hosted" }, { label: "Carts", seg: "carts" },
    { label: "Direct integrations", seg: "api" }, { label: "Compare", seg: "compare" }, { label: "Request crosswalk", seg: "api-crosswalk" }, { label: "Message encryption setup", seg: "mle-setup" }, { label: "Side by side", seg: "side-by-side" }, { label: "Resources", seg: "resources" },
    { label: "Search", seg: "search" }, { label: "Ask", seg: "ask" }, { label: "Plan builder", seg: "ai-plan" }, { label: "Saved", seg: "saved" },
  ],
  acquirer: [
    { label: "My move", seg: "my-move" }, { label: "Assess", seg: "assess" }, { label: "Guides", seg: "guides" }, { label: "Rollout plan", seg: "rollout" }, { label: "Portfolio", seg: "portfolio" }, { label: "Your merchants", seg: "merchants" },
    { label: "Compare", seg: "compare" }, { label: "Request crosswalk", seg: "api-crosswalk" }, { label: "Message encryption setup", seg: "mle-setup" }, { label: "Resources", seg: "resources" }, { label: "Search", seg: "search" }, { label: "Ask", seg: "ask" }, { label: "Plan builder", seg: "ai-plan" }, { label: "Saved", seg: "saved" },
  ],
  integrator: [
    { label: "My move", seg: "my-move" }, { label: "Assess", seg: "assess" }, { label: "Guides", seg: "guides" }, { label: "Rollout plan", seg: "rollout" }, { label: "Integration", seg: "integration" }, { label: "Onboarding", seg: "onboarding" }, { label: "Your merchants", seg: "merchants" },
    { label: "Compare", seg: "compare" }, { label: "Request crosswalk", seg: "api-crosswalk" }, { label: "Message encryption setup", seg: "mle-setup" }, { label: "Resources", seg: "resources" }, { label: "Search", seg: "search" }, { label: "Ask", seg: "ask" }, { label: "Plan builder", seg: "ai-plan" }, { label: "Saved", seg: "saved" },
  ],
};

export type NavLayout = "desktop" | "mobile";
const primaryNavSegments: Record<NavLayout, string[]> = {
  desktop: ["my-move", "assess", "guides", "compare", "resources", "search"],
  mobile: ["my-move", "guides", "search"],
};

/** Split visible links from the More menu without dropping any track destination. */
export function navigationForTrack(track: Track, layout: NavLayout): { primary: NavItem[]; overflow: NavItem[] } {
  const primarySegments = primaryNavSegments[layout];
  return {
    primary: trackNav[track].filter((item) => primarySegments.includes(item.seg)),
    overflow: trackNav[track].filter((item) => !primarySegments.includes(item.seg)),
  };
}

/** First path segment after the track to open when switching to `to`; "" means that track's home. */
export function segmentInOtherTrack(pathname: string, to: Track): string {
  const seg = pathname.split("/").filter(Boolean)[1] ?? "";
  if (seg === "plan") return "assess"; // a plan's answers belong to the track it was made in
  if (seg === "rollout") return isPartner(to) ? seg : "";
  return shared.includes(seg) || trackAreas[to].includes(seg) ? seg : "";
}

/** Guide page for a content area inside a track: partners see merchant areas on "Your merchants". */
export function areaSegment(track: Track, area: string): string {
  if (track === "acquirer") return area === "portfolio" ? "portfolio" : "merchants";
  if (track === "integrator") return area === "integration" || area === "onboarding" ? area : "merchants";
  return area === "portfolio" || area === "integration" || area === "onboarding" ? "portal" : area;
}
