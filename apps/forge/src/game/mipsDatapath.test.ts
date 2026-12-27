import { datapathPaths } from "./datapathPaths";
import { expect, it } from "vitest";
import { buildScene } from "../canvas/scene";
import { wiringStats } from "../canvas/wiringStats";
import { Engine } from "../sim/engine";
import { readProject } from "../state/share";
import { checkDatapath } from "./checkDatapath";
import { buildMips, sampleMips } from "./mips";
import { buildMipsDatapath, isMipsDatapath } from "./mipsDatapath";
import { programTrace } from "./mipsTrace";

it("opens the same running CPU down to every half clock after a file round trip", () => {
  const loaded = readProject(JSON.parse(JSON.stringify(buildMipsDatapath())));
  if (!loaded.ok) throw new Error(loaded.reason);
  const p = loaded.project;
  expect(isMipsDatapath(p)).toBe(true);
  const ref = buildMips();
  expect(programTrace(p)).toEqual(programTrace(ref));
  const a = new Engine(),
    b = new Engine();
  a.compile(p, p.main);
  b.compile(ref, ref.main);
  for (let t = 0; t < 42; t++) {
    expect(sampleMips(a)).toEqual(sampleMips(b));
    a.tick();
    b.tick();
  }
  expect(sampleMips(a).registers.slice(8, 11)).toEqual([0, 15, 15]);
  expect(checkDatapath(p)).toEqual({ cycle: 19, error: null });
});

it("tracks physical routing separately from program correctness and locates a broken return bus", () => {
  const p = buildMipsDatapath();
  const board = p.circuits[p.main]!;
  const scene = buildScene(board, p);
  expect(scene.wires).toHaveLength(board.wires.length);
  expect(scene.wires.some((w) => w.mismatch)).toBe(false);
  expect(wiringStats(scene).crossings).toBeLessThanOrEqual(12);
  const moved = structuredClone(p);
  moved.circuits[p.main]!.parts.find((part) => part.id === "ram")!.x += 10;
  expect(wiringStats(buildScene(moved.circuits[p.main]!, moved)).length).toBeGreaterThan(
    wiringStats(scene).length,
  );
  expect(checkDatapath(moved).error).toBeNull();
  const broken = structuredClone(moved);
  broken.circuits[p.main]!.wires = board.wires.filter((w) => w.from.part !== "writeback");
  expect(checkDatapath(broken)).toEqual({ cycle: 1, error: "$t0 is X, expected 5" });
  expect(checkDatapath(buildMipsDatapath([0x24080001, 0x1000ffff]))).toEqual({
    cycle: 1,
    error: null,
  });
});

it("follows the selected write-back input after a load and reads the live PC selector", () => {
  const p = buildMipsDatapath();
  const sim = new Engine();
  sim.compile(p, p.main);
  const path = (id: string) =>
    datapathPaths(p.circuits[p.main]!, sim).paths.find((item) => item.id === id)!;
  expect(path("write").parts.has("ram")).toBe(false);
  // PC + 1 also feeds the target adder. Only the selected return reaches the mux.
  const target = p.circuits[p.main]!.wires.find((w) => w.from.part === "k2" && w.to.part === "k3")!;
  expect(path("branch").wires.has(target.id)).toBe(false);
  for (let i = 0; i < 36; i++) sim.tick();
  expect(path("write").caption).toBe("RAM → $t2 · 15");
  expect(path("write").parts.has("arithmetic")).toBe(false);
  sim.tick();
  expect(path("branch").wires.has(target.id)).toBe(true);
  expect(path("branch").caption).toBe("Branch taken  →  PC 28");
});

it("shows only the current data transfers as the program runs", () => {
  const p = buildMipsDatapath();
  const board = p.circuits[p.main]!;
  const sim = new Engine();
  sim.compile(p, p.main);
  const current = () => datapathPaths(board, sim).paths.find((path) => path.id === "instruction")!;
  expect(current().parts.size).toBe(5);
  expect(current().wires.size).toBe(5);
  expect(current().parts.has("ram")).toBe(false);
  expect(current().caption).toBe("Set $t0 to 5");
  for (let i = 0; i < 34; i++) sim.tick();
  expect(current().caption).toBe("Store 15 in memory");
  expect(current().parts.has("ram")).toBe(true);
  expect(current().parts.has("writeback")).toBe(false);
  sim.tick();
  sim.tick();
  expect(current().caption).toBe("Load 15 into $t2");
  expect(current().parts.has("writeback")).toBe(true);
  expect(current().parts.has("ram")).toBe(true);
  sim.tick();
  sim.tick();
  expect(current().caption).toBe("Total in memory · 15");
  expect(current().parts.has("arithmetic")).toBe(false);
  expect(board.wires).toHaveLength(33);
});

it("reveals the full board when a disconnected bus breaks an instruction", () => {
  const p = buildMipsDatapath();
  const board = p.circuits[p.main]!;
  board.wires = board.wires.filter((w) => w.to.part !== "bank" || w.to.pin !== "WD");
  const sim = new Engine();
  sim.compile(p, p.main);
  const path = datapathPaths(board, sim).paths.find((path) => path.id === "instruction")!;
  expect(path.readings).toBeUndefined();
  expect(path.wires.size).toBe(board.wires.length);
  expect(path.parts.size).toBe(board.parts.length);
});
