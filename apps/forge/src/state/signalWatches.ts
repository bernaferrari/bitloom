import { SignalWatchRecorder } from "../sim/watches";
import { editor, engine } from "./editor";

function persistence() {
  try { return typeof localStorage === "undefined" ? null : localStorage; } catch { return null; }
}

export const signalWatches = new SignalWatchRecorder(engine, persistence());
signalWatches.selectProject(editor.get().project.id);
editor.subscribe(() => signalWatches.selectProject(editor.get().project.id));
engine.subscribe(() => signalWatches.sample());
