import { For } from "solid-js";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  createBoardCrossingExample,
  createEmptyProject,
  type ProjectDocument,
} from "@signal-foundry/project-model";
import { addCircuitToProject, loadProject, saveProject } from "../lib/projectStore";
import { renderSolid, type RenderedSolid } from "../test/renderSolid";
import { ProjectPage } from "./ProjectPage";

const route = vi.hoisted(() => ({ projectId: "" }));
vi.mock("@solidjs/router", async (original) => ({
  ...(await original<typeof import("@solidjs/router")>()),
  useParams: () => route,
  useSearchParams: () => [{}],
}));
// Exercise page navigation without mounting the independent circuit editor runtime.
vi.mock("../editor/CircuitStudioApp", () => ({
  CircuitStudio: (props: {
    project: ProjectDocument;
    circuitId: string;
    onSelectCircuit: (id: string) => void;
  }) => (
    <div data-active-sheet={props.circuitId}>
      <For each={props.project.circuits}>
        {(circuit) => (
          <button
            type="button"
            data-select-sheet={circuit.id}
            onClick={() => props.onSelectCircuit(circuit.id)}
          >
            {circuit.name}
          </button>
        )}
      </For>
      <button
        type="button"
        data-invalid-sheet
        onClick={() => props.onSelectCircuit("missing-sheet")}
      >
        Missing sheet
      </button>
    </div>
  ),
}));

let rendered: RenderedSolid | undefined;
beforeEach(() => localStorage.clear());
afterEach(() => {
  rendered?.dispose();
  rendered = undefined;
});
const open = async () => {
  rendered = renderSolid(() => <ProjectPage />);
  await vi.waitFor(() =>
    expect(rendered!.container.querySelector("[data-active-sheet]")).not.toBeNull(),
  );
};
const active = () =>
  rendered!.container.querySelector("[data-active-sheet]")?.getAttribute("data-active-sheet");

describe("project page active sheet", () => {
  it("persists entering a normal Studio chip across remount while retaining a recently saved board", async () => {
    const project = createEmptyProject({ name: "Joined chip" });
    saveProject(project);
    const child = addCircuitToProject(project.id, "Chip")!;
    saveProject({ ...child.project, activeCircuitId: project.activeCircuitId });
    route.projectId = project.id;
    await open();
    expect(active()).toBe(project.activeCircuitId);
    const board = createBoardCrossingExample();
    saveProject({
      ...loadProject(project.id)!,
      boards: [board],
      metadata: { note: "Latest edit" },
    });
    rendered!.container
      .querySelector<HTMLButtonElement>(`[data-select-sheet="${child.circuitId}"]`)!
      .click();
    await vi.waitFor(() => expect(active()).toBe(child.circuitId));
    expect(loadProject(project.id)?.boards).toEqual([board]);
    expect(loadProject(project.id)?.metadata.note).toBe("Latest edit");
    rendered!.dispose();
    rendered = undefined;
    await open();
    expect(active()).toBe(child.circuitId);
    expect(loadProject(project.id)?.circuits).toHaveLength(2);
  });

  it("keeps the current view and persisted context when a navigation callback requests a missing sheet", async () => {
    const project = createEmptyProject();
    saveProject(project);
    route.projectId = project.id;
    await open();
    rendered!.container.querySelector<HTMLButtonElement>("[data-invalid-sheet]")!.click();
    expect(active()).toBe(project.activeCircuitId);
    expect(loadProject(project.id)?.activeCircuitId).toBe(project.activeCircuitId);
    expect(rendered!.container.querySelector("[data-studio-crash]")).toBeNull();
  });
});
