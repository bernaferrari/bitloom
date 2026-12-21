import { moveRun, startRun } from "./pixelRun";
// @vitest-environment jsdom
import { afterEach, describe, expect, it } from "vitest";
import { getProgress, saveProgress } from "../state/storage";
import { installedBoard } from "./consoleHardware";
import { demoProgram, runConsoleProgram, recordMoves } from "./consoleProgram";
import { levelById } from "./levels";
import { buildLevelProject } from "./runner";
import { placeReference } from "./solutions";

function savedCpu() {
  const level = levelById("minibeta")!;
  const project = buildLevelProject(level);
  const board = project.circuits[project.main]!;
  const ref = placeReference(level, board, project, "full", "player_");
  board.parts.push(...ref.parts);
  board.wires.push(...ref.wires);
  saveProgress(level.id, {
    best: board.parts.length,
    main: project.main,
    circuits: project.circuits,
    solvedAt: 100,
  });
  return installedBoard(getProgress(), level.id)!;
}

afterEach(() => localStorage.clear());

describe.each(["reference", "saved chip"])("console controls on the %s CPU", (mode) => {
  const execute = (source: string) =>
    runConsoleProgram(source, mode === "reference" ? undefined : savedCpu());
  it("traces every instruction while moving right and then down", () => {
    expect(execute(demoProgram)).toEqual({
      steps: [
        { pc: 0, instruction: "LDI(1, R0)" },
        { pc: 1, instruction: "OUT(R0)", output: 1 },
        { pc: 2, instruction: "LDI(2, R0)" },
        { pc: 3, instruction: "OUT(R0)", output: 2 },
        { pc: 4, instruction: "HALT()" },
      ],
    });
  });
  it("replays the inverter board in assembly with the same control sequence", () => {
    const run = ["a", "right", "down", "a", "left"].reduce(
      (run, key) => moveRun(run, key),
      startRun(3),
    );
    expect(run.bolts).toHaveLength(0);
    const clip = recordMoves(run)!;
    expect(clip.board).toBe(3);
    const trace = execute(clip.source);
    expect(trace.error).toBeUndefined();
    expect(trace.steps.flatMap((s) => s.output ?? [])).toEqual([4, 1, 2, 4, 3]);
  });
  it("preserves zero, flip and undo, and follows a computed branch", () => {
    const program = `LDI(5,R0)
   repeat: OUT(R0)
   ADDC(R0,-1,R0)
   BNE(R0,repeat)
   OUT(R0)
   HALT()`;
    const trace = execute(program);
    expect(trace.error).toBeUndefined();
    expect(trace.steps.filter((s) => s.output !== undefined).map((s) => s.output)).toEqual([
      5, 4, 3, 2, 1, 0,
    ]);
  });
  it("rejects an invalid output without applying earlier valid moves", () => {
    const trace = execute("OUT(R3)\nLDI(6,R0)\nOUT(R0)\nHALT()");
    expect(trace.error).toMatch(/Line 3.*OUT sent 6/);
    expect(trace.steps).toEqual([]);
  });
  it("reports unavailable inputs including a computed read of the input address", () => {
    expect(execute("IN(R0)\nHALT()").error).toMatch(/Line 1.*IN/);
    expect(execute("LDI(250,R1)\nLD(R1,4,R0)\nHALT()").error).toMatch(/Line 2.*IN/);
  });
  it("stops loops after 128 cycles and accepts a HALT on the final cycle", () => {
    expect(execute("start: LDI(0,R0)\nBR(start)").error).toContain("128");
    expect(execute("LDI(0,R0)\n".repeat(127) + "HALT()").steps).toHaveLength(128);
  });
});
it("returns the assembler's source line and a useful empty program error", () => {
  expect(runConsoleProgram("// hello\nLDI(3, R9)").error).toMatch(/Line 2.*register/);
  expect(runConsoleProgram(" | comment only").error).toContain("instruction");
});
it("reports a damaged CPU instead of silently simulating the same program in software", () => {
  const cpu = savedCpu();
  cpu.circuits[cpu.main]!.wires = [];
  const result = runConsoleProgram(demoProgram, cpu);
  expect(result.error).toMatch(/PC/);
  expect(result.steps).toEqual([]);
});

it("never exports a partial replay when a run exceeds the trace budget", () => {
  let run = startRun();
  expect(recordMoves(run)).toBeUndefined();
  for (let i = 0; i < 63; i++) run = moveRun(run, "a");
  expect(runConsoleProgram(recordMoves(run)!.source).steps).toHaveLength(127);
  expect(recordMoves(moveRun(run, "a"))).toBeUndefined();
});
