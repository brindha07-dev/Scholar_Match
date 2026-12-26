import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { PageHeader } from "@/components/site/SiteChrome";
import { ScholarshipDetail, StatusPill } from "@/components/site/ScholarshipViews";
import { allMissing, evaluate, followUpQuestions, missingInStep, questionsForStep, STEP_TITLES, type Answers, type Question } from "@/lib/eligibility";
import { byId, STATUS_PRIORITY, STATUS_STANDARD, type Scholarship } from "@/lib/scholarships";
import { pageMeta } from "@/lib/page-meta";

export const Route = createFileRoute("/my-eligibility")({
  head: () => pageMeta("My Eligibility", "Enter your details to discover scholarship opportunities that match your eligibility."),
  component: MyEligibility,
});
const KEY = "egspec-eligibility";

function Field({ q, value, missing, onChange }: { q: Question; value: string; missing: boolean; onChange: (v: string) => void }) {
  return (
    <fieldset id={`q-${q.id}`} className={`rounded-lg border p-5 ${missing ? "border-destructive" : "border-border"}`}>
      <legend className="px-1 text-sm font-medium">{q.label}</legend>
      {q.help && <p className="mb-3 text-xs text-muted-foreground">{q.help}</p>}
      {q.type === "number" ? (
        <input inputMode="numeric" aria-label={q.label} value={value} onChange={(e) => onChange(e.target.value.replace(/[^\d]/g, "").slice(0, 10))} className="mt-2 h-11 w-full max-w-xs rounded-lg border border-input bg-card px-4 text-sm" />
      ) : (
        <div className="mt-2 flex flex-wrap gap-2">
          {q.options?.map((o) => <Button key={o} type="button" variant="choice" size="sm" data-selected={value === o} aria-pressed={value === o} onClick={() => onChange(o)}>{o}</Button>)}
        </div>
      )}
      {missing && <p className="mt-2 text-xs text-destructive">Please answer this question.</p>}
    </fieldset>
  );
}

function MyEligibility() {
  const [a, setA] = useState<Answers>({});
  const [f, setF] = useState<Answers>({});
  const [step, setStep] = useState(0);
  const [missing, setMissing] = useState<string[]>([]);
  const [done, setDone] = useState(false);
  const [detail, setDetail] = useState<Scholarship | null>(null);
  useEffect(() => { try { const s = localStorage.getItem(KEY); if (s) setA(JSON.parse(s) as Answers); } catch { /* ignore */ } }, []);
  useEffect(() => { localStorage.setItem(KEY, JSON.stringify(a)); }, [a]);

  const next = () => {
    const m = missingInStep(step, a);
    setMissing(m);
    if (m.length) { document.getElementById(`q-${m[0]}`)?.scrollIntoView({ behavior: "smooth", block: "center" }); return; }
    if (step < 2) setStep(step + 1);
    else if (!allMissing(a).length) setDone(true);
  };
  const fq = done ? followUpQuestions(a) : [];
  const fMissing = fq.filter((q) => !f[q.id]).map((q) => q.id);
  const reset = () => { setA({}); setF({}); setStep(0); setDone(false); setMissing([]); };

  if (done) {
    const r = fMissing.length ? null : evaluate(a, f);
    const card = (id: string, reasons: string[]) => { const s = byId(id); if (!s) return null; return (
      <article key={id} className="rounded-lg border border-border bg-card p-6 shadow-soft">
        <StatusPill priority={s.priority} text={s.priority ? STATUS_PRIORITY : STATUS_STANDARD} />
        <h3 className="mt-3 text-xl font-semibold text-primary">{s.name}</h3>
        <p className="mt-1 font-medium">{s.benefit}</p>
        <p className="mt-3 text-sm text-muted-foreground"><b>Why you match:</b> {reasons.join(" · ")}</p>
        <p className="mt-2 text-sm text-muted-foreground"><b>Conditions:</b> {s.conditions.join(" ")}</p>
        <Button variant="capsule-outline" size="sm" className="mt-4" onClick={() => setDetail(s)}>View Details</Button>
      </article>); };
    return (
      <>
        <PageHeader title="My Eligibility" subtitle="Your results based on the details provided." />
        <div className="mx-auto max-w-4xl space-y-6 px-5 pb-20">
          {fq.length > 0 && !r && (<>
            <h2 className="text-2xl font-semibold">A few quick checks</h2>
            {fq.map((q) => <Field key={q.id} q={q} value={f[q.id] ?? ""} missing={false} onChange={(v) => setF({ ...f, [q.id]: v })} />)}
          </>)}
          {r && (<>
            {r.matches.length + r.exclusive.length === 0 && <p className="text-lg">No matching scholarship was found based on the details provided.</p>}
            <div className="grid gap-5 md:grid-cols-2">{r.matches.map((m) => card(m.id, m.reasons))}</div>
            {r.exclusive.length > 0 && (<div className="rounded-lg bg-secondary p-5">
              <h2 className="text-xl font-semibold">Alternative choices</h2>
              <p className="mb-4 text-sm">You can choose only one of these two scholarships. Both cannot be received together.</p>
              <div className="grid gap-5 md:grid-cols-2">{r.exclusive.map((m) => card(m.id, m.reasons))}</div>
            </div>)}
            {r.restricted.map((x) => <p key={x.id} className="text-sm text-muted-foreground">{byId(x.id)?.name}: {x.reason}</p>)}
          </>)}
          <div className="flex flex-wrap gap-2">
            <Button variant="capsule-outline" onClick={() => { setDone(false); setStep(0); }}>Edit Details</Button>
            <Button variant="capsule-outline" onClick={() => setF({})}>Check Again</Button>
            <Button variant="ghost" onClick={reset}>Reset Form</Button>
          </div>
        </div>
        <ScholarshipDetail s={detail} onClose={() => setDetail(null)} />
      </>
    );
  }
  return (
    <>
      <PageHeader title="My Eligibility" subtitle="Enter your details to discover scholarship opportunities that match your eligibility." />
      <div className="mx-auto max-w-3xl space-y-4 px-5 pb-20">
        <p className="text-sm text-muted-foreground">Step {step + 1} of 3 · {STEP_TITLES[step]}</p>
        {missing.length > 0 && <p role="alert" className="rounded-lg border border-destructive p-3 text-sm text-destructive">Please complete the highlighted questions to continue.</p>}
        {questionsForStep(step, a).map((q) => <Field key={q.id} q={q} value={a[q.id] ?? ""} missing={missing.includes(q.id)} onChange={(v) => { setA({ ...a, [q.id]: v }); setMissing(missing.filter((m) => m !== q.id)); }} />)}
        <div className="flex gap-2 pt-2">
          {step > 0 && <Button variant="capsule-outline" onClick={() => { setStep(step - 1); setMissing([]); }}>Back</Button>}
          <Button variant="capsule" onClick={next}>{step < 2 ? "Continue" : "Check Eligibility"}</Button>
          <Button variant="ghost" onClick={reset}>Reset Form</Button>
        </div>
      </div>
    </>
  );
}
