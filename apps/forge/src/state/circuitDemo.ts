import { DEMO_MAX_INPUTS, DEMO_MAX_STEPS, DEMO_MAX_TICKS, appendDemoTicks, demoFitsEngine, demoInputs, readCircuitDemo, resetDemo, type CircuitDemo, type DemoStep } from "../model/circuitDemo";
import type { Project } from "../model/types";
import { sameElectrics } from "../sim/electrics";
import { editor, engine, loadProject, toast } from "./editor";
import { createStore, uid } from "./store";
import { saveProject, shareLink } from "./storage";

type DemoPhase = "idle" | "recording" | "ready" | "received" | "playing" | "finished" | "error";
export const circuitDemo = createStore<{ phase: DemoPhase; project: Project | null; demo: CircuitDemo | null; tickCount: number; stepCount: number; error: string; shared: boolean }>({ phase: "idle", project: null, demo: null, tickCount: 0, stepCount: 0, error: "", shared: false });
let previousInputs: Record<string, number> = {};
let previousTicks = 0;
let recordedTicks = 0;
let recordingTimer: ReturnType<typeof setTimeout> | null = null;
let playbackTimer: ReturnType<typeof setTimeout> | null = null;
let applyingPlayback = false;

function clearTimers() {
  if (recordingTimer !== null) clearTimeout(recordingTimer);
  if (playbackTimer !== null) clearTimeout(playbackTimer);
  recordingTimer = playbackTimer = null;
}
function fail(message: string) {
  clearTimers();
  circuitDemo.set({ phase: "error", error: message });
  editor.set({ running: false });
}

/** Starting from reset makes the shared sequence independent of earlier RAM/register contents. */
export function startDemoRecording() {
  clearTimers();
  circuitDemo.set({ phase: "idle" });
  const state = editor.get();
  if (!saveProject(state.project)) return false;
  editor.set({ active: state.project.main, trail: [], instanceTrail: [], running: false, slowmo: false });
  engine.reset();
  const initial = demoInputs(engine);
  if (Object.keys(initial).length > DEMO_MAX_INPUTS) { fail("This machine has too many editable inputs for a short demo."); return false; }
  resetDemo(engine, initial);
  previousInputs = demoInputs(engine);
  previousTicks = engine.ticks;
  recordedTicks = 0;
  circuitDemo.set({ phase: "recording", project: state.project, demo: { version: 1, view: state.view, initial: previousInputs, steps: [] }, tickCount: 0, stepCount: 0, error: "", shared: false });
  recordingTimer = setTimeout(finishDemoRecording, 30_000);
  return true;
}

export function finishDemoRecording() {
  if (circuitDemo.get().phase !== "recording") return;
  clearTimers();
  circuitDemo.set({ phase: "ready" });
  editor.set({ running: false });
}

engine.subscribe(() => {
  const session = circuitDemo.get();
  if (session.phase === "playing" && !applyingPlayback) { fail("Playback paused because the machine changed. Run the demo again, or inspect your experiment."); return; }
  if (session.phase !== "recording" || !session.demo) return;
  const inputs = demoInputs(engine);
  const elapsed = engine.ticks - previousTicks;
  if (elapsed < 0) { fail("The machine was reset. Start a new recording to keep playback reproducible."); return; }
  let steps = session.demo.steps;
  for (const [key, value] of Object.entries(inputs)) {
    if (!Object.hasOwn(previousInputs, key)) { fail("The machine changed. Record again after finishing your edits."); return; }
    if (value !== previousInputs[key]) steps = [...steps, { type: "input", key, value }];
  }
  const allowed = Math.min(elapsed, DEMO_MAX_TICKS - recordedTicks);
  steps = appendDemoTicks(steps, allowed);
  recordedTicks += allowed;
  previousTicks = engine.ticks;
  previousInputs = inputs;
  if (steps.length > DEMO_MAX_STEPS) { finishDemoRecording(); return; }
  circuitDemo.set({ demo: { ...session.demo, steps }, tickCount: recordedTicks, stepCount: steps.length });
  if (recordedTicks >= DEMO_MAX_TICKS || steps.length >= DEMO_MAX_STEPS) finishDemoRecording();
});

editor.subscribe(() => {
  const session = circuitDemo.get();
  if (session.phase === "idle") return;
  const state = editor.get();
  if (state.screen !== "editor") { dismissDemo(); return; }
  if (!session.project) return;
  if (state.project.id !== session.project.id) { dismissDemo(); return; }
  if (session.phase === "recording" && !sameElectrics(session.project, state.project)) fail("The circuit changed. Finish editing, then record a new demo.");
});

export function receiveDemo(project: Project, candidate: unknown) {
  clearTimers();
  const demo = readCircuitDemo(candidate);
  if (!demo || !demoFitsEngine(engine, demo)) return false;
  editor.set({ running: false, view: demo.view, slowmo: false });
  circuitDemo.set({ phase: "received", project, demo, tickCount: 0, stepCount: 0, error: "", shared: true });
  return true;
}

export function playDemo() {
  const session = circuitDemo.get();
  if (!session.demo || !session.project) return false;
  const demo = readCircuitDemo(session.demo);
  if (!demo || !sameElectrics(session.project, editor.get().project) || !demoFitsEngine(engine, demo)) { fail("This demo no longer matches the circuit. Start a new recording."); return false; }
  clearTimers();
  applyingPlayback = true;
  circuitDemo.set({ phase: "playing", tickCount: 0, stepCount: 0 });
  editor.set({ running: false, slowmo: false, active: editor.get().project.main, trail: [], instanceTrail: [] });
  resetDemo(engine, demo.initial);
  applyingPlayback = false;
  let index = 0, remaining = 0, ticks = 0;
  const next = () => {
    if (circuitDemo.get().phase !== "playing") return;
    if (document.visibilityState === "hidden") { playbackTimer = setTimeout(next, 100); return; }
    const step: DemoStep | undefined = demo.steps[index];
    if (!step) { circuitDemo.set({ phase: "finished" }); return; }
    applyingPlayback = true;
    if (step.type === "input") { engine.setNodeInput(step.key, step.value); index++; }
    else {
      if (!remaining) remaining = step.count;
      engine.tick(); ticks++; remaining--;
      if (!remaining) index++;
    }
    applyingPlayback = false;
    circuitDemo.set({ tickCount: ticks, stepCount: index });
    playbackTimer = setTimeout(next, step.type === "input" ? 220 : 16);
  };
  next();
  return true;
}

export function dismissDemo() {
  clearTimers();
  const playing = circuitDemo.get().phase === "playing" || circuitDemo.get().phase === "recording";
  circuitDemo.set({ phase: "idle", project: null, demo: null, tickCount: 0, stepCount: 0, error: "", shared: false });
  if (playing) editor.set({ running: false });
}

export function copyDemoMachine() {
  const current = editor.get().project;
  const project = { ...current, id: uid("p_"), name: `${current.name} · My copy`, updatedAt: Date.now() };
  if (!saveProject(project)) return false;
  dismissDemo(); loadProject(project);
  return true;
}

export async function copyDemoLink() {
  const session = circuitDemo.get();
  if (!session.demo || !session.project || !readCircuitDemo(session.demo)) return false;
  if (!sameElectrics(session.project, editor.get().project)) { fail("The circuit changed. Record a new demo before sharing it."); return false; }
  const url = await shareLink(editor.get().project, session.demo);
  try { await navigator.clipboard.writeText(url); toast("Playable demo link copied", "ok"); }
  catch { prompt("Playable demo link", url); }
  return true;
}
