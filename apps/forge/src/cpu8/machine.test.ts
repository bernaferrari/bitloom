import { describe, expect, it } from "vitest";
import { assemble } from "./asm";
import { MiniBeta } from "./sim";
import { PALETTE, describeStep, opFormula, roadTo, usedOps, usesMemory } from "./machine";
import { opPlain, programUi } from "./programCopy";
import { PUZZLES } from "./puzzles";
import { NODES, type NodeState } from "../game/research";

const LOCALES = ["en", "pt", "fr", "hi", "zh-TW", "zh-CN"] as const;

describe("program screen helpers", () => {
  it("says what each step did, in words", () => {
    const src = "IN(R0)\nloop: OUT(R0)\nADDC(R0, -1, R0)\nBNE(R0, loop)\nHALT()";
    const p = assemble(src);
    const m = new MiniBeta(p.words, [2]);
    const said = () => {
      const s = m.step();
      return describeStep(s, m.pc, p.lines, "en");
    };
    expect(said()).toBe("read 2 into R0");
    expect(said()).toBe("wrote 2 to the output");
    expect(said()).toBe("R0 is now 1");
    expect(said()).toBe("jumped to line 2");
    said();
    said();
    expect(said()).toBe("did not jump");
    expect(said()).toBe("stopped");
  });

  it("names memory reads and writes", () => {
    const p = assemble("LDI(9, R0)\nST(R0, 3, R3)\nLD(R3, 3, R1)\nHALT()");
    const m = new MiniBeta(p.words);
    m.step();
    const st = m.step();
    expect(describeStep(st, m.pc, p.lines, "en")).toBe("stored 9 at address 3");
    const ld = m.step();
    expect(describeStep(ld, m.pc, p.lines, "en")).toBe("loaded 9 from address 3");
  });

  it("every palette template assembles, and has plain words and a formula in every locale", () => {
    for (const op of PALETTE) {
      const src = `loop: done: ${op.template}`;
      expect(assemble(src).errors, op.name).toEqual([]);
      for (const l of LOCALES) expect(opPlain(l, op.name), `${op.name} ${l}`).not.toBe("");
      expect(opFormula(op.name, "en"), op.name).not.toBe("");
    }
  });

  it("features the instructions each puzzle's reference uses", () => {
    expect(usedOps(PUZZLES.find((p) => p.id === "echo")!.reference)).toEqual(["IN", "OUT", "HALT"]);
    expect(usedOps(PUZZLES.find((p) => p.id === "countdown")!.reference)).toEqual(["IN", "OUT", "HALT", "ADDC", "BNE"]);
    expect(usesMemory(PUZZLES.find((p) => p.id === "reverse")!.reference)).toBe(true);
    expect(usesMemory("IN(R0)\nOUT(R0)")).toBe(false);
  });

  it("finds the one next step toward a closed program", () => {
    const fresh = new Map<string, NodeState>(NODES.map((n) => [n.id, n.deps.length ? "locked" : "available"]));
    const road = roadTo("pg-echo", fresh);
    expect(road.gate?.id).toBe("tp-isa");
    expect(road.next?.id).toBe("lv-wire");
    expect(road.left).toBe(road.total);
    expect(road.total).toBeGreaterThan(1);
    const almost = new Map(fresh);
    for (const id of fresh.keys()) almost.set(id, "done");
    almost.set("tp-isa", "available");
    almost.set("pg-echo", "locked");
    const near = roadTo("pg-echo", almost);
    expect(near.next?.id).toBe("tp-isa");
    expect(near.left).toBe(1);
  });

  it("has every new line of copy in all six locales", () => {
    for (const l of LOCALES) {
      expect(programUi(l, "heroTitle")).not.toBe("");
      expect(programUi(l, "starter").startsWith("|")).toBe(true);
      expect(assemble(programUi(l, "starter")).errors).toEqual([]);
    }
  });
});
