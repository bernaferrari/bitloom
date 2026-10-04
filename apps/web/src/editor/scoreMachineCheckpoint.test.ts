import { createEmptyProject } from "@signal-foundry/project-model";
import { describe, expect, it, vi } from "vitest";
import { recordScoreMachineCheckpoint } from "./scoreMachineCheckpoint";

function setup() {
  const project = createEmptyProject({ name: "My score" });
  const circuitId = project.activeCircuitId!;
  project.metadata = {
    experience: "play",
    playMachine: "score",
    playDirectionCircuitId: circuitId,
    missionId: "sf.counter4",
    [`playMission:${circuitId}`]: "sf.counter4",
    note: "Keep me",
  };
  const ports = {
    missionId: "sf.counter4",
    check: { ok: true },
    circuitId,
    project: () => project,
    canMutate: () => true,
    save: vi.fn(),
    publish: vi.fn(),
    onFailure: vi.fn(),
  };
  return { project, ports };
}

describe("Score Machine tested checkpoints", () => {
  it("saves the actual circuit snapshot and checkpoint before publishing progress", () => {
    const { project, ports } = setup();
    const events: string[] = [];
    ports.save.mockImplementation(() => events.push("save"));
    ports.publish.mockImplementation(() => events.push("publish"));
    expect(recordScoreMachineCheckpoint(ports)).toBe(true);
    const saved = ports.save.mock.calls[0]![0];
    expect(saved.circuitDocuments).toBe(project.circuitDocuments);
    expect(saved.metadata).toMatchObject({
      note: "Keep me",
      playScoreCompleted: '["sf.counter4"]',
    });
    expect(project.metadata.playScoreCompleted).toBeUndefined();
    expect(events).toEqual(["save", "publish"]);
  });
  it("does not turn a failed, unrelated, or read-only check into earned progress", () => {
    const { project, ports } = setup();
    expect(recordScoreMachineCheckpoint({ ...ports, check: { ok: false } })).toBe(false);
    expect(recordScoreMachineCheckpoint({ ...ports, check: undefined })).toBe(false);
    expect(recordScoreMachineCheckpoint({ ...ports, missionId: "sf.score-controls" })).toBe(false);
    expect(recordScoreMachineCheckpoint({ ...ports, canMutate: () => false })).toBe(false);
    project.metadata.experience = "studio";
    expect(recordScoreMachineCheckpoint(ports)).toBe(false);
    expect(ports.save).not.toHaveBeenCalled();
    expect(ports.publish).not.toHaveBeenCalled();
  });
  it("does not publish unsaved progress and allows the same check to retry", () => {
    const { ports } = setup();
    ports.save.mockImplementationOnce(() => {
      throw new Error("Storage full");
    });
    expect(recordScoreMachineCheckpoint(ports)).toBe(false);
    expect(ports.publish).not.toHaveBeenCalled();
    expect(ports.onFailure).toHaveBeenCalledOnce();
    expect(recordScoreMachineCheckpoint(ports)).toBe(true);
    expect(ports.publish).toHaveBeenCalledOnce();
  });
  it("keeps an earned checkpoint idempotent without changing the user's sheets", () => {
    const { project, ports } = setup();
    project.metadata.playScoreCompleted = '["sf.counter4"]';
    expect(recordScoreMachineCheckpoint(ports)).toBe(true);
    expect(ports.save).not.toHaveBeenCalled();
    expect(ports.publish).not.toHaveBeenCalled();
  });
  it("adopts a legacy visual machine only after its actual owned stage passes", () => {
    const { project, ports } = setup();
    delete project.metadata.playMachine;
    project.metadata.playDirection = "visual";
    delete project.metadata[`playMission:${ports.circuitId}`];
    expect(recordScoreMachineCheckpoint({ ...ports, check: { ok: false } })).toBe(false);
    expect(recordScoreMachineCheckpoint({ ...ports, circuitId: "unrelated" })).toBe(false);
    expect(recordScoreMachineCheckpoint(ports)).toBe(true);
    expect(ports.save.mock.calls[0]![0].metadata).toMatchObject({
      playMachine: "score",
      playScoreCompleted: '["sf.counter4"]',
      [`playMission:${ports.circuitId}`]: "sf.counter4",
    });
  });
});
