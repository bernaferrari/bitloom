import { expect, it } from "vitest";
import { buildPixelComputer } from "../game/pixelComputer";
import { buildRVGraphics } from "../game/rvGpu";
import { referenceBoard } from "../game/machineWorkbench";
import { buildScene } from "./scene";
import { cablePlan } from "./cablePlan";
import type { Project } from "../model/types";

function plan(p: Project) {
  return cablePlan(buildScene(p.circuits[p.main]!, p), referenceBoard(p)!);
}

it.each([16, 64, 256] as const)(
  "preserves the individual nets and both directions of a %i-lane board",
  (width) => {
    for (const p of [buildPixelComputer(true, undefined, width), buildRVGraphics(width)]) {
      const board = p.circuits[p.main]!;
      const snapshot = structuredClone(board);
      const groups = plan(p);
      expect(
        groups
          .filter((g) => g.kind === "bundle")
          .map((g) => [g.name, g.wires.length, g.forward, g.reverse]),
      ).toEqual([
        ["CPU bus", 6, true, true],
        ["Rows", 3, true, true],
        ["Memory", 5, true, true],
        ["Video", 5, true, false],
      ]);
      expect(
        groups
          .filter((g) => g.kind === "clock")
          .map((g) => [g.name, g.wires.length, g.forward, g.reverse]),
      ).toEqual([
        ["CPU clock", 1, false, true],
        ["GPU clock", 1, true, false],
      ]);
      expect(new Set(groups.flatMap((g) => g.wires))).toEqual(new Set(board.wires));
      expect(board).toEqual(snapshot);
    }
  },
);

it("leaves a broken or rerouted bus exposed without expanding unrelated runs", () => {
  const p = buildPixelComputer();
  const board = p.circuits[p.main]!;
  const color = board.wires.find((w) => w.to.pin === "c")!;
  const original = board.wires;
  board.wires = original.filter((w) => w !== color);
  expect(
    plan(p)
      .filter((g) => g.kind === "bundle")
      .map((g) => g.name),
  ).toEqual(["CPU bus", "Rows", "Memory"]);
  board.wires = [...board.wires, { ...color, from: { part: "gpu", pin: "X" } }];
  expect(plan(p).some((g) => g.name === "Video")).toBe(false);
  board.wires = [...board.wires.slice(0, -1), { ...color, via: [{ x: 62, y: 38 }] }];
  expect(plan(p).some((g) => g.name === "Video")).toBe(false);
  board.wires = original;
  expect(plan(p).some((g) => g.name === "Video")).toBe(true);
});

it("never hides a fan-out or a new device occupying the space between wires", () => {
  const p = buildPixelComputer(),
    c = p.circuits[p.main]!;
  c.parts.push({ id: "sense", kind: "probe", x: 99, y: 50, rot: 0, props: { bits: 3 } });
  c.wires.push({
    id: "branch",
    from: { part: "gpu", pin: "RGB" },
    to: { part: "sense", pin: "i" },
  });
  expect(plan(p).some((g) => g.name === "Video")).toBe(false);
  c.wires.pop();
  c.parts.push({ id: "led", kind: "led", x: 58, y: 33, rot: 0, props: {} });
  expect(plan(p).some((g) => g.name === "Video")).toBe(false);
});

it("uses a reusable package's own port group and exposes incomplete groups", () => {
  const p = buildPixelComputer();
  const sheet = p.circuits[p.main]!;
  const ports = p.circuits.gpu!.design!.ports;
  for (const id of ["X", "Y", "RGB", "WE", "TICK"]) ports[id]!.group = "Raster";
  const groups = () => cablePlan(buildScene(sheet, p));
  expect(groups().map((c) => c.name)).toEqual(["Raster"]);
  sheet.wires = sheet.wires.filter((w) => w.to.pin !== "we");
  expect(groups()).toEqual([]);
});

it("keeps a changed divider output visible as an individual signal", () => {
  const p = buildPixelComputer();
  const wire = p.circuits[p.main]!.wires.find((w) => w.to.part === "gpu" && w.to.pin === "CLK")!;
  wire.from.pin = "CPU";
  expect(plan(p).filter((g) => g.kind === "clock")).toEqual([]);
  expect(plan(p).filter((g) => g.kind === "bundle")).toHaveLength(4);
});
