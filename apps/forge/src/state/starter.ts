import {rvLessons} from "../game/rvProgram";
import {rvExperiment} from "../game/rvExperiment";
import {buildRV,configureRV} from "../game/rvHardware";
import {buildRVGraphics} from "../game/rvGpu";
import {buildStarCatch} from "../game/starCatch";
import {startGame} from "../game/starSession";
import type {Lanes} from "../model/vectorLanes";
import { buildPixelComputer } from "../game/pixelComputer";
import { renderFrame } from "../game/pixelTrace";
import { buildCoreArray, runCoreExperiment, type CoreCount } from "../game/coreArray";
import { buildJunction, type StateCount } from "../game/junction";
import { debugCpu, replayInstruction } from "../cpu8/debugger";
import {buildDuo} from "../game/duo";
import {duoExamples} from "../game/duoPrograms";
import {changeDepth} from "../game/depth";
import {mixedLoop,programPipeline} from "../game/isaBridge";
import {designExamples,hybridCycle} from "../game/architecture";
import {buildPipelineCpu} from "../game/pipelineCpu";
import {hardwareTrace} from "../game/pipelineSignals";

import { buildMips } from "../game/mips";
import { buildProcessor } from "../game/processor";
import { buildGpuProject } from "../game/gpuExample";
import { openMachine, readConsole } from "./consoleSession";
import { buildHalfAdder, type Example } from "../game/examples";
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
export const starExamples = new WeakSet<Project>();
export function openStarCatch(){
  const p=buildStarCatch();
  starExamples.add(p);
  openLab(p);
  startGame(p,engine);
}
export function openDuo(){
 const p=buildDuo();
 duoExamples.add(p);
 openLab(p);
}
export const rvExamples=new WeakMap<Project,"riscv"|"rvdebug"|"rvstack"|"rvgpu">();
export function openRV(mode:"riscv"|"rvdebug"|"rvstack"="riscv"){
 const p=mode==="rvstack"?changeDepth(buildRV(rvLessons[5]!.source),8):mode==="rvdebug"?configureRV(buildRV(rvLessons[1]!.source),{forward:false}):buildRV(undefined,4);
 rvExamples.set(p,mode);
 openLab(p);
 const {live}=rvExperiment(p);
 const first=live.error?.cycle??live.calls[2]?.cycle??live.trace.findIndex(f=>f.data?.miss);
 for(let i=0;i<first;i++)stepClock();
}
export function openRVGraphics(width:Lanes=16){
 const p=buildRVGraphics(width);
 rvExamples.set(p,"rvgpu");
 openLab(p);
 renderFrame(p,engine);
}
export function openComputer(width:Lanes=16){
  const p=buildPixelComputer(true,undefined,width);
  openLab(p);
  renderFrame(p,engine);
}
export function openCoreArray(count: CoreCount) {
  const project = buildCoreArray(count);
  openLab(project);
  runCoreExperiment(engine, count);
}
export function openDesign(mode:"design"|"hybrid"){
 const base=buildPipelineCpu();
 const p=mode==="hybrid"?programPipeline(changeDepth(base,8),mixedLoop):base;
 designExamples.set(p,mode);
 openLab(p);
 const trace=hardwareTrace(p);
 const first=mode==="hybrid"?hybridCycle(p):trace.findIndex(f=>f.events.includes("redirect"));
 for(let i=0;i<first;i++)stepClock();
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
