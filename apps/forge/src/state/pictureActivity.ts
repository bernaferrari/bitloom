import { liveSessionWritable } from "../multiplayer/active";
import { shareView } from "./share";
import { buildGpuProject } from "../game/gpuExample";
import { comparePictureFrame, runPictureFrame, type PicturePrediction } from "../game/pictureActivity";
import { pictureText } from "../game/pictureCopy";
import type { Project } from "../model/types";
import { commit, editor, engine, enterChip, loadProject, openCircuit } from "./editor";
import { uid } from "./store";
import { loadStored, saveProject } from "./storage";
import { startExperiment, type ExperimentGoal } from "./experiments";

/** Save both documents before leaving the first machine. A failed write keeps it on screen. */
export function startPictureActivity() {
  const before = editor.get().project;
  if (!saveProject(before)) return false;
  const project = buildGpuProject();
  project.pictureActivity!.origin = before.id;
  if (!saveProject(project)) return false;
  loadProject(project);
  editor.set({ running: true, speed: 64 });
  return true;
}

/** Guidance is saved with the project but never consumes the circuit's Undo history. */
export function updatePictureActivity(patch: Partial<NonNullable<Project["pictureActivity"]>>) {
  const s = editor.get(), activity = s.project.pictureActivity;
  if (!activity) return false;
  const next = { ...s.project, pictureActivity: { ...activity, ...patch }, updatedAt: Date.now() };
  if (!saveProject(next)) return false;
  editor.set({ project: next });
  return true;
}

export function predictPicture(prediction: PicturePrediction) {
  const project = editor.get().project, activity = project.pictureActivity;
  if (!activity || (activity.stage !== "predict" && !(activity.stage === "finished" && !activity.prediction))) return false;
  // The initial working GPU is independently recoverable, even after closing the app.
  let baseline = activity.baseline;
  if (!baseline) {
    const copy: Project = { ...structuredClone(project), id: uid("p_starting_picture_"), name: `${project.name} · original`, pictureActivity: undefined, sandbox: true };
    if (!saveProject(copy)) return false;
    baseline = copy.id;
  }
  return updatePictureActivity({ prediction, baseline, stage: "edit" });
}

export function openPictureShader() {
  const project = editor.get().project, activity = project.pictureActivity;
  if (!activity || !project.circuits[activity.compute]) return false;
  openCircuit(project.main);
  const instance = project.circuits[project.main]?.parts.find((part) => part.kind === "chip" && part.props.circuit === activity.compute);
  if (!instance) return false;
  enterChip(instance.id);
  editor.set({ selection: project.circuits[activity.compute]!.parts.some((part) => part.id === activity.shader) ? [activity.shader] : [] });
  return true;
}

/** Draw with the actual live simulator, rather than replacing the display with an answer image. */
export function drawPicture() {
  if (!updatePictureActivity({ stage: editor.get().project.pictureActivity?.stage === "create" ? "create" : "observe" })) return false;
  openCircuit(editor.get().project.main);
  engine.reset();
  editor.set({ running: true, speed: 64, slowmo: false });
  return true;
}

export function openSavedPicture(id: string) {
  const saved = loadStored(id);
  if (!saved || !saveProject(editor.get().project)) return false;
  loadProject(saved);
  return true;
}

export function startPictureExperiment(goal: Extract<ExperimentGoal, "smaller" | "faster">) {
  const state = editor.get(), before = state.project;
  const baseline = runPictureFrame(before);
  if (!baseline.complete || baseline.oscillating) return false;
  const result = startExperiment(goal, {
    label: pictureText(state.locale, "workload"),
    check: (project) => comparePictureFrame(project, baseline.pixels),
  });
  if (!result.ok) return false;
  return true;
}

export const colourGates = ["and", "or", "xor"] as const;

export function pictureGate(project: Project) {
  const activity = project.pictureActivity;
  if (!activity || !project.circuits[project.main]?.parts.some(
    part => part.kind === "chip" && part.props.circuit === activity.compute
  )) return;
  const gate = project.circuits[activity.compute]?.parts.find(part => part.id === activity.shader);
  if (gate && colourGates.some(kind => gate.kind === kind)) return gate;
}

/** These three gates share pins and properties. Keep the chip instance, wiring and camera intact. */
export function setPictureGate(kind: typeof colourGates[number]) {
  const { project, active } = editor.get();
  const gate = pictureGate(project);
  if (!gate || gate.locked || gate.kind === kind || active !== project.main ||
      !liveSessionWritable() || shareView.get().view || engine.slowmo || engine.busy) return;
  const { compute } = project.pictureActivity!;
  const chip = project.circuits[compute]!;
  const parts = chip.parts.map(part => part === gate ? { ...part, kind } : part);
  const templateName = "GPU: " + gate.kind.toUpperCase() + " shader";
  commit(() => ({
    ...project,
    name: project.name === templateName ? "GPU: " + kind.toUpperCase() + " shader" : project.name,
    circuits: { ...project.circuits, [compute]: { ...chip, parts } },
  }));
}
