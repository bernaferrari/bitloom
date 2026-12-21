import { buildJunction, type StateCount } from "../game/junction";
import { debugCpu, replayInstruction } from "../cpu8/debugger";
import {buildPipelineCpu} from "../game/pipelineCpu";
import {hardwareTrace} from "../game/pipelineSignals";

import { buildMips } from "../game/mips";
import { buildProcessor } from "../game/processor";
import { buildGpuProject } from "../game/gpuExample";
import { openMachine, readConsole } from "./consoleSession";
import { buildHalfAdder } from "../game/examples";
import type { Project } from "../model/types";
import { editor, engine, loadProject, stepClock } from "./editor";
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

export function startFirstVisit() {
  if (location.hash) return;
  // Preserve the project picker for returning editor users. A console player
  // may also have autosaved campaign levels, which aren't personal projects.
  if (listProjects().some((project) => !project.levelId)) return;
  const save = readConsole();
  if (!save.last && !save.fixed && !save.wins.length) {
    if (Object.keys(getProgress()).length) return;
    history.replaceState(null, "", `${location.pathname}${location.search}#/starter`);
    openStarter();
    return;
  }
  history.replaceState(null, "", `${location.pathname}${location.search}#/machine`);
  openMachine();
}

export const graphicsExamples = new WeakSet<Project>();

function openLab(project: Project) {
  editor.set({running:false, slowmo:false, speed:1});
  loadProject(openWithoutSaving(project));
}
export function openPipeline(){
 const project=buildPipelineCpu();
 openLab(project);
 const firstWait=hardwareTrace(project).findIndex(frame=>frame.hold);
 for(let i=0;i<firstWait;i++)stepClock();
}
export function openMips(){openLab(buildMips());}
export function openProcessor() {
  const project=buildProcessor();
  openLab(project);
  replayInstruction(engine,project,debugCpu(project,0).cycles,0);
}
export function openGraphics() {
  const project = buildGpuProject();
  graphicsExamples.add(project);
  openLab(project);
}
export function openJunction(count:StateCount=20,flat=false) {
  openLab(buildJunction(count,flat,editor.get().locale));
}
