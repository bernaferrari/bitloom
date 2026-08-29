import { describe, expect, it } from "vitest";
import { generatePracticeQuiz } from "./quiz1Bank";
import { quizPromptCopy, quizPromptCoverageIds } from "./quizCopy";

describe("practice quiz domain breadth", () => {
  it("open practice balances domains and localizes new combo probes", () => {
    const form = generatePracticeQuiz(11, 6);
    expect(form.length).toBe(6);
    const domains = new Set(form.map((x) => x.domainId));
    expect(domains.size).toBeGreaterThanOrEqual(4);
    // weak-domain filter still works
    const weak = generatePracticeQuiz(3, 4, ["combinational_hdl", "fsm"]);
    expect(weak.length).toBeGreaterThanOrEqual(3);
    expect(weak.length).toBeLessThanOrEqual(4);
    expect(weak.every((x) => x.domainId === "combinational_hdl" || x.domainId === "fsm")).toBe(
      true,
    );
    const cov = new Set(quizPromptCoverageIds());
    for (const id of [
      "prac.mux_alu",
      "prac.fulladd",
      "prac.onehot",
      "prac.cmos_ratio",
      "prac.vih_voh",
      "prac.consensus",
      "prac.shannon",
      "prac.transmission",
      "prac.restoration",
      "prac.moore_output",
      "prac.sop_pos",
      "prac.noise_margin",
      "prac.gray_fsm",
      "prac.pass_tx",
      "prac.setup_hold",
      "prac.clock_gating",
      "prac.nvme",
      "prac.mesh_torus",
    ]) {
      expect(cov.has(id), id).toBe(true);
    }
    // Pool still ships core combo probes (sampling is domain-round-robin).
    const poolIds = new Set(
      Array.from({ length: 120 }, (_, i) => generatePracticeQuiz(i + 1, 16))
        .flat()
        .map((x) => x.bankId)
        .filter(Boolean) as string[],
    );
    expect(
      poolIds.has("prac.mux_alu") ||
        poolIds.has("prac.fulladd") ||
        poolIds.has("prac.mux_bool") ||
        poolIds.has("prac.kmap"),
    ).toBe(true);
    // CMOS + abstraction must stay in the open pool (not only combo)
    const poolDom = new Set(
      Array.from({ length: 20 }, (_, i) => generatePracticeQuiz(i + 1, 10))
        .flat()
        .map((x) => x.domainId),
    );
    expect(poolDom.has("cmos")).toBe(true);
    expect(poolDom.has("digital_abstraction")).toBe(true);
    // systems drills ship in open PRACTICE_POOL (not only pathBorrow)
    const openIds = new Set(
      Array.from({ length: 80 }, (_, i) => generatePracticeQuiz(i + 1, 16))
        .flat()
        .map((x) => x.bankId),
    );
    expect(
      [
        "prac.tso_fence",
        "prac.false_share",
        "prac.flit_head",
        "prac.roofline",
        "prac.simt_div",
        "prac.directory",
        "prac.amdahl",
        "prac.mesi",
        "prac.tomasulo",
      ].some((id) => openIds.has(id)),
    ).toBe(true);
    const sample = generatePracticeQuiz(2, 5);
    for (const it of sample) {
      expect(quizPromptCopy(it, "pt-BR").length).toBeGreaterThan(8);
    }

    // Path weak-domain handoff must not collapse to Gate-1-only practice
    const sys = generatePracticeQuiz(9, 6, ["microarchitecture", "memory_systems"]);
    expect(sys.length).toBeGreaterThanOrEqual(4);
    expect(
      sys.every((x) => x.domainId === "microarchitecture" || x.domainId === "memory_systems"),
    ).toBe(true);
    const interconnect = generatePracticeQuiz(11, 5, ["interconnect", "computer_org"]);
    expect(interconnect.length).toBeGreaterThanOrEqual(3);
    expect(
      interconnect.every((x) => x.domainId === "interconnect" || x.domainId === "computer_org"),
    ).toBe(true);
    for (const it of [...sys, ...interconnect]) {
      expect(quizPromptCopy(it, "pt-BR").length).toBeGreaterThan(8);
    }
  });
});
