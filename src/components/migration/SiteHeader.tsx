import { Link, useLocation } from "@tanstack/react-router";
import { Check, ChevronDown, Menu } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  navigationForTrack,
  segmentInOtherTrack,
  trackLabel,
  trackNav,
  trackShortLabel,
  tracks,
  type NavItem,
  type Track,
} from "@/lib/migration/track";
import { cn } from "@/lib/utils";
import { useTrack } from "./useTrack";

const linkClass = "rounded-md px-2.5 py-1.5 text-sm text-muted-foreground hover:text-foreground";

function PageLink({ track, item }: { track: Track; item: NavItem }) {
  return (
    <Link
      to="/$track/$area"
      params={{ track, area: item.seg }}
      className={linkClass}
      activeProps={{ className: "bg-accent text-accent-foreground" }}
    >
      {item.label}
    </Link>
  );
}

function MenuPageLink({ track, item }: { track: Track; item: NavItem }) {
  return (
    <DropdownMenuItem asChild className="cursor-pointer">
      <Link
        to="/$track/$area"
        params={{ track, area: item.seg }}
        className="text-popover-foreground"
        activeProps={{ className: "bg-accent text-accent-foreground" }}
      >
        {item.label}
      </Link>
    </DropdownMenuItem>
  );
}

function MoreMenu({ track, items, pathname }: { track: Track; items: NavItem[]; pathname: string }) {
  const currentArea = pathname.split("/").filter(Boolean)[1] ?? "";
  const containsCurrentPage = items.some((item) => item.seg === currentArea);
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          variant="ghost"
          className={cn("px-2.5 text-sm font-normal", containsCurrentPage ? "bg-accent text-accent-foreground" : "text-muted-foreground")}
          aria-label="More pages"
        >
          More <ChevronDown aria-hidden="true" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-56">
        <DropdownMenuLabel>More pages</DropdownMenuLabel>
        {items.map((item) => (
          <MenuPageLink key={item.seg} track={track} item={item} />
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

function TrackMenu({ track, pathname }: { track: Track; pathname: string }) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="outline" size="sm" aria-label={`Moving for: ${trackLabel[track]}`}>
          {trackShortLabel[track]} <ChevronDown aria-hidden="true" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-56">
        <DropdownMenuLabel>Moving for</DropdownMenuLabel>
        {tracks.map((option) => {
          const seg = segmentInOtherTrack(pathname, option);
          return (
            <DropdownMenuItem key={option} asChild className="cursor-pointer">
              <Link
                to={seg ? "/$track/$area" : "/$track"}
                params={seg ? { track: option, area: seg } : { track: option }}
                className="flex items-center"
              >
                {trackLabel[option]}
                {option === track && <Check className="ml-auto" aria-hidden="true" />}
              </Link>
            </DropdownMenuItem>
          );
        })}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

function MobileMenu({ track, pathname }: { track: Track; pathname: string }) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="outline" size="sm" aria-label="Open navigation menu">
          <Menu aria-hidden="true" /> Menu
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-64">
        <DropdownMenuLabel>Moving for</DropdownMenuLabel>
        {tracks.map((option) => {
          const seg = segmentInOtherTrack(pathname, option);
          return (
            <DropdownMenuItem key={option} asChild className="cursor-pointer">
              <Link
                to={seg ? "/$track/$area" : "/$track"}
                params={seg ? { track: option, area: seg } : { track: option }}
                className="flex items-center"
              >
                {trackLabel[option]}
                {option === track && <Check className="ml-auto" aria-hidden="true" />}
              </Link>
            </DropdownMenuItem>
          );
        })}
        <DropdownMenuSeparator />
        <DropdownMenuLabel>All pages</DropdownMenuLabel>
        {trackNav[track].map((item) => (
          <MenuPageLink key={item.seg} track={track} item={item} />
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

export function SiteHeader() {
  const track = useTrack();
  const { pathname } = useLocation();
  const desktop = track ? navigationForTrack(track, "desktop") : undefined;
  const mobile = track ? navigationForTrack(track, "mobile") : undefined;

  return (
    <header className="sticky top-0 z-10 border-b border-border bg-background/90 backdrop-blur">
      <div className="mx-auto max-w-6xl px-4 py-3">
        <div className="flex min-h-8 items-center justify-between gap-4">
          <Link to={track ? "/$track" : "/"} params={track ? { track } : {}} className="font-semibold text-foreground">
            Authorize.net <span className="text-primary">→</span> Visa Acceptance
          </Link>
          {track && (
            <>
              <div className="hidden md:block"><TrackMenu track={track} pathname={pathname} /></div>
              <div className="md:hidden"><MobileMenu track={track} pathname={pathname} /></div>
            </>
          )}
        </div>
        {track && desktop && mobile && (
          <>
            <nav aria-label={`${trackLabel[track]} pages`} className="mt-2 hidden items-center gap-1 md:flex">
              {desktop.primary.map((item) => <PageLink key={item.seg} track={track} item={item} />)}
              <div className="ml-auto"><MoreMenu track={track} items={desktop.overflow} pathname={pathname} /></div>
            </nav>
            <nav aria-label={`${trackLabel[track]} quick pages`} className="mt-2 flex items-center gap-1 md:hidden">
              {mobile.primary.map((item) => <PageLink key={item.seg} track={track} item={item} />)}
            </nav>
          </>
        )}
      </div>
    </header>
  );
}
