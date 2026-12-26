import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Search, X } from "lucide-react";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { PageHeader } from "@/components/site/SiteChrome";
import { ScholarshipCard, ScholarshipDetail } from "@/components/site/ScholarshipViews";
import { discoverList } from "@/lib/scholarships";
import { pageMeta } from "@/lib/page-meta";

const searchSchema = z.object({ q: z.string().max(180).default(""), category: z.string().max(40).default("all"), scholarship: z.string().max(80).default("") });
export const Route = createFileRoute("/discover")({
  validateSearch: (raw) => searchSchema.parse({
    q: typeof raw["q"] === "string" ? raw["q"].slice(0, 180) : "",
    category: typeof raw["category"] === "string" ? raw["category"].slice(0, 40) : "all",
    scholarship: typeof raw["scholarship"] === "string" ? raw["scholarship"].slice(0, 80) : "",
  }),
  head: () => pageMeta("Discover Scholarships", "Explore nine scholarship opportunities, their benefits, eligibility and official application channels."),
  component: Discover,
});
const categories = [{ id: "all", label: "All Scholarships" }, { id: "central", label: "Central Government" }, { id: "state", label: "State Government" }];
function Discover() {
  const search = Route.useSearch();
  const navigate = Route.useNavigate();
  const [ready, setReady] = useState(false);
  useEffect(() => setReady(true), []);
  const category = categories.some((c) => c.id === search.category) ? search.category : "all";
  const list = discoverList.filter((s) => s.name.toLowerCase().includes(search.q.trim().toLowerCase()) && (category === "all" || s.agencyGroup === category));
  const selected = discoverList.find((s) => s.id === search.scholarship) ?? null;
  return (
    <div data-ready={ready}>
      <PageHeader title="Discover Scholarships" subtitle="Find the opportunity that fits your journey." />
      <div className="mx-auto max-w-6xl px-5 pb-20">
        <div className="mb-8 flex flex-col gap-5 border-b border-border pb-7 lg:flex-row lg:items-center lg:justify-between">
          <div className="relative w-full lg:max-w-sm">
            <Search aria-hidden="true" className="absolute left-4 top-3.5 size-4 text-muted-foreground" />
            <input aria-label="Search by scholarship name" value={search.q} maxLength={180} placeholder="Search scholarships" className="h-11 w-full rounded-lg border border-input bg-card pl-11 pr-11 text-sm outline-hidden focus:border-primary focus:ring-2 focus:ring-ring/20" onChange={(e) => { void navigate({ to: ".", replace: true, resetScroll: false, search: (prev) => ({ ...prev, q: e.target.value }) }); }} />
            {search.q && <Button variant="ghost" size="icon" className="absolute right-1 top-1" aria-label="Clear search" onClick={() => { void navigate({ to: ".", resetScroll: false, search: (prev) => ({ ...prev, q: "" }) }); }}><X /></Button>}
          </div>
          <div className="flex flex-wrap gap-2" aria-label="Scholarship category">
            {categories.map((c) => <Button key={c.id} variant="filter" size="sm" data-selected={category === c.id} aria-pressed={category === c.id} onClick={() => { void navigate({ to: ".", resetScroll: false, search: (prev) => ({ ...prev, category: c.id }) }); }}>{c.label}</Button>)}
          </div>
        </div>
        <p aria-live="polite" className="mb-5 text-sm text-muted-foreground">{list.length} {list.length === 1 ? "opportunity" : "opportunities"}</p>
        {list.length ? <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">{list.map((s) => <ScholarshipCard key={s.id} s={s} onView={() => { void navigate({ to: ".", resetScroll: false, search: (prev) => ({ ...prev, scholarship: s.id }) }); }} />)}</div> : <div className="py-16 text-center"><h2 className="text-xl font-semibold">No scholarships found</h2><p className="mt-2 text-muted-foreground">Try another scholarship name or category.</p><Button variant="capsule-outline" className="mt-6" onClick={() => { void navigate({ to: ".", search: { q: "", category: "all", scholarship: "" } }); }}>Clear Filters</Button></div>}
      </div>
      <ScholarshipDetail s={selected} onClose={() => { void navigate({ to: ".", resetScroll: false, search: (prev) => ({ ...prev, scholarship: "" }) }); }} />
    </div>
  );
}
