import { createStore } from "./store";
import type { SignalDetail } from "../render/signalPresentation";

// v2: value labels are an explicit choice; wire colour alone carries the signal by default.
const KEY = "forge:signal-view-v2";
const DETAIL_KEY = "forge:signal-detail";
function initial() {
  try {
    return localStorage.getItem(KEY) === "on";
  } catch {
    return false;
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
