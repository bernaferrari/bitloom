export type WireGestureKind = "tool" | "direct" | null;

const DESKTOP_PIN_HIT_RADIUS_PX = 12;
const TOUCH_PIN_HIT_RADIUS_PX = 22;

/**
 * Canvas pins stay visually compact; the interaction radius is deliberately
 * larger. Radii yield 24px desktop and 44px touch/pen hit diameters.
 */
export function directPinHitRadiusPx(pointerType: string | undefined): number {
  return pointerType === "touch" || pointerType === "pen"
    ? TOUCH_PIN_HIT_RADIUS_PX
    : DESKTOP_PIN_HIT_RADIUS_PX;
}

export function activeWireGesture(tool: string, direct: boolean): WireGestureKind {
  if (direct) return "direct";
  return tool === "wire" ? "tool" : null;
}

export function shouldCancelWireOnRelease(kind: WireGestureKind): boolean {
  return kind === "direct";
}

/** A wire can start at either end; all phases must attract the opposite role. */
export function preferredWireTargetDirection(
  origin: { dir: "in" | "out" | "inout" } | null,
): "in" | "out" | undefined {
  if (!origin || origin.dir === "in") return "out";
  return origin.dir === "out" ? "in" : undefined;
}
