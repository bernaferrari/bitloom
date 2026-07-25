import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { pathHeldOutQuiz, scorePathHeldOut, timedPathExam } from "./quiz1Bank";
import { timedGate2PathExam } from "./quiz2Bank";

const here = dirname(fileURLToPath(import.meta.url));
const panel = readFileSync(join(here, "../editor/AssessmentPanel.tsx"), "utf8");

describe("path transfer quiz scoring", () => {
  it("panel samples timedGate2PathExam and scores the presented form", () => {
    expect(panel).toMatch(/timedGate2PathExam/);
    expect(panel).toMatch(/sessionSeed/);
    expect(panel).toMatch(/data-exam-new-form|newFormSession/);
    expect(panel).toMatch(/scorePathHeldOut\(ans, items\(\)\)|scorePathHeldOut\(ans, items\)/);
    expect(panel).toMatch(/mode\(\) === "path"/);
  });

  it("path battery grades phrase answers on full bank and timed sample", () => {
    const items = pathHeldOutQuiz();
    expect(items.length).toBeGreaterThanOrEqual(29);
    const answers: Record<string, string> = {};
    for (const q of items) answers[q.id] = q.keyPhrases.join(" ");
    const r = scorePathHeldOut(answers);
    expect(r.overall).toBeGreaterThan(0.4);
    expect(typeof r.pass).toBe("boolean");
    expect(Object.keys(r.domainScores).length).toBeGreaterThanOrEqual(5);
    expect(r.domainScores.microarchitecture).toBeGreaterThan(0.5);
    expect(r.domainScores.memory_systems).toBeGreaterThan(0.5);
    expect(r.domainScores.interconnect).toBeGreaterThan(0.5);
    const empty = scorePathHeldOut({});
    expect(empty.pass).toBe(false);
    expect(empty.domainFail.some((d) =>
      ["microarchitecture", "memory_systems", "interconnect", "computer_org"].includes(d),
    )).toBe(true);

    // timed sample: shorter, multi-domain, scores only presented items
    const form = timedGate2PathExam(20, 7);
    expect(form.length).toBe(20);
    const doms = new Set(form.map((x) => x.domainId));
    expect(doms.size).toBeGreaterThanOrEqual(5);
    const formAns: Record<string, string> = {};
    for (const q of form) formAns[q.id] = q.keyPhrases.join(" ");
    const fr = scorePathHeldOut(formAns, form);
    expect(fr.pass).toBe(true);
    expect(Object.keys(fr.domainScores).length).toBe(doms.size);
    // answering only the form must not be failed for unshown bank items
    const fr2 = scorePathHeldOut(formAns, form);
    expect(fr2.itemResults.length).toBe(20);

    // legacy held-out-only sampler still works for offline contracts
    expect(timedPathExam(20, 7).length).toBe(20);
  });

  it("timed Gate-2 path round-robin covers systems domains across seeds", () => {
    const union = new Set<string>();
    const domUnion = new Set<string>();
    let gate2 = 0;
    for (let s = 1; s <= 10; s++) {
      for (const x of timedGate2PathExam(20, s)) {
        union.add(x.id);
        domUnion.add(x.domainId);
        if (x.id.startsWith("hold.path.gate2.")) gate2++;
      }
    }
    for (const d of ["microarchitecture", "memory_systems", "interconnect", "computer_org", "sequential_timing"]) {
      expect(domUnion.has(d), d).toBe(true);
    }
    expect(union.size).toBeGreaterThanOrEqual(26);
    expect(gate2).toBeGreaterThan(0);
  });
});
