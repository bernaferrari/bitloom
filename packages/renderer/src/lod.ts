export type RenderDetail = "overview" | "standard" | "detail";

/**
 * Keeps the retained canvas readable at board scale.  The thresholds are in
 * screen pixels per world unit and deliberately leave hysteresis to the
 * camera/input layer rather than making the renderer stateful.
 */
export function renderDetailForZoom(zoom: number): RenderDetail {
  if (!Number.isFinite(zoom) || zoom < 0.55) return "overview";
  if (zoom < 1.15) return "standard";
  return "detail";
}

export function renderLabelsAt(detail: RenderDetail, showLabels = true): boolean {
  return showLabels && detail !== "overview";
}

export function renderPinNamesAt(detail: RenderDetail, showPinNames = true): boolean {
  return showPinNames && detail === "detail";
}

