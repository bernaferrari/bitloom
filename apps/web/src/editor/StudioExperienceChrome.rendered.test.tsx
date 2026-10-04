import { createCircuitId } from "@signal-foundry/core";
import { createEmptyProject, type ProjectDocument } from "@signal-foundry/project-model";
import { createSignal } from "solid-js";
import { afterEach, describe, expect, it, vi } from "vitest";
import type { MissionCheck } from "../lib/missions";
import {
  markScoreMachineStageComplete,
  SCORE_MACHINE_STAGES,
  scoreMachineMission,
  type ScoreMachineMissionId,
} from "../lib/playScoreMachine";
import { renderSolid, type RenderedSolid } from "../test/renderSolid";
import { StudioExperienceChrome } from "./StudioExperienceChrome";

function scoreProject(currentMissionId: ScoreMachineMissionId) {
  const project = createEmptyProject({ name: "My score" });
  const count = currentMissionId === "sf.score-controls" ? 3 : 2;
  const ids = [project.circuits[0]!.id, createCircuitId(), createCircuitId()];
  const names = ["My counter", "Readable score", "Game controls"];
  let metadata: ProjectDocument["metadata"] = {
    experience: "play",
    playMachine: "score",
    playDirection: "visual",
    missionId: currentMissionId,
  };
  const circuits = ids.slice(0, count).map((id, index) => ({ id, name: names[index]! }));
  for (const [index, stage] of SCORE_MACHINE_STAGES.entries()) {
    if (index >= count) continue;
    const id = ids[index]!;
    metadata[stage.circuitMetadataKey] = id;
    metadata[`playMission:${id}`] = stage.missionId;
    metadata = markScoreMachineStageComplete(metadata, stage.missionId);
  }
  return {
    project: {
      ...project,
      metadata,
      circuits,
      circuitDocuments: Object.fromEntries(
        circuits.map((circuit) => [circuit.id, { ...circuit, components: [], wires: [] }]),
      ),
    } satisfies ProjectDocument,
    circuit: circuits[count - 1]!,
  };
}

function missionCheck(ok: boolean): MissionCheck {
  return { ok, missingInputs: [], missingOutputs: [], rows: [], passed: ok ? 1 : 0, total: 1 };
}

describe("StudioExperienceChrome", () => {
  let rendered: RenderedSolid | undefined;
  afterEach(() => rendered?.dispose());

  it("continues the passing display through mission progression and hides it after an edit", () => {
    const { project, circuit } = scoreProject("sf.counter-display");
    const [activeMission] = createSignal(scoreMachineMission("sf.counter-display")!);
    const [check, setCheck] = createSignal<MissionCheck | null>(missionCheck(true));
    const goNextMission = vi.fn();
    const runMissionCheck = vi.fn();
    const onSelectCircuit = vi.fn();
    rendered = renderSolid(() => (
      <StudioExperienceChrome
        project={project}
        shell={{
          props: { project, circuitId: circuit.id, circuitName: circuit.name, onSelectCircuit },
          localeId: () => "en",
          choosePlayDirection: vi.fn(async () => {}),
          setInspectorTab: vi.fn(),
          setRightPanelOpen: vi.fn(),
          activeMission,
          missionCheck: check,
          goNextMission,
          runMissionCheck,
        }}
      />
    ));
    const testGoal = rendered.container.querySelector<HTMLButtonElement>(
      "[data-play-machine-test]",
    )!;
    expect(testGoal.textContent).toBe("Test goal");
    expect(testGoal.closest("details")).toBeNull();
    testGoal.click();
    expect(runMissionCheck).toHaveBeenCalledOnce();
    const journey = rendered.container.querySelector<HTMLDetailsElement>(
      "[data-play-machine-journey]",
    )!;
    journey.open = true;
    const continueButton = journey.querySelector<HTMLButtonElement>(
      "[data-play-machine-continue]",
    )!;
    expect(continueButton.textContent).toBe("Continue: Take control");
    continueButton.focus();
    continueButton.click();
    expect(goNextMission).toHaveBeenCalledExactlyOnceWith();
    expect(onSelectCircuit).not.toHaveBeenCalled();
    expect(journey.open).toBe(false);
    expect(document.activeElement).toBe(journey.querySelector("summary"));

    setCheck(missionCheck(false));
    journey.open = true;
    expect(journey.querySelector("[data-play-machine-continue]")).toBeNull();
    const currentStage = journey.querySelector<HTMLElement>(
      '[data-play-machine-stage="sf.counter-display"]',
    )!;
    expect(currentStage.dataset.stageState).toBe("current");
    expect(currentStage.textContent).toContain("Check again after changes");
    expect(goNextMission).toHaveBeenCalledOnce();
  });

  it("offers no lesson continuation for a passing terminal controls build", () => {
    const { project, circuit } = scoreProject("sf.score-controls");
    const goNextMission = vi.fn();
    rendered = renderSolid(() => (
      <StudioExperienceChrome
        project={project}
        shell={{
          props: {
            project,
            circuitId: circuit.id,
            circuitName: circuit.name,
            onSelectCircuit: vi.fn(),
          },
          localeId: () => "en",
          choosePlayDirection: vi.fn(async () => {}),
          setInspectorTab: vi.fn(),
          setRightPanelOpen: vi.fn(),
          activeMission: () => scoreMachineMission("sf.score-controls")!,
          missionCheck: () => missionCheck(true),
          goNextMission,
          runMissionCheck: vi.fn(),
        }}
      />
    ));
    const journey = rendered.container.querySelector<HTMLDetailsElement>(
      "[data-play-machine-journey]",
    )!;
    journey.open = true;
    expect(journey.querySelector("[data-play-machine-continue]")).toBeNull();
    expect(
      journey.querySelector<HTMLElement>('[data-play-machine-stage="sf.score-controls"]')?.dataset
        .stageState,
    ).toBe("passing");
    expect(journey.querySelector("[data-play-machine-next]")?.textContent).toContain(
      "All three builds tested",
    );
    expect(goNextMission).not.toHaveBeenCalled();
  });
});
