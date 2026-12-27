import type { Project } from "../model/types";
import { levelById } from "../game/levels";
import { runLevel } from "../game/runner";
import { editor, engine, loadProject, toast } from "./editor";
import { openWithoutSaving } from "./storage";
import { uid } from "./store";
import { decodeShare, rememberChallenge, shareInputs, shareView, type SharedView } from "./share";
import { shareText } from "../ui/share/shareCopy";
import { saveIsa } from "../isa/persist";

/*
 * Opening a share link: the board appears read-only and running, nothing is saved, and any edit
 * snaps back with a nudge toward Remix. Leaving (Home, another project) ends the view.
 */

let pending = 0;

/** A delayed decode must never replace the board selected by a subsequent navigation. */
export function cancelSharedOpen() {
  if (shareView.get().opening === null) return;
  pending++;
  shareView.set({ opening: null });
}

function restoreInputs(inputs?: Record<string, number>) {
  if (!inputs) return;
  // Seed all positions before settling once, so loading never creates artificial clock edges.
  for (const [key, value] of Object.entries(inputs)) {
    const node = engine.nodeByKey.get(key);
    if (node && (node.part.kind === "switch" || node.part.kind === "number")) node.state.value = value;
  }
  engine.reset();
}

export async function openShared(body: string): Promise<boolean> {
  const current = shareView.get().view;
  const s = editor.get();
  if (current?.body === body && s.project.id === current.project.id) {
    if (s.screen !== "editor") editor.set({ screen: "editor" });
    return true;
  }
  const ticket = ++pending;
  shareView.set({ opening: body, notice: null });
  const result = await decodeShare(body);
  if (ticket !== pending) return false;
  if (!result.ok) {
    shareView.set({ opening: null, view: null, notice: result.reason });
    editor.set({ screen: "home" });
    return false;
  }
  const { share } = result;
  const project = openWithoutSaving(share.project);
  let solved: boolean | undefined;
  if (share.kind === "solution" && share.levelId) {
    const level = levelById(share.levelId);
    try {
      solved = level ? runLevel(level, { ...project, levelId: level.id }).pass : false;
    } catch {
      solved = false;
    }
  }
  const view: SharedView = { ...share, project, body, solved };
  // The view is set first, so the address keeps the link while the board loads.
  shareView.set({ opening: null, view, notice: null });
  loadProject(project);
  editor.set({ running: true, slowmo: false, bottom: null, showCritical: false, timingView: false });
  restoreInputs(share.inputs);
  return true;
}

/** Copy the shared board into your own projects, editable (and saved from now on). */
export function remixShared(): Project | null {
  const view = shareView.get().view;
  if (!view) return null;
  const inputs = view.kind === "circuit" ? shareInputs(view.project, engine) : undefined;
  const copy: Project = { ...view.project, id: uid("p_"), updatedAt: Date.now() };
  if (view.kind === "challenge" && view.goal) rememberChallenge(copy.id, view.goal);
  // the CPU's instruction set comes along with it
  if (view.isa) saveIsa(copy.id, view.isa);
  shareView.set({ view: null });
  loadProject(copy);
  editor.set({ running: true });
  restoreInputs(inputs);
  // A challenge's goal card says what to do next; a remix gets one line of reassurance.
  if (view.kind !== "challenge") toast(shareText(editor.get().locale, "remixed"), "ok");
  return copy;
}

export function dismissShareNotice() {
  shareView.set({ notice: null });
}

let lastNudge = 0;
let reverting = false;
editor.subscribe(() => {
  const view = shareView.get().view;
  if (!view || reverting) return;
  const s = editor.get();
  if (s.project.id !== view.project.id || s.screen !== "editor") {
    shareView.set({ view: null });
    return;
  }
  if (s.project === view.project) return;
  // Read-only: the edit never lands (and never reaches autosave as this project's version).
  reverting = true;
  try {
    editor.set({ project: view.project, past: [], future: [] });
  } finally {
    reverting = false;
  }
  const now = Date.now();
  if (now - lastNudge > 2500) {
    lastNudge = now;
    toast(shareText(s.locale, view.kind === "challenge" ? "readOnlyChallenge" : "readOnly"), "info");
  }
});
