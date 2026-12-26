import { describe, expect, it } from "vitest";
import { allMissing, basicMatchIds, evaluate, questionsForStep, type Answers } from "../lib/eligibility";
import { collegeList, discoverList, SCHOLARSHIPS } from "../lib/scholarships";

const base: Answers = {
  gender: "Male", tn: "Yes", community: "OC", religion: "Hindu", disabled: "No",
  degree: "Undergraduate", above80: "Yes", govSchool: "No", aidedSchool: "No", govQuota: "No",
  income: "900000", firstGrad: "No", farmer: "No", nalavaariyam: "No", fisheries: "No",
};

describe("scholarship data", () => {
  it("has 9 discover, 6 college, 15 unique", () => {
    expect(discoverList).toHaveLength(9);
    expect(collegeList).toHaveLength(6);
    expect(new Set(SCHOLARSHIPS.map((s) => s.id)).size).toBe(15);
  });
});

describe("eligibility", () => {
  it("baseline OC male high income matches nothing", () => {
    expect(basicMatchIds(base)).toEqual([]);
  });
  it("income of exactly 2.5 lakh fails a below-2.5-lakh scheme", () => {
    const a = { ...base, disabled: "Yes", income: "250000" };
    expect(basicMatchIds(a)).not.toContain("divyangjan");
    expect(basicMatchIds({ ...a, income: "249999" })).toContain("divyangjan");
  });
  it("income of exactly 8 lakh fails Pragati", () => {
    const a = { ...base, gender: "Female", income: "800000" };
    expect(basicMatchIds(a)).not.toContain("pragati");
    expect(basicMatchIds({ ...a, income: "799999" })).toContain("pragati");
  });
  it("Government School alone does not give 7.5%", () => {
    const a = { ...base, govSchool: "Yes", via75: "No" };
    expect(basicMatchIds(a)).not.toContain("gov-75");
    expect(basicMatchIds({ ...a, via75: "Yes" })).toContain("gov-75");
  });
  it("7.5% question only appears after Government School = Yes", () => {
    expect(questionsForStep(1, base).map((q) => q.id)).not.toContain("via75");
    expect(questionsForStep(1, { ...base, govSchool: "Yes" }).map((q) => q.id)).toContain("via75");
  });
  it("cutoff is asked only when AICTE basics match", () => {
    expect(questionsForStep(2, base).map((q) => q.id)).not.toContain("cutoff");
    expect(questionsForStep(2, { ...base, govQuota: "Yes", income: "500000" }).map((q) => q.id)).toContain("cutoff");
  });
  it("SC/ST + 7.5% become exclusive alternatives", () => {
    const a = { ...base, community: "SC", income: "100000", govSchool: "Yes", via75: "Yes" };
    const r = evaluate(a, { otherScholarship: "No", credited: "Neither" });
    expect(r.exclusive.map((m) => m.id).sort()).toEqual(["gov-75", "scst-pm"]);
    expect(r.matches.map((m) => m.id)).not.toContain("gov-75");
  });
  it("credited SC/ST removes 7.5%", () => {
    const a = { ...base, community: "SC", income: "100000", govSchool: "Yes", via75: "Yes" };
    const r = evaluate(a, { otherScholarship: "No", credited: "SC/ST Post-Matric" });
    expect(r.exclusive).toEqual([]);
    expect(r.matches.map((m) => m.id)).toContain("scst-pm");
    expect(r.matches.map((m) => m.id)).not.toContain("gov-75");
  });
  it("missing answers are reported", () => {
    expect(allMissing({ ...base, income: "" })).toContain("income");
  });
});
