import { describe, expect, it } from "vitest";
import { CHAPTERS, LEVELS, levelById } from "./levels";
import { CAMPAIGN_LEVELS } from "./campaignLevels";
import { ARC_LEVELS } from "./blueprintArc";
import { NODES } from "./research";
import { HINTS } from "./hints";
import { LESSONS } from "./lessons";
import { REFERENCES, placeReference } from "./solutions";
import { buildLevelProject, chipIdFor, runLevel } from "./runner";
import { diagnose } from "./diagnose";
import { scoreOf } from "./score";
import type { Circuit, Part } from "../model/types";

const at = (id: string) => LEVELS.findIndex((l) => l.id === id);

describe("campaign structure", () => {
  it("chapters run in order and every chapter has levels", () => {
    for (let i = 1; i < LEVELS.length; i++) expect(LEVELS[i]!.chapter, LEVELS[i]!.id).toBeGreaterThanOrEqual(LEVELS[i - 1]!.chapter);
    CHAPTERS.en.forEach((name, ci) => expect(LEVELS.some((l) => l.chapter === ci), name).toBe(true));
    expect(CHAPTERS.en).toEqual(["First light", "Logic from NAND", "Arithmetic", "Memory", "State machines", "Your own CPU", "Making it fast", "Toward a GPU"]);
  });

  it("keeps the first 23 levels", () => {
    const first = ["wire", "not", "and", "or", "anotb", "xor", "gate", "mux", "dec1", "dec2", "half", "full", "adder4", "norlatch", "latch", "dlatch", "flipflop", "reg1", "toggle", "counter", "checker", "blend", "alu"];
    for (const id of first) expect(levelById(id), id).toBeDefined();
    expect(LEVELS.length).toBe(first.length + Object.keys(CAMPAIGN_LEVELS).length + Object.keys(ARC_LEVELS).length);
  });

  it("only offers chips that come earlier and are actually earned as chips", () => {
    for (const [i, l] of LEVELS.entries())
      for (const c of l.chips) {
        expect(at(c), `${l.id} uses ${c}`).toBeGreaterThanOrEqual(0);
        expect(at(c), `${l.id} uses ${c} before it exists`).toBeLessThan(i);
        expect(levelById(c)!.unlock, `${c} gives no chip`).toBeDefined();
      }
  });

  it("every new level has a reference at par, a 4-rung ladder, a lesson and a research node whose level prerequisites come first", () => {
    for (const id of Object.keys(CAMPAIGN_LEVELS)) {
      const level = levelById(id)!;
      expect(REFERENCES[id], id).toBeDefined();
      expect(HINTS[id]?.length, id).toBe(4);
      expect(LESSONS[id], id).toBeDefined();
      const node = NODES.find((n) => n.kind === "level" && n.ref === id)!;
      expect(node, id).toBeDefined();
      for (const d of node.deps) if (d.startsWith("lv-")) expect(at(d.slice(3)), `${id} needs ${d}`).toBeLessThan(at(id));
      const p = buildLevelProject(level);
      const main = p.circuits[p.main]!;
      const ref = placeReference(level, main, p, "full", "r_");
      main.parts.push(...ref.parts);
      main.wires.push(...ref.wires);
      expect(scoreOf(level, runLevel(level, p)), id).toBe(level.par);
    }
  });

  it("never changes a clock and its data in the same step", () => {
    for (const l of LEVELS) {
      if (!l.steps) continue;
      for (const s of l.steps) {
        const keys = Object.keys(s.set ?? {});
        const clk = keys.find((k) => k === "CLK" || k === "P");
        if (clk && s.set![clk] === 1 && keys.length > 1 && !["norlatch", "latch", "dlatch"].includes(l.id)) throw new Error(`${l.id}: rising edge together with ${keys}`);
      }
    }
  });
});

/* ---------- Beginner mistakes: they fail, and the diagnosis says why ---------- */

let n = 0;
function kit(levelId: string) {
  const level = levelById(levelId)!;
  const p = buildLevelProject(level);
  const c = p.circuits[p.main]!;
  const add = (kind: string, props: Part["props"] = {}) => {
    const id = `m${n++}`;
    c.parts.push({ id, kind, x: 0, y: n * 6, rot: 0, props });
    return id;
  };
  const w = (a: string, b: string) => {
    const [ap, apin] = a.split(".");
    const [bp, bpin] = b.split(".");
    c.wires.push({ id: `w${n++}`, from: { part: ap!, pin: apin! }, to: { part: bp!, pin: bpin! } });
  };
  const nand = (a: string, b: string) => {
    const g = add("nand");
    w(a, `${g}.i0`);
    w(b, `${g}.i1`);
    return `${g}.o`;
  };
  const result = () => runLevel(level, p);
  const why = () => diagnose(level, result(), c);
  return { level, p, c, add, w, nand, result, why };
}

describe("wrong answers are caught and explained", () => {
  it("negate: flipping the bits but forgetting the +1 is 'one too small'", () => {
    const k = kit("negate");
    const s = k.add("split", { bits: 4 });
    const m = k.add("merge", { bits: 4 });
    k.w("io_X.o", `${s}.i`);
    for (let i = 0; i < 4; i++) k.w(k.nand(`${s}.b${i}`, `${s}.b${i}`), `${m}.b${i}`);
    k.w(`${m}.o`, "io_Y.i");
    expect(k.result().pass).toBe(false);
    expect(k.why()?.key).toBe("lowByOne");
  });

  it("mux4: crossing the merger gives 'bits in reverse order'", () => {
    const k = kit("mux4");
    const sa = k.add("split", { bits: 4 });
    const sb = k.add("split", { bits: 4 });
    const m = k.add("merge", { bits: 4 });
    k.w("io_A.o", `${sa}.i`);
    k.w("io_B.o", `${sb}.i`);
    const ns = k.nand("io_S.o", "io_S.o");
    for (let i = 0; i < 4; i++) k.w(k.nand(k.nand(`${sa}.b${i}`, ns), k.nand(`${sb}.b${i}`, "io_S.o")), `${m}.b${3 - i}`);
    k.w(`${m}.o`, "io_Y.i");
    expect(k.why()?.key).toBe("bitsReversed");
  });

  it("dff2: one flip-flop instead of two is 'one tick early'", () => {
    const k = kit("dff2");
    const f = k.add("dff");
    k.w("io_D.o", `${f}.d`);
    k.w("io_CLK.o", `${f}.clk`);
    k.w(`${f}.q`, "io_Q.i");
    expect(k.result().pass).toBe(false);
    expect(k.why()?.key).toBe("earlyTick");
  });

  it("lts4: an unsigned compare fails only where the signs differ", () => {
    const level = levelById("lts4")!;
    const k = kit("lts4");
    // stand-in for the player's unsigned Less 4 chip: the unsigned reference itself
    const ref = placeReference(levelById("lt4")!, k.c, k.p, "full", "u_");
    k.c.parts.push(...ref.parts);
    k.c.wires.push(...ref.wires);
    const r = runLevel(level, k.p);
    const bad = r.cases.filter((c) => !c.pass);
    expect(bad.length).toBeGreaterThan(0);
    for (const c of bad) expect((c.inputs.A! >> 3) !== (c.inputs.B! >> 3)).toBe(true);
    expect(diagnose(level, r, k.c)?.key).toBe("signMix");
  });

  it("debounce: just sampling B lets the bounces through", () => {
    const k = kit("debounce");
    const f = k.add("dff");
    k.w("io_B.o", `${f}.d`);
    k.w("io_CLK.o", `${f}.clk`);
    k.w(`${f}.q`, "io_Y.i");
    expect(k.result().pass).toBe(false);
    expect(k.why()?.key).toBe("jumpy");
  });

  it("edge: AND of B with the sample (not its inverse) never pulses", () => {
    const k = kit("edge");
    const f = k.add("dff");
    k.w("io_B.o", `${f}.d`);
    k.w("io_CLK.o", `${f}.clk`);
    const g = k.nand("io_B.o", `${f}.q`);
    k.w(k.nand(g, g), "io_P.i");
    expect(k.result().pass).toBe(false);
    expect(k.why()).not.toBeNull();
  });
});

describe("your own bus chips work inside later levels", () => {
  it("a 4-bit register built from a Wide chooser chip passes at par", () => {
    // the player's solved Wide chooser, as solvedChips() would hand it over
    const mux = levelById("mux4")!;
    const mp = buildLevelProject(mux);
    const mm = mp.circuits[mp.main]!;
    const ref = placeReference(mux, mm, mp, "full", "c_");
    mm.parts.push(...ref.parts);
    mm.wires.push(...ref.wires);
    const chip: Circuit = { ...mm, id: chipIdFor("mux4"), name: "MUX 4", isChip: true };

    const k = kit("reg4");
    k.p.circuits[chip.id] = chip;
    const ch = k.add("chip", { circuit: chip.id });
    const sd = k.add("split", { bits: 4 });
    const sm = k.add("split", { bits: 4 });
    const mq = k.add("merge", { bits: 4 });
    k.w("io_D.o", `${sd}.i`);
    k.w("io_D.o", `${ch}.io_B`);
    k.w(`${mq}.o`, `${ch}.io_A`);
    k.w("io_LD.o", `${ch}.io_S`);
    k.w(`${ch}.io_Y`, `${sm}.i`);
    for (let i = 0; i < 4; i++) {
      const f = k.add("dff");
      k.w(`${sm}.b${i}`, `${f}.d`);
      k.w("io_CLK.o", `${f}.clk`);
      k.w(`${f}.q`, `${mq}.b${i}`);
    }
    k.w(`${mq}.o`, "io_Q.i");
    const r = k.result();
    expect(r.cases.filter((c) => !c.pass)).toEqual([]);
    expect(r.gates).toBe(k.level.par);
  });
});

