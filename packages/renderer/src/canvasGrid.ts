export type CanvasGridLevel = Readonly<{
  worldStep: number;
  screenStep: number;
  opacity: number;
}>;

export type CanvasGridPlan = Readonly<{
  minor: CanvasGridLevel | null;
  major: CanvasGridLevel;
}>;

const MIN_MINOR_SCREEN_STEP = 18;
const MINOR_FADE_RANGE = 18;
const MAX_MINOR_OPACITY = 0.55;
const MIN_MAJOR_SCREEN_STEP = 32;
const MAJOR_MULTIPLIER = 4;
const MAJOR_OPACITY = 0.72;

/**
 * Resolve the visual grid independently from the snapping grid.
 *
 * The editor always snaps to the caller's world-space grid. Rendering may hide
 * minor points or promote a coarser major interval when those points would
 * alias into graph paper at the current zoom.
 */
export function canvasGridPlan(grid: number, zoom: number): CanvasGridPlan | null {
  if (!Number.isFinite(grid) || !Number.isFinite(zoom) || grid <= 0 || zoom <= 0) return null;

  const baseScreenStep = grid * zoom;
  const minorOpacity = Math.min(
    MAX_MINOR_OPACITY,
    Math.max(0, ((baseScreenStep - MIN_MINOR_SCREEN_STEP) / MINOR_FADE_RANGE) * MAX_MINOR_OPACITY),
  );
  const minor =
    minorOpacity > 0
      ? { worldStep: grid, screenStep: baseScreenStep, opacity: minorOpacity }
      : null;

  let majorWorldStep = grid * MAJOR_MULTIPLIER;
  while (majorWorldStep * zoom < MIN_MAJOR_SCREEN_STEP) majorWorldStep *= 2;

  return {
    minor,
    major: {
      worldStep: majorWorldStep,
      screenStep: majorWorldStep * zoom,
      opacity: MAJOR_OPACITY,
    },
  };
}
