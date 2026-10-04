import { createCircuitId, createComponentId } from "@signal-foundry/core";
import { Route, Router } from "@solidjs/router";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { setLocale } from "../lib/i18n";
import { createAndSaveProject, listProjects, loadProject, saveProject } from "../lib/projectStore";
import { markWelcomeSeen } from "../lib/telemetry";
import { markScoreMachineStageComplete } from "../lib/playScoreMachine";
import { renderSolid, type RenderedSolid } from "../test/renderSolid";
import { HomePage } from "./HomePage";

let rendered: RenderedSolid | undefined;

function renderHome() {
  rendered = renderSolid(() => (
    <Router>
      <Route path="/" component={HomePage} />
      <Route path="/project/:id" component={() => <p data-test-opened-project>Project opened</p>} />
    </Router>
  ));
  return rendered.container;
}

function savedMachine(name = "My scoreboard", finished = false) {
  const project = createAndSaveProject(name);
  const counterId = project.activeCircuitId;
  const displayId = createCircuitId();
  const counter = {
    ...project.circuitDocuments[counterId]!,
    components: [
      {
        id: createComponentId(),
        typeId: "C-NOT",
        position: { x: 80, y: 160 },
        rotation: 0 as const,
        properties: { label: "Player's logic" },
      },
    ],
  };
  let metadata = markScoreMachineStageComplete(
    {
      ...project.metadata,
      experience: "play",
      playMachine: "score",
      playDirection: "visual",
      playDirectionCircuitId: counterId,
      playCounterDisplayCircuitId: displayId,
      [`playMission:${counterId}`]: "sf.counter4",
      [`playMission:${displayId}`]: "sf.counter-display",
    },
    "sf.counter4",
  );
  if (finished) {
    metadata = markScoreMachineStageComplete(metadata, "sf.counter-display");
    metadata = markScoreMachineStageComplete(metadata, "sf.score-controls");
  }
  const machine = {
    ...project,
    updatedAt: "2026-09-01T12:00:00.000Z",
    metadata,
    circuits: [...project.circuits, { id: displayId, name: "My visible score" }],
    circuitDocuments: {
      ...project.circuitDocuments,
      [counterId]: counter,
      [displayId]: { ...counter, id: displayId, name: "My visible score" },
    },
  };
  saveProject(machine);
  return { machine, displayId };
}

beforeEach(() => {
  localStorage.clear();
  sessionStorage.clear();
  history.replaceState(null, "", "/");
  setLocale("en");
  markWelcomeSeen();
  HTMLElement.prototype.scrollIntoView = () => undefined;
  vi.spyOn(window, "scrollTo").mockImplementation(() => undefined);
});

afterEach(() => {
  rendered?.dispose();
  rendered = undefined;
  vi.restoreAllMocks();
  setLocale("en");
});

describe("Home Score Machine journey", () => {
  it.each(["en", "pt-BR"] as const)(
    "starts a real counter challenge directly in %s without claiming any clear",
    async (locale) => {
      setLocale(locale);
      const container = renderHome();
      const challenge = container.querySelector<HTMLButtonElement>("[data-home-score-machine]");
      expect(challenge).not.toBeNull();
      expect(challenge?.getAttribute("aria-describedby")).toBe("home-score-challenge-hint");
      challenge?.click();
      await vi.waitFor(() =>
        expect(container.querySelector("[data-test-opened-project]")).not.toBeNull(),
      );
      const project = listProjects()[0]!;
      expect(listProjects()).toHaveLength(1);
      expect(project.metadata).toMatchObject({
        experience: "play",
        playMachine: "score",
        playDirection: "visual",
        workspaceMode: "mission",
        missionId: "sf.counter4",
        playDirectionCircuitId: project.activeCircuitId,
        [`playMission:${project.activeCircuitId}`]: "sf.counter4",
      });
      expect(project.metadata.playCampaign).toBeUndefined();
      expect(project.metadata.playScoreCompleted).toBeUndefined();
      expect(sessionStorage.getItem(`cs:seed:${project.id}`)).toBe("counter4");
      expect(sessionStorage.getItem(`cs:mission:${project.id}`)).toBe("sf.counter4");
      expect(sessionStorage.getItem(`cs:labHint:${project.id}`)).toBeNull();
      expect(sessionStorage.getItem(`cs:freePlay:${project.id}`)).toBeNull();
    },
  );

  it("preserves the direct challenge when a failed creation is retried", async () => {
    const container = renderHome();
    const write = vi.spyOn(localStorage, "setItem").mockImplementationOnce(() => {
      throw new Error("Storage temporarily unavailable");
    });
    container.querySelector<HTMLButtonElement>("[data-home-score-machine]")?.click();
    expect(container.textContent).toContain("Storage temporarily unavailable");
    expect(listProjects()).toHaveLength(0);
    write.mockRestore();
    container.querySelector<HTMLButtonElement>("[data-start-play]")?.click();
    await vi.waitFor(() =>
      expect(container.querySelector("[data-test-opened-project]")).not.toBeNull(),
    );
    expect(listProjects()[0]?.metadata).toMatchObject({
      playMachine: "score",
      missionId: "sf.counter4",
    });
    expect(listProjects()[0]?.metadata.playCampaign).toBeUndefined();
  });

  it("resumes the highest unfinished real sheet behind a newer Studio project without changing saved work or dates", async () => {
    const { machine, displayId } = savedMachine();
    const studio = createAndSaveProject("Newer professional work");
    saveProject({
      ...studio,
      updatedAt: "2026-10-01T12:00:00.000Z",
      metadata: { experience: "studio" },
    });
    for (const hint of ["seed", "mission", "freePlay", "labHint"]) {
      sessionStorage.setItem(`cs:${hint}:${machine.id}`, "stale hint");
    }
    const container = renderHome();
    const journey = container.querySelector("[data-home-machine-journey]");
    expect(journey?.textContent).toContain("My scoreboard");
    expect(journey?.textContent).toContain("Give it a display");
    expect(journey?.textContent).toContain("1/3 builds tested");
    expect(container.querySelector("[data-home-resume]")?.textContent).toContain(studio.name);
    const action = container.querySelector<HTMLButtonElement>("[data-home-continue-machine]");
    action?.focus();
    expect(document.activeElement).toBe(action);
    action?.click();
    await vi.waitFor(() => expect(location.pathname).toBe(`/project/${machine.id}`));
    const resumed = loadProject(machine.id)!;
    expect(resumed.activeCircuitId).toBe(displayId);
    expect(resumed.metadata.missionId).toBe("sf.counter-display");
    expect(resumed.metadata.playScoreCompleted).toBe(machine.metadata.playScoreCompleted);
    expect(resumed.circuitDocuments).toEqual(machine.circuitDocuments);
    expect(resumed.circuits).toEqual(machine.circuits);
    expect(resumed.updatedAt).toBe(machine.updatedAt);
    expect(listProjects()).toHaveLength(2);
    for (const hint of ["seed", "mission", "freePlay", "labHint"]) {
      expect(sessionStorage.getItem(`cs:${hint}:${machine.id}`)).toBeNull();
    }
  });

  it("keeps completed and unrelated projects out of the unfinished-machine resume slot", () => {
    const { machine } = savedMachine("Completed machine", true);
    const sandbox = createAndSaveProject("Play sandbox");
    saveProject({ ...sandbox, metadata: { experience: "play", missionId: "sf.counter4" } });
    const classroom = createAndSaveProject("Coursework");
    saveProject({ ...classroom, metadata: { ...machine.metadata, experience: "classroom" } });
    const container = renderHome();
    expect(container.querySelector("[data-home-machine-journey]")).toBeNull();
    expect(container.querySelector("[data-home-score-machine]")).not.toBeNull();
    expect(container.querySelector("[data-home-continue-project]")).not.toBeNull();
  });

  it("finds an older unfinished journey when the newest machine is complete", () => {
    savedMachine("Machine still in progress");
    const { machine } = savedMachine("Finished scoreboard", true);
    saveProject({ ...machine, updatedAt: "2026-10-01T12:00:00.000Z" });
    const container = renderHome();
    const journey = container.querySelector("[data-home-machine-journey]");
    expect(journey?.textContent).toContain("Machine still in progress");
    expect(journey?.textContent).not.toContain("Finished scoreboard");
    expect(container.querySelector("[data-home-resume]")?.textContent).toContain(
      "Finished scoreboard",
    );
  });

  it("retries the same machine sheet after a failed resume save", async () => {
    const { machine, displayId } = savedMachine();
    const container = renderHome();
    expect(container.querySelector("[data-home-resume]")).toBeNull();
    const write = vi.spyOn(localStorage, "setItem").mockImplementationOnce(() => {
      throw new Error("Storage temporarily unavailable");
    });
    container.querySelector<HTMLButtonElement>("[data-home-continue-machine]")?.click();
    expect(location.pathname).toBe("/");
    expect(container.textContent).toContain("Could not open machine");
    expect(loadProject(machine.id)?.activeCircuitId).toBe(machine.activeCircuitId);
    write.mockRestore();
    container.querySelector<HTMLButtonElement>("[data-start-play]")?.click();
    await vi.waitFor(() => expect(location.pathname).toBe(`/project/${machine.id}`));
    expect(loadProject(machine.id)?.activeCircuitId).toBe(displayId);
    expect(listProjects()).toHaveLength(1);
  });
});
