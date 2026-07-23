/**
 * UI text scale for Deck / Big Picture / TV — arm-length readability.
 * Applied on documentElement so Home + Studio share one scale.
 */

export const UI_SCALE_KEY = "circuit-studio.uiScale";
export type UiScaleId = "100" | "115" | "130" | "150";

export function readUiScale(
  getItem: (k: string) => string | null = (k) =>
    typeof localStorage !== "undefined" ? localStorage.getItem(k) : null,
  deckDefault = false,
): UiScaleId {
  const saved = getItem(UI_SCALE_KEY);
  if (saved === "100" || saved === "115" || saved === "130" || saved === "150") return saved;
  return deckDefault ? "130" : "100";
}

export function applyUiScale(scale: string): void {
  if (typeof document === "undefined") return;
  const v =
    scale === "115" || scale === "130" || scale === "150" || scale === "100" ? scale : "100";
  document.documentElement.dataset.uiScale = v;
}

export function persistUiScale(scale: string): void {
  applyUiScale(scale);
  try {
    if (typeof localStorage !== "undefined") localStorage.setItem(UI_SCALE_KEY, scale);
  } catch {
    /* */
  }
}
