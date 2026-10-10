import { describe, expect, it } from "vitest";
import { LOCALES } from "../i18n";
import { LEVELS } from "./levels";
import { CAMPAIGN_LEVELS } from "./campaignLevels";
import { LESSONS } from "./lessons";
import { HINTS } from "./hints";
import { REFERENCES, ghostModeFor, placeReference } from "./solutions";
import { buildLevelProject, runLevel } from "./runner";
import { newParts, toyFor, TOYS } from "./toys";
import { LIBRARY } from "../model/library";
import type { Project } from "../model/types";

const locales = LOCALES.map((l) => l.id);
// Levels added for chapters 2–5 ship in English (titles and stories also in Portuguese); other languages fall back to English.
const later = new Set(Object.keys(CAMPAIGN_LEVELS));
const localesFor = (id: string) => (later.has(id) ? ["en" as const] : locales);

function withReference(levelId: string): Project {
  const level = LEVELS.find((l) => l.id === levelId)!;
  const p = buildLevelProject(level);
  const main = p.circuits[p.main]!;
  const ref = placeReference(level, main, p, "full", "ref_");
  main.parts.push(...ref.parts);
  main.wires.push(...ref.wires);
  return p;
}

describe("every level is solvable by its reference", () => {
  for (const level of LEVELS) {
    it(level.id, () => {
      expect(REFERENCES[level.id], `${level.id} has no reference`).toBeDefined();
      const r = runLevel(level, withReference(level.id));
      const bad = r.cases.filter((c) => !c.pass);
      expect(bad, JSON.stringify(bad.slice(0, 3))).toEqual([]);
      expect(r.pass).toBe(true);
    });
  }

  it("ghost-ready references stay within par and use only the level's parts", () => {
    for (const level of LEVELS) {
      const ref = REFERENCES[level.id]!;
      if (!ref.ghost) continue;
      for (const p of ref.parts) expect(level.allowed, `${level.id} uses ${p.kind}`).toContain(p.kind);
      expect(runLevel(level, withReference(level.id)).gates, level.id).toBeLessThanOrEqual(level.par);
    }
  });

  it("partial ghosts are a strict subset and never wire the answer", () => {
    for (const level of LEVELS) {
      const ref = REFERENCES[level.id]!;
      if (!ref.partial) continue;
      const keys = new Set(ref.parts.map((p) => p.k));
      for (const k of ref.partial) expect(keys.has(k), `${level.id}.${k}`).toBe(true);
      const p = buildLevelProject(level);
      const g = placeReference(level, p.circuits[p.main]!, p, "partial");
      expect(g.parts.length).toBe(ref.partial.length);
      expect(g.wires.some((w) => w.to.part.startsWith("io_"))).toBe(false);
    }
  });

  it("rung 4 shows the full ghost wherever one exists", () => {
    for (const level of LEVELS) if (REFERENCES[level.id]!.ghost) expect(ghostModeFor(level.id, 3), level.id).toBe("full");
  });
});

describe("hint ladders", () => {
  it("every level has 3–4 rungs, each in every language it ships", () => {
    for (const level of LEVELS) {
      const rungs = HINTS[level.id];
      expect(rungs, level.id).toBeDefined();
      expect(rungs!.length, level.id).toBeGreaterThanOrEqual(3);
      expect(rungs!.length, level.id).toBeLessThanOrEqual(4);
      for (const [i, r] of rungs!.entries()) for (const l of localesFor(level.id)) expect(r[l]?.trim(), `${level.id} rung ${i + 1} ${l}`).toBeTruthy();
    }
  });

  it("no rung is a wall of text", () => {
    for (const level of LEVELS) for (const r of HINTS[level.id]!) expect(r.en.length, `${level.id}: ${r.en}`).toBeLessThan(300);
  });

  it("no ladder belongs to a level that doesn't exist", () => {
    for (const id of Object.keys(HINTS)) expect(LEVELS.some((l) => l.id === id), id).toBe(true);
  });
});

describe("every level speaks every language", () => {
  it("title, story and lesson", () => {
    for (const level of LEVELS) {
      const lesson = LESSONS[level.id];
      expect(lesson, `${level.id} lesson`).toBeDefined();
      for (const l of localesFor(level.id)) {
        expect(level.title[l], `${level.id} title ${l}`).toBeTruthy();
        expect(level.story[l], `${level.id} story ${l}`).toBeTruthy();
        expect(lesson!.simple[l], `${level.id} lesson ${l}`).toBeTruthy();
        expect(lesson!.deeper[l], `${level.id} deeper ${l}`).toBeTruthy();
      }
    }
  });
});

describe("bridge levels sit right before the cliffs", () => {
  const at = (id: string) => LEVELS.findIndex((l) => l.id === id);
  it.each([
    ["anotb", "xor"],
    ["gate", "mux"],
    ["dec1", "dec2"],
    ["norlatch", "latch"],
    ["reg1", "counter"],
    ["toggle", "counter"],
  ])("%s before %s", (warm, cliff) => {
    expect(at(warm)).toBeGreaterThanOrEqual(0);
    expect(at(warm)).toBeLessThan(at(cliff));
  });
  it("bridges hand their chip to the next level", () => {
    expect(LEVELS.find((l) => l.id === "xor")!.chips).toContain("anotb");
    expect(LEVELS.find((l) => l.id === "counter")!.chips).toContain("toggle");
    expect(LEVELS.find((l) => l.id === "dec2")!.chips).toContain("dec1");
  });
});

describe("try it", () => {
  it("introduces NAND on the NOT level and NOR in the mirror world", () => {
    const lv = (id: string) => LEVELS.find((l) => l.id === id)!;
    expect(newParts(lv("not"))).toContain("nand");
    expect(toyFor(lv("not"), () => false)).toBe("nand");
    expect(toyFor(lv("not"), (p) => p === "nand")).toBe(null);
    expect(toyFor(lv("mirror"), () => false)).toBe("nor");
    expect(toyFor(lv("dff2"), () => false)).toBe("dff");
    expect(toyFor(lv("and"), () => false)).toBe("chip:not");
    expect(newParts(lv("xor"))).toEqual(["chip:anotb"]);
  });
  it("toys behave like the real parts", () => {
    const run = (k: string, seq: number[][]) => {
      const toy = TOYS[k]!;
      let ins = toy.ins.map(() => 0);
      let outs = toy.step(ins, ins, toy.outs.map(() => 0));
      for (const next of seq) {
        outs = toy.step(next, ins, outs);
        ins = next;
      }
      return outs;
    };
    expect(run("nand", [[1, 1]])).toEqual([0]);
    expect(run("nand", [[1, 0]])).toEqual([1]);
    expect(run("chip:latch", [[1, 0], [0, 0]])).toEqual([1]);
    expect(run("chip:flipflop", [[1, 0], [1, 1], [0, 1]])).toEqual([1]);
    expect(run("chip:toggle", [[1, 0], [0, 0], [1, 0]])).toEqual([0]);
    for (const k of Object.keys(TOYS)) if (!k.startsWith("chip:")) expect(LIBRARY[k], k).toBeDefined();
  });
});

describe("ghost placement", () => {
  it("moves below the player's parts instead of covering them", () => {
    const level = LEVELS.find((l) => l.id === "xor")!;
    const p = buildLevelProject(level);
    const main = p.circuits[p.main]!;
    const free = placeReference(level, main, p, "full");
    main.parts.push({ id: "mine", kind: "nand", x: free.parts[0]!.x, y: free.parts[0]!.y, rot: 0, props: {} });
    const moved = placeReference(level, main, p, "full");
    expect(Math.min(...moved.parts.map((q) => q.y))).toBeGreaterThan(Math.max(...free.parts.map((q) => q.y)));
  });
});

describe("register and toggle warm-ups work with a NAND-only flip-flop (what players actually build)", () => {
  let k = 0;
  const kit = (levelId: string) => {
    const level = LEVELS.find((l) => l.id === levelId)!;
    const p = buildLevelProject(level);
    const c = p.circuits[p.main]!;
    const nand = (a: string, b: string) => {
      const id = `g${k++}`;
      c.parts.push({ id, kind: "nand", x: 0, y: k * 5, rot: 0, props: {} });
      c.wires.push({ id: `w${k++}`, from: { part: a, pin: "o" }, to: { part: id, pin: "i0" } }, { id: `w${k++}`, from: { part: b, pin: "o" }, to: { part: id, pin: "i1" } });
      return id;
    };
    const late = (from: string, to: string, pin: "i0" | "i1") => c.wires.push({ id: `w${k++}`, from: { part: from, pin: "o" }, to: { part: to, pin } });
    // D latch: a = NAND(d,e), b = NAND(a,e), q = NAND(a, qn), qn = NAND(b, q)
    const dlatch = (d: string, e: string) => {
      const a = nand(d, e);
      const b = nand(a, e);
      const q = nand(a, a);
      const qn = nand(b, b);
      // re-point the second inputs to make the cross-coupled pair
      c.wires = c.wires.filter((w) => !((w.to.part === q || w.to.part === qn) && w.to.pin === "i1"));
      late(qn, q, "i1");
      late(q, qn, "i1");
      return q;
    };
    const flipflop = (d: string, clk: string) => dlatch(dlatch(d, nand(clk, clk)), clk);
    const out = (from: string, label: string) => c.wires.push({ id: `w${k++}`, from: { part: from, pin: "o" }, to: { part: `io_${label}`, pin: "i" } });
    return { level, p, c, nand, flipflop, out, late };
  };

  it("one register bit: MUX(Q, D, LD) into a flip-flop", () => {
    const { level, p, c, nand, flipflop, out, late } = kit("reg1");
    // mux with a placeholder for Q, patched once the flip-flop exists
    const ns = nand("io_LD", "io_LD");
    const hold = nand("io_D", ns); // second input re-pointed to Q below
    const load = nand("io_D", "io_LD");
    const m = nand(hold, load);
    const q = flipflop(m, "io_CLK");
    c.wires = c.wires.filter((w) => !(w.to.part === hold && w.to.pin === "i0"));
    late(q, hold, "i0");
    out(q, "Q");
    const r = runLevel(level, p);
    expect(r.cases.filter((x) => !x.pass)).toEqual([]);
    expect(r.gates).toBeLessThanOrEqual(level.par);
  });

  it("toggle: D = NOT(Q OR R) into a flip-flop", () => {
    const { level, p, c, nand, flipflop, out, late } = kit("toggle");
    const nr = nand("io_R", "io_R");
    const nq = nand("io_R", "io_R"); // first input re-pointed to Q below: nq = NOT Q
    const a = nand(nq, nr);
    const d = nand(a, a); // AND(NOT Q, NOT R)
    const q = flipflop(d, "io_CLK");
    c.wires = c.wires.filter((w) => w.to.part !== nq);
    late(q, nq, "i0");
    late(q, nq, "i1");
    out(q, "Q");
    const r = runLevel(level, p);
    expect(r.cases.filter((x) => !x.pass)).toEqual([]);
    expect(r.gates).toBeLessThanOrEqual(level.par);
  });
});
