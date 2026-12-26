// Eligibility engine: question visibility, validation, follow-ups and per-scheme checks.
export type Answers = Record<string, string>;

export interface Question {
  id: string;
  label: string;
  type: "choice" | "number";
  options?: string[];
  help?: string;
}

const YN = ["Yes", "No"];
const MINORITY = ["Muslim", "Christian", "Sikh", "Jain"];
const SCST = ["SC", "ST", "SCA", "SCC"];
const BCMBC = ["BC", "MBC", "DNC"];
export const INCOME_2_5L = 250000;
export const INCOME_8L = 800000;

export const STEP_TITLES = ["Student Details", "Academic Details", "Family & Special Eligibility"];

export function parseIncome(v: string | undefined): number | null {
  if (v === undefined || v.trim() === "") return null;
  const n = Number(v.replace(/[,\s]/g, ""));
  return Number.isFinite(n) && n >= 0 ? n : null;
}

export function questionsForStep(step: number, a: Answers): Question[] {
  const yes = (k: string) => a[k] === "Yes";
  const deg = a["degree"];
  const ugpg = deg === "Undergraduate" || deg === "Postgraduate";
  const ug = deg === "Undergraduate";
  const tn = yes("tn");
  if (step === 0)
    return [
      { id: "gender", label: "Gender", type: "choice", options: ["Male", "Female"] },
      { id: "tn", label: "Tamil Nadu Nativity", type: "choice", options: YN },
      { id: "community", label: "Community", type: "choice", options: ["OC", "BC", "MBC", "DNC", "SC", "ST", "SCA", "SCC"] },
      { id: "religion", label: "Religion", type: "choice", options: ["Hindu", "Muslim", "Christian", "Sikh", "Jain", "Other"] },
      { id: "disabled", label: "Specially Abled", type: "choice", options: YN },
    ];
  if (step === 1) {
    const q: Question[] = [
      { id: "degree", label: "Current Degree Level", type: "choice", options: ["Undergraduate", "Postgraduate", "Diploma", "ITI"] },
      { id: "above80", label: "Did you score at least 80% in 12th standard?", type: "choice", options: YN },
    ];
    if (a["above80"] === "No")
      q.push({ id: "above50", label: "Did you score at least 50% in 12th standard?", type: "choice", options: YN });
    q.push({
      id: "govSchool",
      label: "Did you study in a Tamil Nadu Government School continuously from 6th to 12th standard?",
      type: "choice",
      options: YN,
    });
    if (a["govSchool"] === "No" && a["gender"] === "Male" && tn)
      q.push({
        id: "aidedSchool",
        label: "Did you study in a Government-aided School from 6th to 12th standard in Tamil medium?",
        type: "choice",
        options: YN,
      });
    if (a["govSchool"] === "Yes")
      q.push({
        id: "via75",
        label: "Did you actually get your college admission through the 7.5% Government School reservation?",
        type: "choice",
        options: YN,
        help: "Studying in a Government School is different from being admitted through the 7.5% reservation.",
      });
    const communityRelevant = tn && BCMBC.includes(a["community"] ?? "");
    if (ug || (deg === "Postgraduate" && communityRelevant))
      q.push({ id: "govQuota", label: "Did you join college through Government Quota Counselling?", type: "choice", options: YN });
    return q;
  }
  if (step === 2) {
    const income = parseIncome(a["income"]);
    const q: Question[] = [
      { id: "income", label: "Annual Family Income (₹)", type: "number", help: "Enter the exact amount in rupees, e.g. 240000" },
    ];
    if (ug && yes("govQuota") && income !== null && income < INCOME_8L)
      q.push({
        id: "cutoff",
        label: "Is your Engineering Cutoff among the high / top scorers in your counselling category?",
        type: "choice",
        options: YN,
        help: "Needed only for the AICTE Fee Waiver.",
      });
    if (tn && ug) q.push({ id: "firstGrad", label: "First Generation Graduate?", type: "choice", options: YN });
    if (tn && ugpg) q.push({ id: "farmer", label: "Child of a Farmer?", type: "choice", options: YN });
    if (tn && ugpg && yes("farmer"))
      q.push({ id: "uzhavar", label: "Uzhavar Padhukaapu Attai available?", type: "choice", options: YN });
    if (tn && ugpg) q.push({ id: "nalavaariyam", label: "Nalavaariyam ID Card available?", type: "choice", options: YN });
    if (tn && ug) q.push({ id: "fisheries", label: "Child from a Fisheries Family?", type: "choice", options: YN });
    if (tn && ug && yes("fisheries"))
      q.push({ id: "fishermenCard", label: "Fishermen Nalavaariya Card available?", type: "choice", options: YN });
    return q;
  }
  return [];
}

/** Keeps only answers to questions currently visible, so stale hidden answers never count. */
export function effectiveAnswers(a: Answers): Answers {
  const out: Answers = {};
  for (let s = 0; s < 3; s++) {
    for (const q of questionsForStep(s, { ...a })) {
      const v = a[q.id];
      if (v !== undefined) out[q.id] = v;
    }
  }
  return out;
}

export function missingInStep(step: number, a: Answers): string[] {
  return questionsForStep(step, a)
    .filter((q) => (q.type === "number" ? parseIncome(a[q.id]) === null : !a[q.id]))
    .map((q) => q.id);
}

export function allMissing(a: Answers): string[] {
  return [0, 1, 2].flatMap((s) => missingInStep(s, a));
}

type Check = { id: string; reasons: string[] } | null;

function basicMatches(raw: Answers): Check[] {
  const a = effectiveAnswers(raw);
  const yes = (k: string) => a[k] === "Yes";
  const income = parseIncome(a["income"]) ?? Number.POSITIVE_INFINITY;
  const deg = a["degree"] ?? "";
  const tn = yes("tn");
  const lt = (n: number) => income < n;
  const min = MINORITY.includes(a["religion"] ?? "");
  const above80 = yes("above80");
  const above50 = above80 || yes("above50");
  const inc = (n: number) => `Family income below ₹${n === INCOME_2_5L ? "2.5" : "8"} lakh`;
  const m = (id: string, ok: boolean, reasons: string[]): Check => (ok ? { id, reasons } : null);

  return [
    m("divyangjan", yes("disabled") && lt(INCOME_2_5L) && deg === "Undergraduate", ["Specially abled", inc(INCOME_2_5L), "Undergraduate"]),
    m("minority-mcm", min && lt(INCOME_2_5L) && above80 && ["Undergraduate", "Postgraduate"].includes(deg), [`${a["religion"]} student`, inc(INCOME_2_5L), "At least 80% in 12th", deg]),
    m("minority-pm", min && lt(INCOME_2_5L) && above50 && ["Undergraduate", "Postgraduate"].includes(deg), [`${a["religion"]} student`, inc(INCOME_2_5L), "At least 50% in 12th", deg]),
    m("saksham", yes("disabled") && lt(INCOME_8L) && deg === "Undergraduate", ["Specially abled", inc(INCOME_8L), "Undergraduate"]),
    m("farmers", tn && yes("farmer") && yes("uzhavar") && lt(INCOME_2_5L) && ["Undergraduate", "Postgraduate"].includes(deg), ["Tamil Nadu nativity", "Child of a farmer with Uzhavar Padhukaapu Attai", inc(INCOME_2_5L), deg]),
    m("pudhumai-penn", tn && a["gender"] === "Female" && yes("govSchool") && ["Undergraduate", "Postgraduate", "Diploma"].includes(deg), ["Tamil Nadu nativity", "Girl student", "Government School from 6th to 12th", deg]),
    m("unorganised", tn && yes("nalavaariyam") && ["Undergraduate", "Postgraduate"].includes(deg), ["Tamil Nadu nativity", "Nalavaariyam ID Card available", deg]),
    m("fisheries", tn && yes("fisheries") && yes("fishermenCard") && deg === "Undergraduate", ["Tamil Nadu nativity", "Fisheries family with Fishermen Nalavaariya Card", "Undergraduate"]),
    m("tamil-pudhalvan", tn && a["gender"] === "Male" && (yes("govSchool") || yes("aidedSchool")) && ["Undergraduate", "Postgraduate", "Diploma", "ITI"].includes(deg), ["Male student", "Tamil Nadu nativity", yes("govSchool") ? "Government School from 6th to 12th" : "Government-aided School (Tamil medium) from 6th to 12th", deg]),
    m("aicte", deg === "Undergraduate" && yes("govQuota") && lt(INCOME_8L) && yes("cutoff"), ["Government quota counselling", inc(INCOME_8L), "High Engineering Cutoff", "Undergraduate"]),
    m("scst-pm", tn && SCST.includes(a["community"] ?? "") && lt(INCOME_2_5L) && ["Undergraduate", "Postgraduate", "Diploma"].includes(deg), ["Tamil Nadu nativity", `${a["community"]} community`, inc(INCOME_2_5L), deg]),
    m("pragati", a["gender"] === "Female" && lt(INCOME_8L) && deg === "Undergraduate", ["Girl student", inc(INCOME_8L), "Undergraduate"]),
    m("community", tn && BCMBC.includes(a["community"] ?? "") && lt(INCOME_2_5L) && yes("govQuota") && ["Undergraduate", "Postgraduate"].includes(deg), ["Tamil Nadu nativity", `${a["community"]} community`, inc(INCOME_2_5L), "Government quota counselling", deg]),
    m("first-graduate", tn && yes("firstGrad") && yes("govQuota") && deg === "Undergraduate", ["Tamil Nadu nativity", "First generation graduate", "Government quota counselling", "Undergraduate"]),
    m("gov-75", tn && yes("govSchool") && yes("via75") && deg === "Undergraduate", ["Tamil Nadu nativity", "Government School from 6th to 12th", "Admitted through the 7.5% reservation", "Undergraduate"]),
  ];
}

export function basicMatchIds(a: Answers): string[] {
  return basicMatches(a).filter((c): c is NonNullable<Check> => c !== null).map((c) => c.id);
}

/** Questions asked only after the main form, when a matched scheme has a condition to confirm. */
export function followUpQuestions(a: Answers): Question[] {
  const ids = basicMatchIds(a);
  const q: Question[] = [];
  const scst = ids.includes("scst-pm");
  const g75 = ids.includes("gov-75");
  if (scst || g75)
    q.push({
      id: "otherScholarship",
      label: `Apart from ${scst && g75 ? "SC/ST Post-Matric or 7.5%" : scst ? "SC/ST Post-Matric" : "the 7.5% scheme"}, have you applied for or are you receiving any other scholarship?`,
      type: "choice",
      options: YN,
      help: "This scheme requires that no other scholarship is applied for.",
    });
  if (scst && g75)
    q.push({
      id: "credited",
      label: "Has either of these already been awarded or credited to you?",
      type: "choice",
      options: ["Neither", "SC/ST Post-Matric", "7.5% Scheme"],
    });
  if (ids.includes("tamil-pudhalvan")) {
    q.push({ id: "attendance", label: "Do you maintain regular attendance in college?", type: "choice", options: YN, help: "Required for Tamil Pudhalvan." });
    q.push({ id: "aadhaar", label: "Do you have an Aadhaar-seeded bank account?", type: "choice", options: YN, help: "Required for Tamil Pudhalvan (Direct Benefit Transfer)." });
  }
  return q;
}

export interface Match {
  id: string;
  reasons: string[];
}
export interface Results {
  matches: Match[];
  exclusive: Match[];
  restricted: { id: string; reason: string }[];
}

export function evaluate(a: Answers, f: Answers): Results {
  const all = basicMatches(a).filter((c): c is NonNullable<Check> => c !== null);
  const restricted: Results["restricted"] = [];
  let list = all;
  const drop = (id: string, reason: string) => {
    if (list.some((m) => m.id === id)) {
      list = list.filter((m) => m.id !== id);
      restricted.push({ id, reason });
    }
  };
  if (f["otherScholarship"] === "Yes") {
    const r = "This scheme requires that no other scholarship is applied for or received.";
    drop("scst-pm", r);
    drop("gov-75", r);
  }
  if (f["credited"] === "SC/ST Post-Matric") drop("gov-75", "SC/ST Post-Matric has already been credited, so the 7.5% scheme cannot be received as well.");
  if (f["credited"] === "7.5% Scheme") drop("scst-pm", "The 7.5% scheme has already been credited, so SC/ST Post-Matric cannot be received as well.");
  if (f["attendance"] === "No") drop("tamil-pudhalvan", "Tamil Pudhalvan requires regular attendance.");
  else if (f["aadhaar"] === "No") drop("tamil-pudhalvan", "Tamil Pudhalvan requires an Aadhaar-seeded bank account.");

  const both = list.some((m) => m.id === "scst-pm") && list.some((m) => m.id === "gov-75");
  const exclusive = both ? list.filter((m) => m.id === "scst-pm" || m.id === "gov-75") : [];
  const matches = both ? list.filter((m) => m.id !== "scst-pm" && m.id !== "gov-75") : list;
  return { matches, exclusive, restricted };
}
