import { describe, expect, it } from "vitest";
import { EXAMPLES } from "./examples";
import { Engine } from "../sim/engine";

const LOCALES = ["en", "pt", "fr", "hi", "zh-TW", "zh-CN"] as const;

describe("examples", () => {
  it("remembers the last press with both one-bit inputs released", () => {
    const project = EXAMPLES.find((ex) => ex.id === "one-bit")!.build("en", false);
    const circuit = project.circuits[project.main]!;
    const engine = new Engine();
    engine.compile(project, project.main);
    const output = circuit.parts.find((p) => p.kind === "led")!;
    const q = engine.netAt(output.id, "i", "in");
    expect(engine.value(q, 1).u).toBe(1);
    for (const [name, value] of [["Set", 1], ["Clear", 0], ["Set", 1]] as const) {
      const button = circuit.parts.find((p) => p.kind === "button" && p.label === name)!;
      engine.setInput(button.id, 1);
      expect(engine.value(q, 1)).toEqual({ v: value, u: 0 });
      engine.setInput(button.id, 0);
      expect(engine.value(q, 1)).toEqual({ v: value, u: 0 });
    }
  });

  it("each opens at its own clock speed, so none inherits the last one's", () => {
    for (const ex of EXAMPLES) expect(ex.speed, ex.id).toBeGreaterThan(0);
    // a clocked example that you watch should tick slowly enough to follow
    for (const id of ["counter", "scanner", "traffic"]) expect(EXAMPLES.find((e) => e.id === id)!.speed).toBeLessThanOrEqual(5);
  });

  it("each carries one 'try this' note, written in the learner's language", () => {
    for (const ex of EXAMPLES) {
      for (const l of LOCALES) {
        const p = ex.build(l);
        const notes = p.circuits[p.main]!.notes;
        expect(notes.length, `${ex.id} ${l}`).toBeGreaterThan(0);
        expect(notes.some((n) => n.text.length > 10), `${ex.id} ${l}`).toBe(true);
      }
      const en = ex.build("en").circuits;
      expect(Object.values(en).flatMap((c) => c.notes).some((n) => n.text.startsWith("Try this:")), ex.id).toBe(true);
      const pt = ex.build("pt").circuits;
      expect(Object.values(pt).flatMap((c) => c.notes).some((n) => n.text.startsWith("Experimente:")), ex.id).toBe(true);
    }
  });

  it("each names itself in all six locales and compiles without a dangling wire", () => {
    for (const ex of EXAMPLES) {
      for (const l of LOCALES) {
        expect(ex.name[l] ?? "", `${ex.id} name ${l}`).not.toBe("");
        expect(ex.blurb[l] ?? "", `${ex.id} blurb ${l}`).not.toBe("");
      }
      const p = ex.build();
      for (const c of Object.values(p.circuits)) {
        const ids = new Set(c.parts.map((x) => x.id));
        for (const w of c.wires) expect(ids.has(w.from.part) && ids.has(w.to.part), `${ex.id} wire ${w.id}`).toBe(true);
      }
      const engine = new Engine();
      expect(() => engine.compile(p, p.main)).not.toThrow();
    }
  });
});
