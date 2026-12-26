import type { ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { ExternalLink } from "lucide-react";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { CARD_PRIORITY, CARD_STANDARD, type Scholarship } from "@/lib/scholarships";
import { cn } from "@/lib/utils";

export function StatusPill({ priority, text }: { priority: boolean; text?: string }) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full px-2.5 py-1 text-[11px] font-medium leading-tight",
        priority ? "bg-primary text-primary-foreground" : "bg-secondary text-secondary-foreground",
      )}
    >
      {text ?? (priority ? CARD_PRIORITY : CARD_STANDARD)}
    </span>
  );
}

export function ScholarshipCard({
  s,
  onView,
  summary,
}: {
  s: Scholarship;
  onView: () => void;
  summary?: string;
}) {
  return (
    <article className="group flex flex-col rounded-lg border border-border/70 bg-card p-6 shadow-soft transition-all duration-300 hover:-translate-y-0.5 hover:shadow-lift">
      <div><StatusPill priority={s.priority} /></div>
      <h3 className="mt-4 text-xl font-semibold text-primary">{s.name}</h3>
      <p className="mt-2 text-sm text-muted-foreground">{summary ?? s.eligibleStudents}</p>
      <div className="mt-6 border-t border-border/70 pt-4">
        <p className="text-[11px] uppercase tracking-wider text-muted-foreground">Benefit</p>
        <p className="mt-1 font-medium text-foreground">{s.benefit}</p>
      </div>
      <Button
        variant="capsule-outline"
        type="button"
        onClick={onView}
        className="mt-6 w-fit"
      >
        View Details
      </Button>
    </article>
  );
}

function Row({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="grid gap-1 border-t border-border/70 py-3.5 sm:grid-cols-[180px_minmax(0,1fr)] sm:gap-4">
      <dt className="text-xs font-medium uppercase tracking-wider text-muted-foreground">{label}</dt>
      <dd className="min-w-0 text-sm text-foreground">{children}</dd>
    </div>
  );
}

export function ScholarshipDetail({ s, onClose }: { s: Scholarship | null; onClose: () => void }) {
  return (
    <Dialog open={s !== null} onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="max-h-[90svh] w-[calc(100%-2rem)] overflow-y-auto rounded-lg sm:max-w-2xl">
        {s && (
          <>
            <DialogHeader className="pr-5 text-left">
              <div>
                <StatusPill priority={s.priority} />
              </div>
              <DialogTitle className="pt-2 text-2xl font-bold text-primary">{s.name}</DialogTitle>
              <DialogDescription>{s.benefit}</DialogDescription>
            </DialogHeader>
            <dl className="mt-2">
              <Row label="Eligibility">
                <ul className="list-disc space-y-1 pl-4">
                  {s.eligibility.map((e) => (
                    <li key={e}>{e}</li>
                  ))}
                </ul>
              </Row>
              <Row label="Course level">{s.courses}</Row>
              <Row label="Family income limit">{s.incomeLimit}</Row>
              <Row label="Academic requirements">{s.academic}</Row>
              <Row label="Benefit">{s.benefit}</Row>
              <Row label="Offering agency">{s.agency}</Row>
              <Row label="Selection">{s.selection}</Row>
              <Row label="Application process">{s.applyThrough}</Row>
              <Row label="Assistance / contact">{s.assistance}</Row>
              <Row label="Conditions">
                <ul className="list-disc space-y-1 pl-4">
                  {s.conditions.map((c) => (
                    <li key={c}>{c}</li>
                  ))}
                </ul>
              </Row>
              <Row label="Official link">
                {s.link ? (
                  <a href={s.link} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 break-all text-primary underline underline-offset-4">
                    {s.link} <ExternalLink className="size-3.5 shrink-0" />
                  </a>
                ) : (
                  "No online link – apply in person as described above."
                )}
              </Row>
            </dl>
            {s.priority && (
              <p className="rounded-lg bg-secondary px-4 py-3 text-xs text-secondary-foreground">
                Meeting basic eligibility does not guarantee selection. Final selection depends on merit / priority.
              </p>
            )}
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}
