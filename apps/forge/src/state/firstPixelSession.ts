import { firstPixelText } from "../game/firstPixelCopy";
import { uid } from "./store";
import { makeChipNow } from "./chipLoop";
import { addFirstPixelDisplay, buildFirstPixelProject, hasFirstPixelDisplay, isFirstPixelProject, newFirstPixelWatch, observeFirstPixel } from "../game/firstPixel";
import { commit, editor, engine, loadProject, requestFit } from "./editor";
import { listProjects, loadStored, saveProject } from "./storage";

const COMPLETED = "forge:first-pixel-complete";
export function firstPixelCompleted() {
  try {
    return localStorage.getItem(COMPLETED) === "yes";
  } catch {
    return false;
  }
}
export function recordFirstPixelCompleted() {
  try {
    localStorage.setItem(COMPLETED, "yes");
  } catch {
    /* Live success remains visible. */
  }
}
export function openFirstPixel() {
  const saved = listProjects()
    .map((meta) => loadStored(meta.id))
    .find((project) => project && isFirstPixelProject(project));
  loadProject(saved ?? buildFirstPixelProject());
  editor.set({ running: false, slowmo: false, bottom: null, fromCourse: false });
}

/** One explicit, undoable introduction, guarded against stale lesson controls and incomplete wiring. */
export function introduceFirstPixelDisplay(projectId: string): boolean {
  const current = editor.get();
  if (current.project.id !== projectId || !isFirstPixelProject(current.project) || current.active !== current.project.main) return false;
  const circuit = current.project.circuits[current.active]!;
  if (hasFirstPixelDisplay(circuit)) return false;
  const live = observeFirstPixel(engine, circuit, newFirstPixelWatch());
  if (!live.lightConnected || live.repair) return false;
  // The next task is the new display, rather than editing the switch just operated.
  commit(addFirstPixelDisplay, { selection: [] });
  requestFit();
  return true;
}

/** A short invention loop after the first pixel: operate, package, then reuse a lock. */
export const FIRST_CONTROLLER_MAIN = "first_controller";
export const FIRST_CONTROLLER_IDS = { a: "lock_a", b: "lock_b", c: "lock_c", invert: "lock_invert", gate: "lock_gate", output: "lock_output" } as const;

export function isFirstControllerProject(project: import("../model/types").Project) {
  return project.main === FIRST_CONTROLLER_MAIN;
}

export function startFirstController(projectId: string): boolean {
  const before = editor.get();
  if (before.project.id !== projectId || !isFirstPixelProject(before.project) || before.active !== before.project.main) return false;
  const p = FIRST_CONTROLLER_IDS;
  const part = (id: string, kind: string, x: number, y: number, label: string, props: import("../model/types").Part["props"] = {}): import("../model/types").Part => ({ id, kind, x, y, label, props, rot: 0 });
  const wire = (id: string, from: string, to: string, pin: string) => ({ id, from: { part: from, pin: "o" }, to: { part: to, pin } });
  const project: import("../model/types").Project = {
    id: uid("p_"), name: firstPixelText(before.locale, "lockTitle"), main: FIRST_CONTROLLER_MAIN, sandbox: true, updatedAt: Date.now(),
    circuits: { [FIRST_CONTROLLER_MAIN]: { id: FIRST_CONTROLLER_MAIN, name: "Main", notes: [], parts: [
      part(p.a, "switch", 0, 0, "A"), part(p.b, "switch", 0, 5, "B"), part(p.c, "switch", 0, 10, "C"),
      part(p.invert, "not", 8, 5, ""), part(p.gate, "and", 16, 3, "", { inputs: 3 }),
      part(p.output, "led", 27, 5, firstPixelText(before.locale, "unlock")),
    ], wires: [wire("a", p.a, p.gate, "i0"), wire("b", p.b, p.invert, "i0"), wire("not-b", p.invert, p.gate, "i1"), wire("c", p.c, p.gate, "i2"), wire("unlock", p.gate, p.output, "i")] } },
  };
  // Storage failure never navigates away from the learner's working original.
  if (!saveProject(before.project) || !saveProject(project)) return false;
  loadProject(project);
  editor.set({ running: false, slowmo: false, bottom: null });
  return true;
}

export function packageFirstController(projectId: string): string | null {
  const state = editor.get();
  if (state.project.id !== projectId || !isFirstControllerProject(state.project) || state.active !== state.project.main) return null;
  const circuit = state.project.circuits[state.active]!;
  const parts = [FIRST_CONTROLLER_IDS.invert, FIRST_CONTROLLER_IDS.gate];
  if (!parts.every(id => circuit.parts.some(part => part.id === id && !part.locked))) return null;
  const out = engine.value(engine.netAt(FIRST_CONTROLLER_IDS.output, "i", "in"), 1);
  if (out.u || !out.v) return null;
  editor.set({ selection: parts });
  return makeChipNow();
}
