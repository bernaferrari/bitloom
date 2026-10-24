// @vitest-environment jsdom
import { beforeAll, beforeEach, describe, expect, it } from "vitest";
import { partGeom } from "../model/library";
import type { Part, Project, Wire } from "../model/types";
import { installChipVersions, makeChipNow, repeatPart } from "../state/chipLoop";
import { activeCircuit, commit, editor, enterChip, exitChip, loadProject } from "../state/editor";
import { ARC_IDS, ARC_MAX_STEPS } from "./blueprintArc";
import { arcStartBoard, arcStatus, boardTiming, chipCopies, pinToPinGates, withArcGoals } from "./blueprintGoals";
import { LEVELS, levelById } from "./levels";
import { NODES } from "./research";
import { buildLevelProject, carryOver, runLevel } from "./runner";
import { REFERENCES, placeReference } from "./solutions";

const level = (id: string) => levelById(id)!;
const check = (id: string, project: Project) => withArcGoals(level(id), project, runLevel(level(id), project));
const now = () => editor.get().project;
const start = (id: "chipit" | "repeat4" | "upgrade") => {
  const lv = level(id);
  return arcStartBoard(id, buildLevelProject(lv), (p) => placeReference(lv, p.circuits[p.main]!, p, "full", "n_"));
};
const unlockedGates = () => activeCircuit().parts.filter((p) => !p.locked && p.kind !== "chip").map((p) => p.id);

/** Wire every pin of the 4-bit board to the copy it sits level with: A/B/S of bit i to copy i, Cin to the top, Cout from the bottom. */
function wireRipple() {
  const p = now();
  const main = p.circuits[p.main]!;
  const copies = chipCopies(main, p)[0]!.parts;
  const pin = (part: Part, label: string) => partGeom(part, p).pins.find((x) => x.label === label)!.id;
  const io = (label: string) => main.parts.find((x) => x.label === label && x.locked)!.id;
  const wires: Wire[] = [{ id: "t_cin", from: { part: io("Cin"), pin: "o" }, to: { part: copies[0]!.id, pin: pin(copies[0]!, "Cin") } }];
  copies.forEach((copy, i) => {
    wires.push({ id: `t_a${i}`, from: { part: io(`A${i}`), pin: "o" }, to: { part: copy.id, pin: pin(copy, "A") } });
    wires.push({ id: `t_b${i}`, from: { part: io(`B${i}`), pin: "o" }, to: { part: copy.id, pin: pin(copy, "B") } });
    wires.push({ id: `t_s${i}`, from: { part: copy.id, pin: pin(copy, "S") }, to: { part: io(`S${i}`), pin: "i" } });
  });
  wires.push({ id: "t_cout", from: { part: copies[3]!.id, pin: pin(copies[3]!, "Cout") }, to: { part: io("Cout"), pin: "i" } });
  commit((c) => ({ ...c, wires: [...c.wires, ...wires] }));
}

/** Inside the chip: replace the two ORs in a row with one 3-input OR fed by all three ANDs. */
function fastCarry() {
  const c = activeCircuit();
  const or = c.parts.filter((p) => p.kind === "or");
  const last = or.find((p) => c.wires.some((w) => w.from.part === p.id && c.parts.find((x) => x.id === w.to.part)?.label === "Cout"))!;
  const ands = c.parts.filter((p) => p.kind === "and");
  const drop = new Set(or.filter((p) => p.id !== last.id).map((p) => p.id));
  commit((circuit) => ({
    ...circuit,
    parts: circuit.parts.filter((p) => !drop.has(p.id)).map((p) => (p.id === last.id ? { ...p, props: { ...p.props, inputs: 3 } } : p)),
    wires: [
      ...circuit.wires.filter((w) => !drop.has(w.from.part) && !drop.has(w.to.part) && w.to.part !== last.id),
      ...ands.map((a, i) => ({ id: `t_or${i}`, from: { part: a.id, pin: "o" }, to: { part: last.id, pin: `i${i}` } })),
    ],
  }));
}

beforeAll(() => installChipVersions());
beforeEach(() => {
  localStorage.clear();
  editor.set({ locale: "en" });
});

describe("the blueprint arc sits right after the adders", () => {
  it("plays chipit → repeat4 → upgrade straight after the 4-bit adder, each unlocking the next", () => {
    const at = (id: string) => LEVELS.findIndex((l) => l.id === id);
    expect(ARC_IDS.map(at)).toEqual([at("adder4") + 1, at("adder4") + 2, at("adder4") + 3]);
    expect(NODES.find((n) => n.id === "lv-chipit")!.deps).toEqual(["lv-adder4"]);
    expect(NODES.find((n) => n.id === "lv-repeat4")!.deps).toEqual(["lv-chipit"]);
    expect(NODES.find((n) => n.id === "lv-upgrade")!.deps).toEqual(["lv-repeat4"]);
  });

  it("flat references pass the truth table but not the chip goals: the gesture is the puzzle", () => {
    for (const id of ARC_IDS) {
      const p = buildLevelProject(level(id));
      const main = p.circuits[p.main]!;
      const ref = placeReference(level(id), main, p, "full", "r_");
      main.parts.push(...ref.parts);
      main.wires.push(...ref.wires);
      expect(runLevel(level(id), p).pass, id).toBe(true);
      expect(check(id, p).pass, id).toBe(false);
    }
    expect(REFERENCES.upgrade!.parts.some((p) => p.kind === "or" && p.props?.inputs === 3)).toBe(true);
  });
});

describe("1 · make it a chip", () => {
  it("starts with the seven-gate adder already right, and passes once every gate is in one chip", () => {
    const board = start("chipit");
    expect(runLevel(level("chipit"), board).pass).toBe(true);
    expect(check("chipit", board).pass).toBe(false);
    loadProject(board);
    editor.set({ selection: unlockedGates() });
    expect(unlockedGates()).toHaveLength(7);
    const chip = makeChipNow()!;
    const status = arcStatus("chipit", now(), runLevel(level("chipit"), now()));
    expect(status).toMatchObject({ copies: 1, loose: 0, ok: true });
    expect(status.chip!.id).toBe(chip);
    expect(check("chipit", now()).pass).toBe(true);
  });

  it("fails while some gates are left outside the chip", () => {
    loadProject(start("chipit"));
    editor.set({ selection: unlockedGates().slice(0, 4) });
    makeChipNow();
    expect(runLevel(level("chipit"), now()).pass).toBe(true);
    expect(arcStatus("chipit", now(), { critical: 0 }).loose).toBe(3);
    expect(check("chipit", now()).pass).toBe(false);
  });
});

describe("2 · repeat ×4", () => {
  it("lines the pins up with where Repeat stacks the copies, and passes with four chained copies", () => {
    loadProject(start("repeat4"));
    const first = chipCopies(activeCircuit(), now())[0]!.parts[0]!;
    expect(check("repeat4", now()).pass).toBe(false);
    expect(repeatPart(first.id, 4)).toBe(3);
    const copies = chipCopies(activeCircuit(), now())[0]!.parts;
    expect(copies.map((c) => c.x)).toEqual([first.x, first.x, first.x, first.x]);
    // Every switch sits level with the pin it feeds: each wire is one straight line.
    const a2 = activeCircuit().parts.find((p) => p.label === "A2")!;
    const aPin = partGeom(copies[2]!, now()).pins.find((p) => p.label === "A")!;
    expect(a2.y + 1).toBe(copies[2]!.y + aPin.at);
    expect(check("repeat4", now()).pass).toBe(false);
    wireRipple();
    const r = check("repeat4", now());
    expect(r.cases).toHaveLength(512);
    expect(r.pass).toBe(true);
  });

  it("fails with fewer than four copies of the chip, even when the wiring is otherwise right", () => {
    loadProject(start("repeat4"));
    const first = chipCopies(activeCircuit(), now())[0]!.parts[0]!;
    repeatPart(first.id, 3);
    expect(arcStatus("repeat4", now(), { critical: 0 }).copies).toBe(3);
    expect(check("repeat4", now()).pass).toBe(false);
  });
});

describe("3 · upgrade every copy", () => {
  const solvedRipple = () => {
    loadProject(start("repeat4"));
    repeatPart(chipCopies(activeCircuit(), now())[0]!.parts[0]!.id, 4);
    wireRipple();
    return now();
  };

  it("the first version is right but too slow: 12 gates deep, Cin passes 3 gates", () => {
    const p = { ...solvedRipple(), levelId: "upgrade" };
    const r = runLevel(level("upgrade"), p);
    expect(r.pass).toBe(true);
    expect(r.critical).toBe(12);
    expect(r.critical).toBeGreaterThan(ARC_MAX_STEPS);
    expect(check("upgrade", p).pass).toBe(false);
    expect(pinToPinGates(chipCopies(p.circuits[p.main]!, p)[0]!.chip, p, "Cin", "Cout")).toBe(3);
  });

  it("improving the chip once upgrades all four copies and meets the timing goal", () => {
    const before = solvedRipple();
    const slow = boardTiming(before);
    const copy = chipCopies(activeCircuit(), now())[0]!;
    enterChip(copy.parts[2]!.id);
    fastCarry();
    exitChip();
    const p = now();
    const chip = p.circuits[copy.chip.id]!;
    expect(chip.versions!.map((v) => v.v)).toEqual([1, 2]);
    expect(chipCopies(p.circuits[p.main]!, p)[0]!.parts).toHaveLength(4);
    expect(pinToPinGates(chip, p, "Cin", "Cout")).toBe(2);
    const r = check("upgrade", p);
    expect(r.pass).toBe(true);
    expect(r.critical).toBe(8);
    const fast = boardTiming(p);
    expect(fast.steps).toBe(8);
    expect(fast.ps).toBeLessThan(slow.ps * 0.85);
    expect(editor.get().toasts.at(-1)?.text).toMatch(/v2 · \d+% faster.* · upgraded in 4 places$/);
  });

  it("a carry that still passes three gates fails the timing goal", () => {
    solvedRipple();
    const copy = chipCopies(activeCircuit(), now())[0]!;
    enterChip(copy.parts[0]!.id);
    // A change that keeps the slow carry: an extra, unused gate.
    commit((c) => ({ ...c, parts: [...c.parts, { id: "t_extra", kind: "not", x: 40, y: 40, rot: 0, props: {} }] }));
    exitChip();
    expect(check("upgrade", now()).pass).toBe(false);
  });

  it("starts from the 4-bit answer, pins lined up with the copies, every wire kept", () => {
    const solved = solvedRipple();
    localStorage.setItem("forge:progress", JSON.stringify({ repeat4: { best: 28, solvedAt: 1, main: solved.main, circuits: solved.circuits } }));
    const lv = level("upgrade");
    const board = arcStartBoard("upgrade", carryOver(lv, buildLevelProject(lv)), () => ({ parts: [], wires: [] }));
    expect(chipCopies(board.circuits[board.main]!, board)[0]!.parts).toHaveLength(4);
    const r = runLevel(lv, board);
    expect(r.pass).toBe(true);
    expect(r.critical).toBe(12);
  });
});
