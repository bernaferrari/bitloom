/**
 * Focus mode — Shenzhen-like calm: one problem, fat canvas, quiet chrome.
 * Default ON for living/predict missions; user can pin full chrome.
 */

export type FocusPref = "auto" | "on" | "off";

const KEY = "circuit-foundry.focusMode.v1";

export function loadFocusPref(): FocusPref {
  try {
    const v = localStorage.getItem(KEY);
    if (v === "on" || v === "off" || v === "auto") return v;
  } catch {
    /* */
  }
  return "auto";
}

export function saveFocusPref(p: FocusPref): void {
  try {
    localStorage.setItem(KEY, p);
  } catch {
    /* */
  }
}

/**
 * Whether to collapse syllabus/rail noise.
 * auto: focus when a living mission is active and not blueprint/static cert.
 */
export function shouldFocusChrome(opts: {
  pref: FocusPref;
  missionId?: string | null | undefined;
  scaffold?: string | null | undefined;
  kind?: string | null | undefined;
  celebrate?: boolean;
  stuckOpen?: boolean;
}): boolean {
  if (opts.pref === "on") return true;
  if (opts.pref === "off") return false;
  // auto
  if (opts.celebrate || opts.stuckOpen) return false;
  if (!opts.missionId) return false;
  if (opts.scaffold === "blueprint" || opts.kind === "static_cert") return false;
  return true;
}

/** Inspector tabs allowed while focus chrome is on (one coach + board tools). */
export const FOCUS_INSPECTOR_TABS = ["mission", "props", "debug"] as const;
export type FocusInspectorTab = (typeof FOCUS_INSPECTOR_TABS)[number];

export function isFocusInspectorTab(tab: string): boolean {
  return (FOCUS_INSPECTOR_TABS as readonly string[]).includes(tab);
}

/** Left rail panels kept in focus — shapes only; history/layers are full-chrome. */
export const FOCUS_LEFT_PANELS = ["assets"] as const;

export function isFocusLeftPanel(panel: string): boolean {
  return (FOCUS_LEFT_PANELS as readonly string[]).includes(panel);
}

/** Status lines that are OK to show during focus (errors, walls, folds, clears). */
export function shouldShowStatusInFocus(msg: string): boolean {
  const s = msg.toLowerCase();
  if (!s.trim()) return false;
  // keep teaching-critical
  for (const k of [
    "wall",
    "fold",
    "module",
    "fail",
    "pass",
    "clear",
    "ghost",
    "budget",
    "τ",
    "need",
    "missing",
    "predict",
    "locked",
    "place module",
    "bay",
    "factory",
    "error",
    "oscillat",
  ]) {
    if (s.includes(k)) return true;
  }
  // drop routine place/select noise
  for (const k of ["placed ", "selected ", "wire tool", "pan ", "zoom ", "copied", "paste"]) {
    if (s.includes(k)) return false;
  }
  return true;
}
