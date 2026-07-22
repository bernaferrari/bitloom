import { describe, expect, it } from "vitest";
import { GATE1_SKILLS, SIGNAL_FOUNDRY } from "./foundryCurriculum";
import { skillCopy } from "./skillCopy";
import { generatePracticeQuiz } from "./quiz1Bank";
import { quizPromptCopy, quizPromptCoverageIds } from "./quizCopy";

describe("skill graph + practice depth", () => {
  it("every Gate-1 skill is taught by at least one capsule", () => {
    const taught = new Set<string>();
    for (const c of SIGNAL_FOUNDRY) {
      for (const s of c.skillIds ?? []) taught.add(s);
    }
    const missing = GATE1_SKILLS.map((s) => s.id).filter((id) => !taught.has(id));
    expect(missing, missing.join(",")).toEqual([]);
  });

  it("CMOS NAND skill is on Four transistors + localizes", () => {
    const m = SIGNAL_FOUNDRY.find((c) => c.id === "sf.cmos-nand")!;
    expect(m.skillIds).toContain("g1.cmos.nand");
    const pt = skillCopy("g1.cmos.nand", "pt-BR", {
      title: "CMOS NAND2",
      blurb: "Series nMOS, parallel pMOS, transistor budget.",
    });
    expect(pt.title.length).toBeGreaterThan(3);
    expect(pt.blurb.toLowerCase()).toMatch(/nmos|série|paralelo|transistor/i);
  });

  it("practice bank covers new MIT probes with pt-BR", () => {
    const cov = new Set(quizPromptCoverageIds());
    for (const id of [
      "prac.nand_cmos",
      "prac.mux_expr",
      "prac.hold",
      "prac.mealy_moore",
      "prac.vol",
      "prac.majority",
      "prac.period",
    ]) {
      expect(cov.has(id), id).toBe(true);
    }
    const prac = generatePracticeQuiz(42, 16);
    expect(prac.length).toBeGreaterThanOrEqual(8);
    // pool should be large enough to vary domains
    const domains = new Set(prac.map((p) => p.domainId));
    expect(domains.size).toBeGreaterThanOrEqual(3);
    for (const item of prac) {
      expect(item.bankId).toBeTruthy();
      expect(quizPromptCopy(item, "pt-BR").length).toBeGreaterThan(10);
    }
  });
});
