import { Link } from "@tanstack/react-router";

const links = [
  { to: "/assess", label: "Assess" },
  { to: "/portal", label: "Portal" },
  { to: "/portfolio", label: "Partners" },
  { to: "/hosted", label: "Hosted" },
  { to: "/api", label: "APIs" },
  { to: "/compare", label: "Compare" },
  { to: "/resources", label: "Resources" },
  { to: "/assistant", label: "Ask" },
  { to: "/saved", label: "Saved" },
] as const;

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-10 border-b border-border bg-background/90 backdrop-blur">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-x-6 gap-y-2 px-4 py-3">
        <Link to="/" className="font-semibold text-foreground">
          Authorize.net <span className="text-primary">→</span> Visa Acceptance
        </Link>
        <nav className="flex flex-wrap gap-1 text-sm">
          {links.map((l) => (
            <Link
              key={l.to}
              to={l.to}
              className="rounded-md px-2.5 py-1.5 text-muted-foreground hover:text-foreground"
              activeProps={{ className: "bg-accent text-accent-foreground" }}
            >
              {l.label}
            </Link>
          ))}
        </nav>
      </div>
    </header>
  );
}
