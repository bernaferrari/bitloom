// @vitest-environment jsdom
import { afterEach, describe, expect, it } from "vitest";
import { getProgress, saveProgress } from "../state/storage";
import { installedBoard } from "./consoleHardware";
import { levelById } from "./levels";
import { buildLevelProject } from "./runner";
import { placeReference } from "./solutions";
import { isPlayable, shortestRoute, startRun } from "./pixelRun";
import { campaignLength, crewMissions, runCrew, crewSuites, testCrew } from "./signalCrew";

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
const solutions: Record<string, string> = {
  first: "LDI(1, R0)\nOUT(R0)",
  read: "IN(R0)\nOUT(R0)",
  mirror: "IN(R0)\nLDI(2,R1)\nXOR(R0,R1,R0)\nOUT(R0)",
  turn: "IN(R0)\nADDC(R0,1,R0)\nANDC(R0,3,R0)\nOUT(R0)",
  loop: "LDI(4,R1)\nloop: IN(R0)\nOUT(R0)\nADDC(R1,-1,R1)\nBNE(R1,loop)",
  switch: "IN(R1)\nBNE(R1,move)\nLDI(4,R0)\nOUT(R0)\nmove: IN(R0)\nOUT(R0)",
  spin: "IN(R1)\nIN(R0)\nloop: OUT(R0)\nADDC(R0,1,R0)\nANDC(R0,3,R0)\nADDC(R1,-1,R1)\nBNE(R1,loop)",
  stop: "loop: IN(R0)\nADDC(R0,1,R1)\nBEQ(R1,done)\nOUT(R0)\nBR(loop)\ndone: HALT()",
  unpack:
    "IN(R0)\nLDI(4,R1)\nloop: ANDC(R0,3,R2)\nOUT(R2)\nLDI(2,R2)\nSHR(R0,R2,R0)\nADDC(R1,-1,R1)\nBNE(R1,loop)",
  rewind:
    "IN(R0)\npush: IN(R1)\nST(R1,0,R2)\nADDC(R2,1,R2)\nADDC(R0,-1,R0)\nBNE(R0,push)\npop: ADDC(R2,-1,R2)\nLD(R2,0,R1)\nOUT(R1)\nBNE(R2,pop)",
  vault:
    "push: IN(R0)\nADDC(R0,1,R1)\nBEQ(R1,pop)\nST(R0,0,R2)\nADDC(R2,1,R2)\nBR(push)\npop: ADDC(R2,-1,R2)\nLD(R2,0,R0)\nANDC(R0,4,R1)\nBEQ(R1,move)\nOUT(R1)\nmove: ANDC(R0,3,R0)\nOUT(R0)\nBNE(R2,pop)",
  night:
    "loop: IN(R0)\nADDC(R0,1,R1)\nBEQ(R1,done)\nANDC(R0,4,R1)\nBEQ(R1,move)\nOUT(R1)\nmove: ANDC(R0,3,R0)\nOUT(R0)\nBR(loop)\ndone: HALT()",
};
describe.each(crewMissions)("Signal Crew $id", (mission) => {
  it("has three playable boards, an incomplete starter and an attainable star", () => {
    expect(mission.boards).toHaveLength(3);
    for (const board of mission.boards) expect(isPlayable(board.map.match(/.{9}/g)!)).toBe(true);
    expect(runCrew(mission, mission.starter).passed).toBe(false);
    const run = runCrew(mission, solutions[mission.id]!);
    expect(run.passed).toBe(true);
    expect(run.size).toBeLessThanOrEqual(mission.target);
  });
  it("runs the same program on a saved CPU", () => {
    const source = solutions[mission.id]!;
    expect(runCrew(mission, source, savedCpu())).toEqual(runCrew(mission, source));
  });
});
it("retains the first bad instruction and respects every limit", () => {
  const mission = crewMissions[0]!;
  for (const [src, fault] of [
    ["IN(R0)", "starved"],
    ["LDI(9,R0)\nOUT(R0)", "invalid"],
    ["LDI(1,R0)\nOUT(R0)\nOUT(R0)", "limit"],
    ["loop: LDI(1,R0)\nBR(loop)", "cycles"],
  ] as const) {
    const result = runCrew(mission, src);
    expect(result.passed).toBe(false);
    for (const lane of result.lanes) expect(lane.at(-1)?.fault).toBe(fault);
  }
  expect(runCrew(mission, "| comment\nIN(R9)").error?.line).toBe(2);
  expect(runCrew(mission, "").cycles).toBe(0);
  const broken = savedCpu();
  broken.circuits[broken.main]!.wires = [];
  expect(runCrew(mission, solutions.first!, broken).lanes[0]!.at(-1)?.fault).toBe("cpu");
});

it("keeps every extra route visible, playable and solvable on Mini-Beta", () => {
  const chip = savedCpu();
  for (const [i, suite] of crewSuites.entries()) {
    const mission = crewMissions[i]!;
    const solution = solutions[mission.id]!;
    for (const group of suite)
      for (const board of group.boards) expect(isPlayable(board.map.match(/.{9}/g)!)).toBe(true);
    const result = testCrew(i, solution);
    expect(result.cleared).toBe(3 * suite.length);
    expect(result.passed).toBe(true);
    expect(testCrew(i, solution, chip)).toEqual(result);
  }
});
it("detects a program that only fits the three starting signals", () => {
  const source =
    "IN(R0)\nLDI(2,R1)\nCMPEQ(R0,R1,R1)\nADDC(R0,1,R0)\nADD(R0,R1,R0)\nANDC(R0,3,R0)\nOUT(R0)";
  const result = testCrew(3, source);
  expect(result.runs[0]!.passed).toBe(true);
  expect(result.firstMiss).toBe(1);
  expect(result.passed).toBe(false);
});
it("tests 144 non-duplicate boards within their respective missions", () => {
  expect(crewSuites.flat().flatMap((m) => m.boards)).toHaveLength(144);
  for (const suite of crewSuites) {
    const boards = suite.flatMap((group) => group.boards);
    expect(new Set(boards.map((b) => JSON.stringify(b))).size).toBe(boards.length);
  }
});

it("gives every mastery board unique inputs and exactly enough moves for an optimal solution", () => {
  for (const suite of crewSuites.slice(campaignLength)) {
    const boards = suite.flatMap((m) => m.boards);
    expect(suite[0]!.starter).toBe("");
    expect(new Set(boards.map((b) => b.inputs.join(","))).size).toBe(18);
    for (const { map, limit } of boards) {
      expect(shortestRoute(startRun(0, [map]), [map])).toHaveLength(limit);
    }
  }
});
