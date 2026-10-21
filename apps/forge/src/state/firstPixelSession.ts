import { addFirstPixelDisplay, buildFirstPixelProject, hasFirstPixelDisplay, isFirstPixelProject, newFirstPixelWatch, observeFirstPixel } from "../game/firstPixel";
import { commit, editor, engine, loadProject, requestFit } from "./editor";
import { listProjects, loadStored } from "./storage";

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
