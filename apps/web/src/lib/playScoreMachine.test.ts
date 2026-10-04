import { describe, expect, it } from "vitest";
import { createEmptyProject } from "@signal-foundry/project-model";
import { checkMission, missionById } from "./missions";
import { markScoreMachineStageComplete, scoreControlsMission, scoreMachineProgress, scoreMachineResume, scoreMachineStage } from "./playScoreMachine";

import { scoreMachineCircuit, type ScoreMachineCircuitFault } from "./testing/scoreMachineCircuit";

const controlledCounter = (fault: ScoreMachineCircuitFault = "none") => scoreMachineCircuit("controls", fault);

describe("Score Machine behavior", () => {
  it("makes the original counter prove 15, wrap, and both phases", () => {
    const f = scoreMachineCircuit("counter");
    const mission = missionById("sf.counter4")!;
    const result = checkMission(mission, f.components, f.wires);
    expect(result.ok, result.message).toBe(true);
    expect(result.passed).toBe(33);
    expect(result.rows[30]?.actual).toEqual({ Q0: "1", Q1: "1", Q2: "1", Q3: "1" });
    expect(result.rows[31]?.actual).toEqual({ Q0: "0", Q1: "0", Q2: "0", Q3: "0" });
    expect(missionById("sf.counter-display")?.continuation).toBeUndefined();
  });
  it("accepts a real synchronous enable/reset counter and tests every display bit", () => {
    const f = controlledCounter();
    const result = checkMission(scoreControlsMission(), f.components, f.wires);
    expect(result.ok, result.message).toBe(true);
    expect(result.passed).toBe(result.total);
    expect(result.rows.some((row) => row.in.EN === "0" && row.in.RESET === "1" && Object.values(row.actual).every((bit) => bit === "0"))).toBe(true);
    expect(result.rows.some((row) => ["H0", "H1", "H2", "H3"].every((bit) => row.actual[bit] === "1"))).toBe(true);
  });
  it("accepts the standalone display fixture used by the browser proof", () => {
    const f = scoreMachineCircuit("display");
    const result = checkMission(missionById("sf.counter-display")!, f.components, f.wires);
    expect(result.ok, result.message).toBe(true);
    expect(result.passed).toBe(33);
  });
  it.each(["free-running", "gated-clock", "reset-ignored", "pause-clears", "reset-needs-enable", "fake"] as const)("rejects %s behavior", (fault) => {
    const f = controlledCounter(fault);
    expect(checkMission(scoreControlsMission(), f.components, f.wires).ok).toBe(false);
  });
  it.each([0, 1, 2, 3])("rejects a disconnected display bit %i", (bit) => {
    const f = controlledCounter();
    const wires = f.wires.filter((wire) => !(wire.points.at(-2) === 800 && wire.points.at(-1) === 238 - 10 * bit));
    const result = checkMission(scoreControlsMission(), f.components, wires);
    expect(result.ok).toBe(false);
    expect(result.rows.some((row) => row.actual[`H${bit}`] !== row.expected[`H${bit}`])).toBe(true);
  });
});

describe("Score Machine history", () => {
  it("counts only explicit valid clears and records each stage once", () => {
    let metadata = { playMachine: "score", missionId: "sf.counter4", playScoreCompleted: '["unknown","sf.counter4","sf.counter4"]' };
    metadata = { ...metadata, ...markScoreMachineStageComplete(metadata, "sf.counter4") };
    expect(scoreMachineProgress(metadata)?.completed).toBe(1);
    expect(scoreMachineProgress(metadata)?.finished).toBe(false);
    expect(scoreMachineProgress({ ...metadata, playScoreCompleted: "broken" })?.completed).toBe(0);
    expect(scoreMachineProgress({ ...metadata, playMachine: "other" })).toBeNull();
  });
  it("resumes the highest real unfinished sheet instead of the revisited active sheet", () => {
    const project = createEmptyProject({ name: "Score" });
    const counter = project.circuits[0]!.id;
    const display = "my-display";
    const metadata = { playMachine: "score", missionId: "sf.counter4", playDirectionCircuitId: counter, playCounterDisplayCircuitId: display, playScoreControlsCircuitId: "missing", [`playMission:${counter}`]: "sf.counter4", [`playMission:${display}`]: "sf.counter-display", playScoreCompleted: '["sf.counter4"]' };
    const documents = { ...project.circuitDocuments, [display]: { ...project.circuitDocuments[counter]!, name: "Display" } };
    expect(scoreMachineResume({ metadata, circuitDocuments: documents })?.circuitId).toBe(display);
    expect(scoreMachineProgress(metadata, counter)?.stage).toBe(scoreMachineStage("sf.counter4"));
    expect(scoreMachineProgress(metadata, display)?.completed).toBe(1);
    expect(scoreMachineProgress(metadata, "missing")).toBeNull();
    expect(scoreMachineResume({ metadata: { ...metadata, playScoreCompleted: '["sf.counter4","sf.counter-display","sf.score-controls"]' }, circuitDocuments: documents })?.finished).toBe(true);
  });
});
