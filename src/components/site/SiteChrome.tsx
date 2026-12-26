import { Link, useLocation } from "@tanstack/react-router";

import { Button } from "@/components/ui/button";

const NAV = [
  { to: "/", label: "Home", search: {} },
  { to: "/discover", label: "Discover", search: { q: "", category: "all", scholarship: "" } },
  { to: "/college-aid", label: "College Aid", search: { scholarship: "" } },
  { to: "/my-eligibility", label: "My Eligibility", search: {} },
] as const;

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-40 border-b border-border/70 bg-background/80 backdrop-blur-xl">
      <div className="mx-auto flex max-w-6xl flex-col gap-2 px-5 py-3 sm:flex-row sm:items-center sm:justify-between sm:py-0 sm:h-16">
        <Link to="/" className="min-w-0">
          <span className="block font-[family-name:var(--font-display)] text-[15px] font-semibold text-primary">
            Scholarship Finder
          </span>
          <span className="block truncate text-[11px] text-muted-foreground">E.G.S. Pillay Engineering College</span>
        </Link>
        <nav aria-label="Main" className="-mx-1 flex gap-1 overflow-x-auto">
          {NAV.map((n) => (
            <Button key={n.to} variant="navigation" size="sm" asChild>
            <Link
              to={n.to}
              search={n.search}
              activeOptions={{ exact: true }}
              className="whitespace-nowrap px-3 sm:px-3.5"
            >
              {n.label}
            </Link>
            </Button>
          ))}
        </nav>
      </div>
    </header>
  );
}

export function SiteFooter() {
  const home = useLocation({ select: (location) => location.pathname === "/" });
  return (
    <footer className="border-t border-border/70">
      <div className="mx-auto max-w-6xl px-5 py-8 text-xs leading-relaxed text-muted-foreground">
        {home ? "Student welfare · Nagapattinam, Tamil Nadu" : "Scholarship information is a guide. Final eligibility and selection rest with the offering agency. For any doubt, please confirm with the college scholarship office."}
      </div>
    </footer>
  );
}

export function PageHeader({ title, subtitle }: { title: string; subtitle: string }) {
  return (
    <div className="mx-auto max-w-6xl px-5 pb-10 pt-16 sm:pt-24">
      <h1 className="text-4xl font-bold text-primary sm:text-6xl">{title}</h1>
      <p className="mt-4 max-w-2xl text-lg text-muted-foreground">{subtitle}</p>
    </div>
  );
}
