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

export const MIN_SCREEN_LABEL_PX = 11;
export const MAX_SCREEN_LABEL_PX = 16;
export const MIN_SCREEN_PORT_PX = 2.75;
export const MAX_SCREEN_PORT_PX = 4;

function finiteZoom(zoom: number): number {
  return Number.isFinite(zoom) && zoom > 0 ? zoom : 1;
}

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

export function screenPxFromWorld(worldPx: number, zoom: number): number {
  return worldPx * finiteZoom(zoom);
}

export function labelFontWorldPx(zoom: number, designedWorldPx = 11): number {
  const z = finiteZoom(zoom);
  return clamp(designedWorldPx * z, MIN_SCREEN_LABEL_PX, MAX_SCREEN_LABEL_PX) / z;
}

export function portRadiusWorldPx(zoom: number, designedWorldPx: number): number {
  const z = finiteZoom(zoom);
  return clamp(designedWorldPx * z, MIN_SCREEN_PORT_PX, MAX_SCREEN_PORT_PX) / z;
}
