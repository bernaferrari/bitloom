import { createStore } from "./store";

const KEY = "forge:signal-view";
function initial() {
  try {
    // Make cause and effect visible on a first visit. An explicit off choice
    // survives future lessons and restarts, just like an explicit on choice.
    return localStorage.getItem(KEY) !== "off";
  } catch {
    return true;
  }
}

/** A presentation preference. It never changes the simulation or the circuit document. */
export const signalView = createStore({ enabled: initial() });
export function toggleSignalView() {
  const enabled = !signalView.get().enabled;
  signalView.set({ enabled });
  try {
    localStorage.setItem(KEY, enabled ? "on" : "off");
  } catch {
    /* Keep the live preference. */
  }
}
