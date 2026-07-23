/**
 * Reduce-motion master switch — Deck accessibility + shared spaces.
 * Applied on documentElement so Home + Studio honor the same preference.
 */

export const REDUCE_MOTION_KEY = "circuit-studio.reduceMotion";

export function osPrefersReducedMotion(): boolean {
  try {
    return !!window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
  } catch {
    return false;
  }
}

export function readReduceMotion(
  getItem: (k: string) => string | null = (k) =>
    typeof localStorage !== "undefined" ? localStorage.getItem(k) : null,
): boolean {
  const v = getItem(REDUCE_MOTION_KEY);
  if (v === "1") return true;
  if (v === "0") return false;
  return osPrefersReducedMotion();
}

export function applyReduceMotion(on: boolean): void {
  if (typeof document === "undefined") return;
  document.documentElement.dataset.reduceMotion = on ? "true" : "false";
}

export function persistReduceMotion(on: boolean): void {
  applyReduceMotion(on);
  try {
    if (typeof localStorage !== "undefined") {
      localStorage.setItem(REDUCE_MOTION_KEY, on ? "1" : "0");
    }
  } catch {
    /* */
  }
}
