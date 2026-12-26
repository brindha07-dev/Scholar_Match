import { createFileRoute } from "@tanstack/react-router";
import campus from "../assets/campus-hero.jpg";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Scholarship Finder – E.G.S. Pillay Engineering College" },
      { name: "description", content: "Your dream deserves every opportunity. Find scholarships at E.G.S. Pillay Engineering College." },
      { property: "og:title", content: "Scholarship Finder – E.G.S. Pillay Engineering College" },
      { property: "og:description", content: "Dedicated to student welfare at E.G.S. Pillay Engineering College." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

function Index() {
  return (
    <section className="relative isolate flex min-h-[calc(100svh-9rem)] sm:min-h-[calc(100svh-8rem)] items-end overflow-hidden">
      <img
        src={campus}
        alt="Students walking across a green college campus in daylight"
        fetchPriority="high"
        width={1672}
        height={941}
        className="absolute inset-0 -z-20 h-full w-full object-cover"
      />
      <div className="absolute inset-0 -z-10 bg-hero-overlay" />
      <div className="mx-auto w-full max-w-6xl px-5 pb-12 pt-60 sm:pb-16">
        <h1 className="max-w-4xl text-5xl font-extrabold leading-[1.02] text-primary-foreground sm:text-7xl lg:text-8xl">
          Your Dream Deserves Every Opportunity.
        </h1>
        <p className="mt-6 max-w-xl text-lg font-light text-primary-foreground/90 sm:text-xl">
          Dedicated to Student Welfare at E.G.S. Pillay Engineering College.
        </p>
      </div>
    </section>
  );
}
