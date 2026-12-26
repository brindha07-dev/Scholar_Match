import { createFileRoute } from "@tanstack/react-router";
import { PageHeader } from "@/components/site/SiteChrome";
import { ScholarshipCard, ScholarshipDetail } from "@/components/site/ScholarshipViews";
import { collegeList } from "@/lib/scholarships";
import { pageMeta } from "@/lib/page-meta";

export const Route = createFileRoute("/college-aid")({
  validateSearch: (raw) => ({ scholarship: typeof raw["scholarship"] === "string" ? raw["scholarship"].slice(0, 80) : "" }),
  head: () => pageMeta("College Aid", "Six scholarship schemes handled or facilitated through E.G.S. Pillay Engineering College, with benefits and application guidance."),
  component: CollegeAid,
});
function CollegeAid() {
  const { scholarship } = Route.useSearch();
  const navigate = Route.useNavigate();
  return (
    <>
      <PageHeader title="College Aid" subtitle="Support for your education, facilitated through your college." />
      <div className="mx-auto max-w-6xl px-5 pb-20">
        <p className="mb-8 max-w-3xl border-l-2 border-primary/30 pl-4 text-sm leading-relaxed text-muted-foreground">The college helps with applications and guidance. Benefits are funded by the offering agency listed in each scheme.</p>
        <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {collegeList.map((s) => <ScholarshipCard key={s.id} s={s} onView={() => { void navigate({ to: ".", resetScroll: false, search: { scholarship: s.id } }); }} />)}
        </div>
      </div>
      <ScholarshipDetail s={collegeList.find((s) => s.id === scholarship) ?? null} onClose={() => { void navigate({ to: ".", resetScroll: false, search: { scholarship: "" } }); }} />
    </>
  );
}
