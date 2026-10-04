import { createCircuitId } from "@signal-foundry/core";
import { createEmptyProject, type ProjectDocument } from "@signal-foundry/project-model";
import { createSignal } from "solid-js";
import { afterEach, describe, expect, it, vi } from "vitest";
import {
  markScoreMachineStageComplete,
  SCORE_MACHINE_STAGES,
  type ScoreMachineMissionId,
} from "../lib/playScoreMachine";
import { renderSolid, type RenderedSolid } from "../test/renderSolid";
import { PlayMachineJourney } from "./PlayMachineJourney";

function scoreProject(count = 1, tested: readonly ScoreMachineMissionId[] = []) {
  const project = createEmptyProject({ name: "My score" });
  const ids = [project.circuits[0]!.id, createCircuitId(), createCircuitId()];
  const metadata: Record<string, string> = {
    experience: "play",
    playMachine: "score",
    playDirection: "visual",
    missionId: "sf.counter4",
  };
  for (const [index, stage] of SCORE_MACHINE_STAGES.entries()) {
    if (index >= count) continue;
    const id = ids[index]!;
    metadata[stage.circuitMetadataKey] = id;
    metadata[`playMission:${id}`] = stage.missionId;
  }
  const names = ["My counter", "Readable score", "Game controls"];
  const circuits = ids.slice(0, count).map((id, index) => ({ id, name: names[index]! }));
  const documents = Object.fromEntries(
    circuits.map((circuit) => [
      circuit.id,
      {
        ...circuit,
        components: [],
        wires: [],
      },
    ]),
  );
  let nextMetadata = metadata;
  for (const missionId of tested)
    nextMetadata = { ...markScoreMachineStageComplete(nextMetadata, missionId) };
  return {
    project: {
      ...project,
      metadata: nextMetadata,
      circuits,
      circuitDocuments: documents,
    } satisfies ProjectDocument,
    ids,
  };
}

describe("PlayMachineJourney", () => {
  let rendered: RenderedSolid | undefined;
  afterEach(() => rendered?.dispose());
  const stage = (id: ScoreMachineMissionId) =>
    rendered!.container.querySelector<HTMLElement>(`[data-play-machine-stage="${id}"]`)!;

  it("starts at the real counter objective with no pretend future-sheet controls", () => {
    const { project, ids } = scoreProject();
    rendered = renderSolid(() => (
      <PlayMachineJourney
        project={project}
        circuitId={ids[0]}
        locale="en"
        onSelectCircuit={vi.fn()}
      />
    ));
    const summary = rendered.container.querySelector("summary")!;
    expect(summary.textContent).toContain("1/3 · Build the counter");
    expect(stage("sf.counter4").getAttribute("aria-current")).toBe("step");
    expect(stage("sf.counter-display").dataset.stageState).toBe("ahead");
    expect(stage("sf.score-controls").dataset.stageState).toBe("ahead");
    expect(rendered.container.querySelectorAll("button")).toHaveLength(0);
    expect(rendered.container.querySelector("[data-play-machine-next]")?.textContent).toContain(
      "Count 0–15",
    );
    expect(stage("sf.counter4").textContent).toContain("Saved as My counter");
    summary.dispatchEvent(new MouseEvent("click", { bubbles: true }));
    expect(rendered.container.querySelector<HTMLDetailsElement>("details")?.open).toBe(true);
  });

  it("revisits a project-owned tested build through its actual sheet ID", () => {
    const { project, ids } = scoreProject(2, ["sf.counter4"]);
    const select = vi.fn();
    rendered = renderSolid(() => (
      <PlayMachineJourney
        project={project}
        circuitId={ids[1]}
        locale="en"
        onSelectCircuit={select}
      />
    ));
    expect(rendered.container.querySelector("summary")?.textContent).toContain(
      "2/3 · Give it a display",
    );
    expect(stage("sf.counter4").dataset.stageState).toBe("tested");
    expect(stage("sf.counter-display").dataset.stageState).toBe("current");
    expect(rendered.container.querySelector("[data-play-machine-next]")?.textContent).toContain(
      "Connect Q3–Q0",
    );
    const details = rendered.container.querySelector<HTMLDetailsElement>("details")!;
    details.open = true;
    const revisit = rendered.container.querySelector<HTMLButtonElement>(
      '[data-play-machine-open="sf.counter4"]',
    )!;
    expect(revisit.textContent).toBe("Revisit build");
    expect(revisit.getAttribute("aria-label")).toBe("Open Build the counter: My counter");
    revisit.click();
    expect(select).toHaveBeenCalledExactlyOnceWith(ids[0]);
    expect(details.open).toBe(false);
    expect(document.activeElement).toBe(details.querySelector("summary"));
  });

  it("separates past test history from the live check and advances the objective reactively", () => {
    const { project, ids } = scoreProject(2, ["sf.counter4"]);
    const [check, setCheck] = createSignal({ id: "sf.counter4", ok: true });
    rendered = renderSolid(() => (
      <PlayMachineJourney
        project={project}
        circuitId={ids[1]}
        locale="en"
        activeMissionId={check().id}
        activeMissionPassed={check().ok}
      />
    ));
    expect(stage("sf.counter-display").dataset.stageState).toBe("current");
    expect(stage("sf.counter4").dataset.stageState).toBe("tested");
    setCheck({ id: "sf.counter-display", ok: true });
    expect(stage("sf.counter-display").dataset.stageState).toBe("passing");
    expect(stage("sf.counter-display").textContent).toContain("Passing now");
    expect(rendered.container.querySelector("[data-play-machine-next]")?.textContent).toContain(
      "EN pauses and resumes",
    );
    setCheck({ id: "sf.counter-display", ok: false });
    expect(stage("sf.counter-display").dataset.stageState).toBe("current");
    expect(rendered.container.querySelector("[data-play-machine-next]")?.textContent).toContain(
      "Connect Q3–Q0",
    );
  });

  it("keeps historical completion honest when an edited build has no passing live check", () => {
    const { project, ids } = scoreProject(3, [
      "sf.counter4",
      "sf.counter-display",
      "sf.score-controls",
    ]);
    rendered = renderSolid(() => (
      <PlayMachineJourney
        project={project}
        circuitId={ids[2]}
        locale="en"
        activeMissionId="sf.score-controls"
        activeMissionPassed={false}
      />
    ));
    expect(stage("sf.score-controls").dataset.stageState).toBe("current");
    expect(stage("sf.score-controls").textContent).toContain("Check again after changes");
    expect(rendered.container.querySelector('[data-stage-state="passing"]')).toBeNull();
    expect(rendered.container.querySelector("[data-play-machine-next]")?.textContent).toContain(
      "All three builds tested",
    );
  });

  it.each([
    ["sf.counter4", 0, "sf.counter-display", "Give it a display"],
    ["sf.counter-display", 1, "sf.score-controls", "Take control"],
  ] as const)(
    "continues a passing %s through the guarded launcher after review is dismissed",
    (missionId, index, nextMissionId, title) => {
      const { project, ids } = scoreProject(3, ["sf.counter4", "sf.counter-display"]);
      const continueMachine = vi.fn();
      const select = vi.fn();
      rendered = renderSolid(() => (
        <PlayMachineJourney
          project={project}
          circuitId={ids[index]}
          locale="en"
          activeMissionId={missionId}
          activeMissionPassed={true}
          onContinue={continueMachine}
          onSelectCircuit={select}
        />
      ));
      const details = rendered.container.querySelector<HTMLDetailsElement>("details")!;
      details.open = true;
      const action = details.querySelector<HTMLButtonElement>("[data-play-machine-continue]")!;
      expect(action?.textContent).toBe(`Continue: ${title}`);
      expect(action.dataset.playMachineContinue).toBe(nextMissionId);
      action.focus();
      action.click();
      expect(continueMachine).toHaveBeenCalledExactlyOnceWith();
      expect(select).not.toHaveBeenCalled();
      expect(details.open).toBe(false);
      expect(document.activeElement).toBe(details.querySelector("summary"));
    },
  );

  it("requires a passing live check even when the display was tested in the past", () => {
    const { project, ids } = scoreProject(2, ["sf.counter4", "sf.counter-display"]);
    const [passed, setPassed] = createSignal(false);
    const continueMachine = vi.fn();
    rendered = renderSolid(() => (
      <PlayMachineJourney
        project={project}
        circuitId={ids[1]}
        locale="en"
        activeMissionId="sf.counter-display"
        activeMissionPassed={passed()}
        onContinue={continueMachine}
      />
    ));
    expect(rendered.container.querySelector("[data-play-machine-continue]")).toBeNull();
    expect(stage("sf.counter-display").textContent).toContain("Check again after changes");
    setPassed(true);
    const action = rendered.container.querySelector<HTMLButtonElement>(
      "[data-play-machine-continue]",
    )!;
    expect(action).not.toBeNull();
    setPassed(false);
    expect(rendered.container.querySelector("[data-play-machine-continue]")).toBeNull();
    action.click();
    expect(continueMachine).not.toHaveBeenCalled();
  });

  it("keeps a passing final controls build open without a fake next stage", () => {
    const { project, ids } = scoreProject(3, [
      "sf.counter4",
      "sf.counter-display",
      "sf.score-controls",
    ]);
    rendered = renderSolid(() => (
      <PlayMachineJourney
        project={project}
        circuitId={ids[2]}
        locale="en"
        activeMissionId="sf.score-controls"
        activeMissionPassed={true}
        onContinue={vi.fn()}
      />
    ));
    expect(stage("sf.score-controls").dataset.stageState).toBe("passing");
    expect(rendered.container.querySelector("[data-play-machine-continue]")).toBeNull();
    expect(rendered.container.querySelector("[data-play-machine-next]")?.textContent).toContain(
      "All three builds tested",
    );
  });

  it("does not expose deleted sheets or award them a tested stage", () => {
    const { project, ids } = scoreProject(3, [
      "sf.counter4",
      "sf.counter-display",
      "sf.score-controls",
    ]);
    const broken: ProjectDocument = {
      ...project,
      circuitDocuments: { [ids[0]!]: project.circuitDocuments[ids[0]!]! },
    };
    rendered = renderSolid(() => (
      <PlayMachineJourney
        project={broken}
        circuitId={ids[0]}
        locale="en"
        onSelectCircuit={vi.fn()}
      />
    ));
    expect(stage("sf.counter-display").dataset.stageState).toBe("ahead");
    expect(stage("sf.score-controls").dataset.stageState).toBe("ahead");
    expect(rendered.container.querySelectorAll("button")).toHaveLength(0);
    expect(rendered.container.querySelector("[data-play-machine-next]")?.textContent).toContain(
      "Connect Q3–Q0",
    );
  });

  it("keeps the machine path available while inspecting another sheet without calling it current", () => {
    const { project, ids } = scoreProject(2, ["sf.counter4"]);
    const select = vi.fn();
    rendered = renderSolid(() => (
      <PlayMachineJourney
        project={project}
        circuitId="custom-chip-sheet"
        locale="en"
        onSelectCircuit={select}
      />
    ));
    expect(rendered.container.querySelector("summary")?.textContent).toContain(
      "2/3 · Give it a display",
    );
    expect(rendered.container.querySelector('[aria-current="step"]')).toBeNull();
    expect(stage("sf.counter-display").dataset.stageState).toBe("saved");
    stage("sf.counter-display").querySelector<HTMLButtonElement>("button")?.click();
    expect(select).toHaveBeenCalledExactlyOnceWith(ids[1]);
  });

  it("dismisses with Escape and outside pointer without trapping keyboard focus", () => {
    const { project, ids } = scoreProject(2, ["sf.counter4"]);
    rendered = renderSolid(() => (
      <PlayMachineJourney
        project={project}
        circuitId={ids[1]}
        locale="en"
        onSelectCircuit={vi.fn()}
      />
    ));
    const details = rendered.container.querySelector<HTMLDetailsElement>("details")!;
    details.open = true;
    const revisit = details.querySelector<HTMLButtonElement>("button")!;
    revisit.focus();
    revisit.dispatchEvent(
      new KeyboardEvent("keydown", { key: "Escape", bubbles: true, cancelable: true }),
    );
    expect(details.open).toBe(false);
    expect(document.activeElement).toBe(details.querySelector("summary"));
    details.open = true;
    document.body.dispatchEvent(new PointerEvent("pointerdown", { bubbles: true }));
    expect(details.open).toBe(false);
  });

  it("localizes the path, purpose, saved names, and revisit controls", () => {
    const { project, ids } = scoreProject(2, ["sf.counter4"]);
    rendered = renderSolid(() => (
      <PlayMachineJourney
        project={project}
        circuitId={ids[1]}
        locale="pt-BR"
        onSelectCircuit={vi.fn()}
      />
    ));
    expect(rendered.container.querySelector("summary")?.textContent).toContain(
      "Máquina de placar2/3 · Adicione um display",
    );
    expect(stage("sf.counter-display").textContent).toContain("Conecte Q3–Q0 a D3–D0");
    expect(stage("sf.counter4").querySelector("button")?.textContent).toBe("Revisitar construção");
  });
});
