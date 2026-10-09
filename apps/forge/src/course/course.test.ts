import { describe, expect, it } from "vitest";
import { TOPICS } from "./syllabus";
import { synthesize } from "./synth";
import { minimize } from "../logic/boolean";
import { Engine } from "../sim/engine";

describe("course content", () => {
  it("covers all 22 lecture topics of the syllabus", () => {
    expect(TOPICS.length).toBe(22);
  });
  it("every ready section is fully written in English and Portuguese", () => {
    for (const t of TOPICS.filter((x) => x.status === "ready"))
      for (const s of t.sections) {
        for (const f of [s.title, s.simple, s.deeper]) {
          expect(f.en.length, `${t.id}/${s.id}`).toBeGreaterThan(3);
          expect(f.pt?.length ?? 0, `${t.id}/${s.id} pt`).toBeGreaterThan(3);
        }
        expect(s.widget || s.lab, `${t.id}/${s.id} must be hands-on`).toBeTruthy();
      }
  });
});

describe("truth-table synthesis builds working circuits", () => {
  for (const [name, fn] of [
    ["majority", (r: number) => (((r >> 2) & 1) + ((r >> 1) & 1) + (r & 1) >= 2 ? 1 : 0)],
    ["parity", (r: number) => ((r >> 2) ^ (r >> 1) ^ r) & 1],
    ["constant 1", () => 1],
    ["constant 0", () => 0],
  ] as const) {
    it(name, () => {
      const ones = [...Array(8).keys()].filter((r) => fn(r));
      const p = synthesize(name, ["A", "B", "C"], [{ label: "Y", imps: minimize(3, ones) }]);
      const e = new Engine();
      e.compile(p, p.main);
      const c = p.circuits[p.main]!;
      const sw = ["A", "B", "C"].map((l) => c.parts.find((x) => x.label === l)!);
      const led = c.parts.find((x) => x.kind === "led")!;
      for (let r = 0; r < 8; r++) {
        sw.forEach((s, i) => e.setInput(s.id, (r >> (2 - i)) & 1));
        const v = e.value(e.netAt(led.id, "i", "in"), 1);
        expect(v.u ? "X" : v.v, `row ${r}`).toBe(fn(r));
      }
    });
  }
});
