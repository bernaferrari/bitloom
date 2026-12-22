import { expect, it } from "vitest";
import { Engine } from "../sim/engine";
import { Timeline } from "../sim/timeline";
import { buildStarCatch } from "./starCatch";
import {
  canRewind,
  lastDecision,
  currentTurn,
  finished,
  nextTurn,
  recentTurns,
  rewind,
  startGame,
} from "./starSession";
import { replayTo } from "./pixelTrace";
import { readRom, assembleUpload, cpuLine, writeRom } from "./pixelProgram";
import { exportCirc } from "../interop/logisim/export";
import { withDisplayPins } from "../interop/logisim/displayBus";
import { importCirc } from "../interop/logisim/import";
import { buildScene } from "../canvas/scene";

it("executes the input handler, catches five stars and keeps a bounded rewind history", () => {
  const p = buildStarCatch(),
    sim = new Engine(new Timeline());
  sim.compile(p, p.main);
  let turn = startGame(p, sim);
  expect(turn.frame.differences).toEqual([]);
  expect(turn.frame.end).toBe(1434);
  expect(turn.frame.irq).toBe(1);
  expect(canRewind(p)).toBe(false);
  for (let i = 1; i <= 55; i++) {
    const { ship, star } = turn.reference;
    const key = ship === star ? 0 : ship < star ? 2 : 1;
    const start = turn.frame.end;
    turn = nextTurn(p, sim, key);
    expect(turn.frame.start).toBe(start);
    expect(turn.frame.irq).toBe(start + 3);
    expect(turn.frame.fault).toBeUndefined();
    expect(turn.frame.differences).toEqual([]);
    expect(turn.frame.bus.find((e) => e.action === "Load" && e.address === 17)?.value).toBe(key);
    expect(turn.score).toBe(Math.floor(i / 11));
    expect(turn.misses).toBe(0);
    expect(sim.nodeByKey.get("display")!.state.fbWriteVersion).toBe(256 * (i + 1));
  }
  expect(finished(turn)).toBe(true);
  expect(nextTurn(p, sim, 0)).toBe(turn);
  expect(recentTurns(p)).toHaveLength(16);
  expect(sim.nodeByKey.get("fabric/ram")!.state.mem![18]).toBe(5);
}, 30000);

it("replays an exact pixel, undoes a miss and replaces later frames after a new move", () => {
  const p = buildStarCatch(),
    sim = new Engine(new Timeline());
  sim.compile(p, p.main);
  startGame(p, sim);
  for (let i = 0; i < 11; i++) nextTurn(p, sim, 0);
  expect(currentTurn(p)).toMatchObject({ number: 12, misses: 1, score: 0 });
  expect(lastDecision(p)?.compare).toMatchObject({ left: 1, right: 2, taken: true });
  rewind(p, sim, 11);
  const before = currentTurn(p)!;
  replayTo(sim, before.frame.pixels[185]!.tick - 1, before.frame);
  expect(sim.ticks).toBe(before.frame.pixels[185]!.tick - 1);
  expect(sim.nodeByKey.get("display")!.state.fbWriteVersion).toBe(10 * 256 + 185);
  const after = nextTurn(p, sim, 2);
  expect(after).toMatchObject({ number: 12, misses: 0, score: 1 });
  expect(lastDecision(p)?.compare).toMatchObject({ left: 2, right: 2, taken: false });
  expect(after.frame.differences).toEqual([]);
  expect(recentTurns(p)).toHaveLength(12);
  rewind(p, sim, 1);
  expect(sim.ticks).toBe(1434);
  expect(nextTurn(p, sim, 1).reference.ship).toBe(0);
  expect(recentTurns(p)).toHaveLength(2);
});

it("identifies a bad CPU store independently of rendered colours", () => {
  const base = buildStarCatch();
  const words = readRom(base, "ifetch", "program");
  const lines = words.map(cpuLine);
  expect(assembleUpload(lines.join("\n"))).toEqual(words);
  const index = lines.indexOf("sw $t5, 56($0)");
  expect(index).toBeGreaterThan(0);
  words[index] = 0;
  const p = writeRom(base, "ifetch", "program", words),
    sim = new Engine();
  sim.compile(p, p.main);
  const { frame } = startGame(p, sim);
  expect(frame.differences).toEqual([228, 229, 230, 231]);
});

it("exports the actual top level and preserves all five display pins without modifying the original", () => {
  const p = buildStarCatch(),
    copy = withDisplayPins(p);
  expect(p.circuits[p.main]!.parts.some((q) => q.kind === "screen")).toBe(true);
  for (const c of Object.values(p.circuits)) {
    const bad = buildScene(c, p).wires.filter((w) => w.mismatch);
    expect(
      bad.map((w) => w.wire.id),
      c.name,
    ).toEqual([]);
  }
  const { xml, report } = exportCirc(copy);
  expect(report.errors).toEqual([]);
  expect(xml.match(/<circuit name="([^"]+)"/)?.[1]).toBe("Star Catch");
  const opened = importCirc(xml);
  expect(opened.report.errors).toEqual([]);
  const sim = new Engine();
  sim.compile(opened.project, opened.project.main);
  expect(
    sim.traces
      .filter((t) => t.kind === "probe" || t.kind === "led")
      .map((t) => t.label)
      .sort(),
  ).toEqual(["PixelClock", "PixelRGB", "PixelWrite", "PixelX", "PixelY"]);
});

it("checks accumulated shader registers through frame interrupts and replay", () => {
  const p = writeRom(buildStarCatch(), "sequencer", "shader", [33, 32, 32, 32]);
  const sim = new Engine();
  sim.compile(p, p.main);
  const first = startGame(p, sim);
  const second = nextTurn(p, sim, 2);
  expect(first.frame.differences).toEqual([]);
  expect(second.frame.differences).toEqual([]);
  rewind(p, sim);
  expect(nextTurn(p, sim, 2).frame.pixels.map((px) => px?.value)).toEqual(
    second.frame.pixels.map((px) => px?.value),
  );
});
