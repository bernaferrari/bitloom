import { PATH_ID } from "../campaign/path";
import { openPath } from "../campaign/navigation";
import type { Lanes } from "../model/vectorLanes";
import type { CoreCount, StateCount, RVExample } from "../game/labMarkers";
import { openLabRoute } from "./labRoutes";
import { openMachine, readConsole } from "./consoleSession";
import { buildHalfAdder, type Example } from "../game/examples";
import type { Project } from "../model/types";
import { editor, engine, loadProject } from "./editor";
import { getProgress, listProjects, openWithoutSaving } from "./storage";

// Switches are simulation state. The first document edit creates a new project
// object and graduates this example to a normal, autosaved circuit.
const starters = new WeakSet<Project>();
export const isStarter = (project: Project) => starters.has(project);

export function openStarter() {
  openHalfAdder(1, 0);
}

export function openHalfAdder(a: number, b: number) {
  const project = buildHalfAdder(editor.get().locale);
  starters.add(project);
  loadProject(openWithoutSaving(project));
  for (const part of project.circuits[project.main]!.parts) {
    if (part.kind === "switch") engine.setInput(part.id, part.label === "A" ? a : b);
  }
}

// As with the starter, the first edit turns an example into a saved project.
export const workspaceExamples = new WeakMap<Project, string>();

export function openWorkspaceExample(example: Example) {
  const project = example.build(editor.get().locale, false);
  workspaceExamples.set(project, example.id);
  loadProject(openWithoutSaving(project), { view: example.initialView });
  editor.set({ running: true, speed: example.speed });
}

export function startFirstVisit() {
  if (location.hash) return;
  // Preserve the project picker for returning editor users. A console player
  // may also have autosaved campaign levels, which aren't personal projects.
  const projects = listProjects();
  if (projects.some((project) => project.id === PATH_ID)) {
    openPath();
    history.replaceState(null, "", `${location.pathname}${location.search}#/path/${editor.get().campaignStage}`);
    return;
  }
  if (projects.some((project) => !project.levelId)) return;
  const save = readConsole();
  if (!save.last && !save.fixed && !save.wins.length) {
    if (Object.keys(getProgress()).length) return;
    history.replaceState(null, "", `${location.pathname}${location.search}#/path/not`);
    openPath();
    return;
  }
  history.replaceState(null, "", `${location.pathname}${location.search}#/machine`);
  openMachine();
}

// Menu actions use the same lazy launchers as direct links and Back.
export const openStarCatch = () => openLabRoute({screen: "catch"});
export const openDuo = () => openLabRoute({screen: "duo"});
export const openRV = (screen: RVExample = "riscv") => openLabRoute({screen});
export const openRVGraphics = (width: Lanes = 16) => openLabRoute({screen: "rvgpu", width});
export const openComputer = (width: Lanes = 16) => openLabRoute({screen: "computer", width});
export const openCoreArray = (count: CoreCount) => openLabRoute({screen: "cores", count});
export const openDesign = (screen: "design" | "hybrid") => openLabRoute({screen});
export const openPipeline = () => openLabRoute({screen: "pipeline"});
export const openDatapath = () => openLabRoute({screen: "datapath"});
export const openMips = () => openLabRoute({screen: "mips"});
export const openProcessor = () => openLabRoute({screen: "processor"});
export const openGraphics = () => openLabRoute({screen: "graphics"});
export const openJunction = (count: StateCount = 20, flat = false) => openLabRoute({screen: "junction", count, flat});
export { graphicsExamples, rvExamples, starExamples } from "../game/labMarkers";
