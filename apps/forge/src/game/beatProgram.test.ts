import { expect, it } from "vitest";
import { runBeat, packSteps, unpackSteps, effects, drumScore, asStudio } from "./beatProgram";
import { playPatch, checks } from "./logicLoops";
import { levelById } from "./levels";
import { buildLevelProject } from "./runner";
import { placeReference } from "./solutions";

it("round trips all twelve mixes through generated assembly and back into editable tracks", () => {
  for (const { goal } of checks) {
    expect(unpackSteps(packSteps(goal))).toEqual(goal);
    const result = runBeat(drumScore(goal), goal);
    expect(result.ok && result.masks).toEqual(goal);
    expect(asStudio(goal, 108).tracks.map((p) => playPatch(p))).toEqual(goal);
  }
});
it("plays every effect on a real Mini-Beta and agrees with the reference", () => {
  const level = levelById("minibeta")!;
  const cpu = buildLevelProject(level);
  const main = cpu.circuits[cpu.main]!;
  const parts = placeReference(level, main, cpu, "full", "player_");
  main.parts.push(...parts.parts);
  main.wires.push(...parts.wires);
  const input = checks[0]!.goal;
  for (const src of [...effects, drumScore(input)]) {
    const reference = runBeat(src, input);
    const actual = runBeat(src, input, cpu);
    expect(actual).toMatchObject({ ok: true });
    expect(actual.ok && actual.masks).toEqual(reference.ok && reference.masks);
  }
  const hat = runBeat(effects[1]!, input);
  expect(hat.ok && hat.masks[2]).toBe(input[2]! ^ 65535);
});
it("rejects incomplete and runaway programs, missing inputs, invalid words and notes outside the kit", () => {
  for (const [source, reason] of [
    ["HALT()", "count"],
    ["NOPE()", "syntax"],
    ["LDI(9,R0)\nOUT(R0)", "range"],
    ["loop: IN(R0)\nBR(loop)", "inputs"],
    ["loop: LDI(3,R1)\nBR(loop)", "halt"],
  ] as const)
    expect(runBeat(source, [0, 0, 0])).toMatchObject({ ok: false, reason });
});
