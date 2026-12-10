import { Link, useLocation } from "@tanstack/react-router";
import { segmentInOtherTrack, trackLabel, trackNav, tracks } from "@/lib/migration/track";
import { cn } from "@/lib/utils";
import { useTrack } from "./useTrack";

export function SiteHeader() {
  const track = useTrack();
  const { pathname } = useLocation();
  return (
    <header className="sticky top-0 z-10 border-b border-border bg-background/90 backdrop-blur">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-x-6 gap-y-2 px-4 py-3">
        <Link to={track ? "/$track" : "/"} params={track ? { track } : {}} className="font-semibold text-foreground">
          Authorize.net <span className="text-primary">→</span> Visa Acceptance
        </Link>
        {track && (
          <>
            <nav aria-label={`${trackLabel[track]} pages`} className="flex flex-wrap gap-1 text-sm">
              {trackNav[track].map((l) => (
                <Link
                  key={l.seg}
                  to="/$track/$area"
                  params={{ track, area: l.seg }}
                  className="rounded-md px-2.5 py-1.5 text-muted-foreground hover:text-foreground"
                  activeProps={{ className: "bg-accent text-accent-foreground" }}
                >
                  {l.label}
                </Link>
              ))}
            </nav>
            <div role="group" aria-label="Moving for" className="ml-auto flex rounded-md border border-border p-0.5 text-sm">
              {tracks.map((t) => {
                const seg = segmentInOtherTrack(pathname, t);
                const cls = cn("rounded px-2.5 py-1", t === track ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:text-foreground");
                const label = t === "merchant" ? "Merchant" : "Partner";
                if (t === track) return <span key={t} aria-current="true" className={cls}>{label}</span>;
                return seg
                  ? <Link key={t} to="/$track/$area" params={{ track: t, area: seg }} className={cls}>{label}</Link>
                  : <Link key={t} to="/$track" params={{ track: t }} className={cls}>{label}</Link>;
              })}
            </div>
          </>
        )}
      </div>
    </header>
  );
}
