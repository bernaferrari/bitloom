import { buildFirstPixelProject, isFirstPixelProject } from "../game/firstPixel";
import { editor, loadProject } from "./editor";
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
