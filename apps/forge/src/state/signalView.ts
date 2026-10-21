import { createStore } from "./store";
import type { SignalDetail } from "../render/signalPresentation";

const KEY = "forge:signal-view";
const DETAIL_KEY = "forge:signal-detail";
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
function initialDetail(): SignalDetail {
  try { return localStorage.getItem(DETAIL_KEY) === "all" ? "all" : "contextual"; }
  catch { return "contextual"; }
}
export const signalView = createStore({ enabled: initial(), detail: initialDetail() });
export function setSignalDetail(detail: SignalDetail | "hidden") {
  const enabled = detail !== "hidden";
  signalView.set({ enabled, ...(enabled ? { detail } : {}) });
  try {
    localStorage.setItem(KEY, enabled ? "on" : "off");
    if (enabled) localStorage.setItem(DETAIL_KEY, detail);
  } catch { /* Keep the live preference. */ }
}
export function toggleSignalView() {
  const enabled = !signalView.get().enabled;
  signalView.set({ enabled });
  try {
    localStorage.setItem(KEY, enabled ? "on" : "off");
  } catch {
    /* Keep the live preference. */
  }
}
