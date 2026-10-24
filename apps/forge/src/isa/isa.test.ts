// @vitest-environment jsdom
import { beforeEach, describe, expect, it } from "vitest";
import { assemble } from "../cpu8/asm";
import { PUZZLES } from "../cpu8/puzzles";
import { FINALE } from "../game/cpuLevels";
import { levelById } from "../game/levels";
import { buildLevelProject } from "../game/runner";
import { placeReference } from "../game/solutions";
import type { Project } from "../model/types";
import { decodeShare, encodeShare, makeShareLink } from "../state/share";
import { assembleIsa, disassembleIsa, opExample } from "./assemble";
import { runOnCircuit } from "./bench";
import { isaError, specIssueText } from "./isaCopy";
import { loadIsa, saveIsa } from "./persist";
import { PRESETS, PRESET_IDS, checkSpec, cloneSpec, isOwnLanguage, parseOperandText, readSpec, type IsaSpec } from "./spec";

const ok = (spec: IsaSpec, src: string) => {
  const p = assembleIsa(spec, src);
  expect(p.errors.map((e) => isaError("en", e))).toEqual([]);
  return p.words;
};

describe("presets", () => {
  it("are all valid instruction sets", () => {
    for (const id of PRESET_IDS) expect(checkSpec(PRESETS[id]()).map((i) => specIssueText("en", i)), id).toEqual([]);
  });

  it("round-trip every instruction of every preset: assemble → disassemble → assemble", () => {
    for (const id of PRESET_IDS) {
      const spec = PRESETS[id]();
      for (const op of spec.ops) {
        const line = opExample(spec, op).replace("loop", "0");
        const [w] = ok(spec, line);
        const back = disassembleIsa(spec, w!, 0);
        expect(ok(spec, back), `${id}: ${line} → ${back}`).toEqual([w]);
      }
    }
  });

  it("Mini-Beta: every chapter program assembles to the same bits as the built-in assembler", () => {
    const spec = PRESETS.minibeta();
    for (const p of [...PUZZLES.map((x) => ({ name: x.id, src: x.reference })), ...FINALE]) {
      expect(ok(spec, p.src), p.name).toEqual(assemble(p.src).words);
    }
  });

  it("Overture-style: one byte, mode in the top two bits", () => {
    const spec = PRESETS.overture();
    expect(ok(spec, "LDI 5\nMOV IO, R1\nMOV R3, IO\nADD\nJMP\nJGT")).toEqual([0b00_000101, 0b10_110_001, 0b10_011_110, 0b01_000_100, 0b11_000_100, 0b11_000_111]);
    // a label is an address: LDI loads it into R0 for the jump
    expect(ok(spec, "top: LDI top\nJMP")).toEqual([0, 0xc4]);
  });

  it("LEG-style: four bytes, immediates flagged in the opcode, byte addresses", () => {
    const spec = PRESETS.leg();
    expect(ok(spec, "ADD R0, R1, R2\nADDI R0, 5, R1\nLDI 7, R3\nloop: JNEI R3, 0, loop\nJMP loop")).toEqual([0x00000102, 0x40000501, 0xc0070003, 0x6103000c, 0xe000000c]);
  });

  it("the blank preset starts with no instructions and says how to add one", () => {
    const p = assembleIsa(PRESETS.blank(), "ADD R1, R2");
    expect(isaError("en", p.errors[0]!)).toBe("Line 1, column 1: This instruction set has no instructions yet. Add one in the Instructions table.");
  });
});

describe("a language of your own", () => {
  it("destination first, new names, Turing Complete spacing: still the Mini-Beta's bits", () => {
    const spec = PRESETS.minibeta();
    const add = spec.ops.find((o) => o.name === "ADD")!;
    Object.assign(add, parseOperandText(spec, add, "rc, ra, rb"));
    spec.ops.find((o) => o.name === "LDI")!.name = "SET";
    expect(isOwnLanguage(spec)).toBe(true);
    expect(isOwnLanguage(PRESETS.minibeta())).toBe(false);
    expect(ok(spec, "SET 2, R0\nSET 3, R1\nADD R2 R0 R1")).toEqual(assemble("LDI(2, R0)\nLDI(3, R1)\nADD(R0, R1, R2)").words);
  });

  it("the operands box reads fixed fields and the special address `.`", () => {
    const spec = PRESETS.minibeta();
    const halt = spec.ops.find((o) => o.name === "HALT")!;
    const again = parseOperandText(spec, halt, "rc=R3, ra=3, lit=.");
    expect(again.fixed).toEqual({ opcode: 0xc, rc: 3, ra: 3, lit: "pc" });
    expect(again.operands).toEqual([]);
  });
});

describe("assembler errors are plain words with a line and a column", () => {
  const spec = PRESETS.minibeta();
  const first = (src: string) => isaError("en", assembleIsa(spec, src).errors[0]!);

  it("names each problem", () => {
    expect(first("  ADDD(R0, R1, R2)")).toBe('Line 1, column 3: I don\'t know "ADDD". Did you mean ADD?');
    expect(first("ADD R0, R9, R2")).toBe('Line 1, column 9: "R9" isn\'t a register. Use R0, R1, R2, R3.');
    expect(first("LDI 300, R0")).toBe("Line 1, column 5: 300 doesn't fit in lit: 8 bits hold −128 to 255.");
    expect(first("ADD R0, R1")).toBe("Line 1, column 1: ADD takes 3 operands (ra, rb, rc), not 2.");
    expect(first("BEQ R0")).toBe("Line 1, column 1: BEQ takes 2 or 3 operands, not 1.");
    expect(first("BR nowhere")).toBe('Line 1, column 4: There\'s no label called "nowhere".');
    expect(first("a: NOP\na: NOP")).toBe('Line 2, column 1: The label "a" is used twice.');
    expect(first("LDI 1, R0\n  42")).toBe('Line 2, column 3: Write an instruction name first, like ADD R0, R1, R2.');
  });

  it("ignores comments in every common style", () => {
    expect(ok(spec, "NOP ; semicolon\nNOP // slashes\nNOP | Beta")).toHaveLength(3);
  });

  it("and reports problems in the instruction set itself", () => {
    const bad = cloneSpec(spec);
    bad.ops.find((o) => o.name === "SUB")!.fixed.opcode = 0;
    bad.fields.push({ name: "wide", hi: 20, lo: 14, kind: "imm" });
    bad.ops.push({ name: "CLASH", operands: ["lit", "rb"], fixed: { opcode: 3 } });
    const text = checkSpec(bad).map((i) => specIssueText("en", i));
    expect(text).toContain("ADD and SUB make the same bits, so your CPU can't tell them apart.");
    expect(text).toContain("wide must sit inside bits 15 to 0.");
    expect(text).toContain("In CLASH, lit and rb share bits, so one would overwrite the other.");
  });
});

/** The Mini-Beta level's reference circuit: a real CPU built from parts. */
function referenceCpu(): Project {
  const level = levelById("minibeta")!;
  const p = buildLevelProject(level);
  const main = p.circuits[p.main]!;
  const ref = placeReference(level, main, p, "full", "r_");
  main.parts.push(...ref.parts);
  main.wires.push(...ref.wires);
  return p;
}

describe("running your language on a CPU circuit", () => {
  const countdown = (spec: IsaSpec) => ok(spec, "IN R0\nloop: OUT R0\nADDC R0, -1, R0\nBNE R0, loop\nHALT");

  it("passes when the circuit writes the expected outputs", () => {
    const cpu = referenceCpu();
    const run = runOnCircuit(cpu, PRESETS.minibeta(), countdown(PRESETS.minibeta()), [3], [3, 2, 1]);
    expect(run.failure).toBeUndefined();
    expect(run.pass).toBe(true);
    expect(run.got).toEqual([3, 2, 1]);
    expect(run.cycles[0]!.text).toBe("IN R0");
  });

  it("fails with the cycle and the instruction when an output is wrong", () => {
    const cpu = referenceCpu();
    // a language whose ADDC has ANDC's opcode: the CPU does what the bits say, not what you meant
    const spec = PRESETS.minibeta();
    spec.ops.find((o) => o.name === "ADDC")!.fixed.opcode = 0x9; // ANDC
    const run = runOnCircuit(cpu, spec, countdown(spec), [3], [3, 2, 1]);
    expect(run.pass).toBe(false);
    expect(run.failure!.code).toBe("wrongOut");
    expect(run.got).toEqual([3, 3]);
  });

  it("fails when the expected outputs differ", () => {
    const run = runOnCircuit(referenceCpu(), PRESETS.minibeta(), countdown(PRESETS.minibeta()), [2], [2, 1, 0]);
    expect(run.pass).toBe(false);
    expect(run.failure!.code).toBe("fewOut");
  });

  it("says which pins are missing on a board that isn't a CPU", () => {
    const p = buildLevelProject(levelById("minibeta")!);
    p.circuits[p.main]!.parts = p.circuits[p.main]!.parts.filter((x) => x.label !== "OUTEN");
    expect(runOnCircuit(p, PRESETS.minibeta(), [0], [], []).failure).toMatchObject({ code: "noPin", vars: { pin: "OUTEN" } });
  });
});

describe("saving and sharing", () => {
  beforeEach(() => localStorage.clear());

  it("reads back what it saves, and refuses garbage", () => {
    for (const id of PRESET_IDS) expect(readSpec(JSON.parse(JSON.stringify(PRESETS[id]())))).toEqual(PRESETS[id]());
    expect(readSpec({ v: 1, name: "x", width: 12, fields: [], registers: [], ops: [] })).toBeNull();
    expect(readSpec("nope")).toBeNull();
    saveIsa("p1", PRESETS.leg());
    expect(loadIsa("p1")).toEqual(PRESETS.leg());
  });

  it("travels in share links, and old links without one still open", async () => {
    const cpu = { ...referenceCpu(), id: "cpu-1" };
    saveIsa("cpu-1", PRESETS.overture());
    const link = await makeShareLink(cpu, "circuit");
    expect(link.ok).toBe(true);
    const back = await decodeShare(link.ok ? link.body : "");
    expect(back.ok && back.share.isa).toEqual(PRESETS.overture());
    const old = await encodeShare({ kind: "circuit", project: cpu });
    const plain = await decodeShare(old);
    expect(plain.ok && plain.share.isa).toBeUndefined();
  });
});
