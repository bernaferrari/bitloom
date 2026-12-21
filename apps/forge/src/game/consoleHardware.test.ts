// @vitest-environment jsdom
import { afterEach, describe, expect, it } from "vitest";
import { getProgress, saveProgress } from "../state/storage";
import { packCartridge, unpackCartridge } from "./cartridge";
import { captureFrames, consoleHardware, installedBoard } from "./consoleHardware";
import { levelById } from "./levels";
import { tracks } from "./pixelRun";
import { buildLevelProject } from "./runner";
import { placeReference } from "./solutions";

// Use the real level pins, simulator, and save format. The blueprints stand
// in for completed player wiring, including the NAND-only half adder.
function install(id: string) {
  const level = levelById(id)!;
  const project = buildLevelProject(level);
  const main = project.circuits[project.main]!;
  const built = placeReference(level, main, project, "full", "player_");
  main.parts.push(...built.parts);
  main.wires.push(...built.wires);
  saveProgress(id, {
    best: built.parts.length,
    main: project.main,
    circuits: project.circuits,
    solvedAt: 100,
  });
  return installedBoard(getProgress(), id)!;
}

describe("the console's saved circuitry", () => {
  afterEach(() => localStorage.clear());

  it("reads the saved wire and NAND inverter for the physical controls", () => {
    const wire = install("wire");
    expect(captureFrames(wire, "wire").map((row) => [row.inputs.A, row.got.Y])).toEqual([
      [0, 0],
      [1, 1],
    ]);
    install("not");
    const hardware = consoleHardware(getProgress(), false, "en");
    expect([hardware.power(false), hardware.power(true)]).toEqual([false, true]);
    expect([hardware.invert?.(0), hardware.invert?.(1)]).toEqual([1, 0]);
  });

  it("keeps the built-in power switch when a recovered board has disconnected pins", () => {
    const entries = getProgress();
    for (const id of ["wire", "not", "half"]) {
      const { main, circuits } = install(id);
      circuits[main]!.wires = [];
      entries[id] = { main, circuits, solvedAt: 100, best: 1 };
    }
    const console = consoleHardware(entries, false, "en");
    expect(console.invert).toBeUndefined();
    expect(console.customSum).toBe(false);
    expect(console.power(true)).toBe(true);
    expect(console.power(false)).toBe(false);
    expect(console.calculator[3]?.pass).toBe(false);
  });

  it("gives the stock calculator a single failure, then repairs all four sums", () => {
    const broken = consoleHardware({}, false, "pt");
    const repaired = consoleHardware({}, true, "hi");
    expect(broken.customSum).toBe(false);
    expect(broken.calculator.filter((row) => !row.pass)).toEqual([
      {
        inputs: { A: 1, B: 1 },
        got: { S: 1, C: 1 },
        expected: { S: 0, C: 1 },
        pass: false,
      },
    ]);
    expect(repaired.customSum).toBe(false);
    expect(repaired.calculator.map((row) => row.got)).toEqual([
      { S: 0, C: 0 },
      { S: 1, C: 0 },
      { S: 1, C: 0 },
      { S: 0, C: 1 },
    ]);
    expect(repaired.calculator.every((row) => row.pass)).toBe(true);
  });

  it("uses the earned half adder even if the stock repair was skipped", () => {
    const project = install("half");
    const hardware = consoleHardware(getProgress(), false, "en");
    expect(hardware.customSum).toBe(true);
    expect(hardware.calculator).toEqual(captureFrames(project, "half"));
    expect(hardware.calculator[3]).toMatchObject({ got: { S: 0, C: 1 }, pass: true });
  });

  it("captures clock edges in order without collapsing repeated inputs", () => {
    const frames = captureFrames(install("toggle"), "toggle");
    expect(frames.map((row) => [row.inputs.CLK, row.got.Q])).toEqual([
      [0, 0],
      [1, 1],
      [0, 1],
      [1, 0],
      [1, 1],
      [1, 0],
    ]);
    expect(frames.every((row) => row.pass)).toBe(true);
  });

  it("shows the CPU instruction and actual program counter for every recorded cycle", () => {
    const frames = captureFrames(install("breath"), "breath");
    expect(frames[0]).toMatchObject({
      inputs: { PC: 0, OP: expect.any(Number) },
      instruction: "LDI(7, R0)",
      got: { PC: 1 },
      expected: { PC: 1 },
    });
    expect(frames[1]).toMatchObject({ inputs: { PC: 1 }, instruction: "OUT(R0)" });
    expect(frames.every((row) => row.pass)).toBe(true);
  });

  it("tolerates missing projects, retired missions and progress without a circuit", () => {
    expect(installedBoard({}, "not")).toBeUndefined();
    expect(
      installedBoard({ not: { main: "lost", best: 1, circuits: {}, solvedAt: 100 } }, "not"),
    ).toBeUndefined();
    expect(captureFrames(undefined, "wire")).toEqual([]);
    expect(captureFrames(install("wire"), "unknown")).toEqual([]);
  });
});

describe("cartridge links", () => {
  it("preserves every tile of each built-in board", () => {
    for (const track of tracks) {
      const board = track.match(/.{9}/g)!;
      const encoded = packCartridge(board);
      expect(encoded).toMatch(/^[0-5]{45}$/);
      expect(unpackCartridge(encoded)).toEqual(board);
    }
  });
  it("rejects malformed data and a blocked board even with valid dimensions", () => {
    const blocked = ["@#*......", "##.......", ".........", ".........", "........."];
    expect(packCartridge(blocked)).toBeUndefined();
    expect(unpackCartridge("123000000220000000" + "0".repeat(27))).toBeUndefined();
    expect(packCartridge(["@.*"])).toBeUndefined();
    expect(unpackCartridge()).toBeUndefined();
    expect(unpackCartridge("5".repeat(44))).toBeUndefined();
    expect(unpackCartridge("6".repeat(45))).toBeUndefined();
    expect(unpackCartridge("0".repeat(45))).toBeUndefined();
  });
});
