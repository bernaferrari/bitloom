import { editor, engine } from "./editor";
import { createStore } from "./store";

/** User practice is separate from test playback and circuit correctness. */
export const inputPractice = createStore<{ wireLitProject: string | null }>({ wireLitProject: null });
let wireIntent: string | null = null;

function observeWirePractice() {
  const state = editor.get();
  if (!wireIntent) return;
  if (state.project.id !== wireIntent || state.project.levelId !== "wire" || state.project.sandbox || state.active !== state.project.main) {
    wireIntent = null;
    return;
  }
  if (engine.getInput("io_A") !== 1) return;
  const light = engine.value(engine.netAt("io_Y", "i", "in"), 1);
  if (light.u === 0 && light.v === 1 && inputPractice.get().wireLitProject !== state.project.id) {
    inputPractice.set({ wireLitProject: state.project.id });
    wireIntent = null;
  }
}

engine.subscribe(observeWirePractice);
editor.subscribe(observeWirePractice);

export function setUserInput(id: string, value: number) {
  const state = editor.get();
  if (state.project.levelId === "wire" && !state.project.sandbox && state.active === state.project.main && id === "io_A")
    wireIntent = value === 1 ? state.project.id : null;
  engine.setInput(id, value);
  observeWirePractice();
}
