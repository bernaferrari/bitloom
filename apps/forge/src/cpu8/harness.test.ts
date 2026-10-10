import { describe, expect, it } from "vitest";
import { levelById } from "../game/levels";
import { buildLevelProject, runLevel } from "../game/runner";
import { REFERENCES, placeReference } from "../game/solutions";
import { PROGRAM_TOPIC } from "../ui/Journey";
import { FINALE } from "../game/cpuLevels";
import type { Project } from "../model/types";
import { assemble } from "./asm";
import { PUZZLES } from "./puzzles";
import { failureText, friendly, runCpu, runSpec, words } from "./harness";

/** A level's project with its reference circuit placed in it. */
function withReference(id: string): Project {
  const level = levelById(id)!;
  const p = buildLevelProject(level);
  const main = p.circuits[p.main]!;
  const ref = placeReference(level, main, p, "full", "r_");
  main.parts.push(...ref.parts);
  main.wires.push(...ref.wires);
  return p;
}

const main = (p: Project) => p.circuits[p.main]!;
/** The PC register: the only register whose clear pin is wired (to RST). */
const pcReg = (p: Project) => main(p).parts.find((x) => x.kind === "reg" && main(p).wires.some((w) => w.to.part === x.id && w.to.pin === "clr"))!;

describe("CPU harness", () => {
  it("disassembles the way people write programs", () => {
    const w = assemble(`LDI(7, R0)\nOUT(R0)\nIN(R1)\nADDC(R0, -1, R0)\nMOVE(R1, R2)\nloop: BNE(R0, loop)\nHALT()\nBR(loop)`).words;
    expect(w.map((x, pc) => friendly(x, pc))).toEqual(["LDI(7, R0)", "OUT(R0)", "IN(R1)", "ADDC(R0, -1, R0)", "MOVE(R1, R2)", "BNE(R0, 5)", "HALT()", "BR(5)"]);
  });

  it("runs every programming puzzle on the reference Mini-Beta circuit, matching the simulator", () => {
    const p = withReference("minibeta");
    for (const pz of PUZZLES)
      for (const t of pz.tests) {
        const r = runCpu(p, words(pz.reference), t.inputs, pz.title);
        expect(r.pass, `${pz.id} ${t.inputs}: ${failureText(r)}`).toBe(true);
        expect(r.got).toEqual(t.expect);
        // the trace is the program running: PC, instruction and outputs, cycle by cycle
        expect(r.cycles[0]!.pc).toBe(0);
        expect(r.cycles.every((c) => c.ok && c.pc === c.want.pc)).toBe(true);
      }
  });

  it("passes the torture test, which uses every instruction", () => {
    const runs = runSpec(withReference("minibeta"), { programs: FINALE });
    expect(runs.filter((r) => !r.pass).map(failureText)).toEqual([]);
    expect(runs.find((r) => r.name === "Torture test")!.got).toEqual([2, 254, 8, 14, 6, 0, 1, 1, 0, 24, 3, 4, 22, 34]);
  });

  it("can compare only the output stream (for programs the player wrote)", () => {
    const p = withReference("minibeta");
    const r = runCpu(p, words(`IN(R0)\nIN(R1)\nADD(R0, R1, R2)\nOUT(R2)\nHALT()`), [40, 2], "mine", { comparePc: false });
    expect(r.pass).toBe(true);
    expect(r.got).toEqual([42]);
  });

  it("every chapter level's reference passes its checker at par", () => {
    for (const id of ["decode", "alu8", "regfile8", "pc8", "breath", "loops", "memio", "minibeta"]) {
      const level = levelById(id)!;
      const r = runLevel(level, withReference(id));
      expect(r.pass, `${id}: ${r.cpu?.map(failureText).filter(Boolean)[0]}`).toBe(true);
      expect(r.gates, id).toBe(level.par);
      for (const part of REFERENCES[id]!.parts) expect(level.allowed, `${id} uses ${part.kind}`).toContain(part.kind);
      if (level.cpu) expect(r.cpu!.length).toBe(level.cpu.programs.reduce((n, x) => n + x.tests.length, 0));
    }
  });
});

describe("programming in the progression", () => {
  it("every puzzle counts toward a course topic on the Journey screen", () => {
    for (const p of PUZZLES) expect(["asm", "stacks", "beta"], p.id).toContain(PROGRAM_TOPIC[p.id]);
  });
});

describe("a broken CPU gets a helpful reason, at the first cycle that went wrong", () => {
  it("ADDC that adds one too many: names the OUT cycle and the instruction that set the register", () => {
    const p = withReference("breath");
    const c = main(p);
    // the ALU's adder is the one fed by the register file (a chooser), not by the PC
    const alu = c.parts.find((x) => x.kind === "add" && c.wires.some((w) => w.to.part === x.id && w.to.pin === "a" && c.parts.find((q) => q.id === w.from.part)?.kind === "mux"))!;
    c.parts.push({ id: "one", kind: "const", x: 0, y: 0, rot: 0, props: { bits: 1, value: 1 } });
    c.wires.push({ id: "bug", from: { part: "one", pin: "o" }, to: { part: alu.id, pin: "ci" } });
    const r = runCpu(p, words(`LDI(7, R0)\nOUT(R0)`), []);
    expect(r.pass).toBe(false);
    expect(r.failure!.message).toBe("On cycle 2 (OUT(R0) at address 1), OUT should be 7 but your CPU shows 8.");
    expect(r.failure!.cause).toBe("R0 got its value on cycle 1 from LDI(7, R0): it should hold 7 by now. Check that instruction first.");
    expect(r.cycles[r.failure!.at]!.ok).toBe(false);
    // the level checker reports the same thing
    const lv = runLevel(levelById("breath")!, p);
    expect(lv.pass).toBe(false);
    expect(failureText(lv.cpu!.find((x) => !x.pass)!)).toContain("OUT should be 7 but your CPU shows 8");
  });

  it("a PC that never loads: 'PC didn't advance'", () => {
    const p = withReference("breath");
    const pc = pcReg(p);
    main(p).wires = main(p).wires.filter((w) => !(w.to.part === pc.id && w.to.pin === "d"));
    const r = runCpu(p, words(`LDI(7, R0)\nOUT(R0)`), []);
    expect(failureText(r)).toBe("On cycle 1 (LDI(7, R0) at address 0), PC didn't advance: it stayed at 0. It should go on to 1. Every clock edge, PC should load PC + 1 (unless a branch is taken).");
  });

  it("no reset: the program starts in the wrong place", () => {
    const p = withReference("breath");
    const pc = pcReg(p);
    main(p).wires = main(p).wires.filter((w) => !(w.to.part === pc.id && w.to.pin === "clr"));
    const r = runCpu(p, words(`LDI(7, R0)\nOUT(R0)`), []);
    expect(r.failure!.message).toBe("After reset, PC should be 0 but your CPU shows 1.");
    expect(r.failure!.cause).toContain("RST");
  });

  it("a branch that never jumps: explains the register it tested", () => {
    const p = withReference("loops");
    const c = main(p);
    const pc = pcReg(p);
    // the chooser in front of the PC: tie its select line to 0 so it always picks PC + 1
    const into = c.wires.find((w) => w.to.part === pc.id && w.to.pin === "d")!.from.part;
    c.wires = c.wires.filter((w) => !(w.to.part === into && w.to.pin === "s"));
    c.parts.push({ id: "zero", kind: "const", x: 0, y: 0, rot: 0, props: { bits: 1, value: 0 } });
    c.wires.push({ id: "bug", from: { part: "zero", pin: "o" }, to: { part: into, pin: "s" } });
    const r = runCpu(p, words(`LDI(3, R0)\nloop: OUT(R0)\nADDC(R0, -1, R0)\nBNE(R0, loop)\nHALT()`), []);
    expect(r.failure!.message).toMatch(/^On cycle 4 \(BNE\(R0, 1\) at address 3\), R0 is 2 \(not 0\), so the branch should jump to 1, but your PC went to/);
    expect(r.failure!.cause).toBe("R0 got its value on cycle 3 from ADDC(R0, -1, R0): it should hold 2 by now. Check that instruction first.");
  });

  it("an output pin left unwired says so instead of failing silently", () => {
    const p = withReference("breath");
    main(p).wires = main(p).wires.filter((w) => w.to.part !== "io_OUTEN");
    const r = runCpu(p, words(`LDI(7, R0)\nOUT(R0)`), []);
    expect(r.failure!.message).toContain("OUTEN reads X");
  });
});
