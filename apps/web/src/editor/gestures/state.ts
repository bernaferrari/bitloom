import type { EditorPoint } from "../selection/geometry";
import type { CameraState } from "../workspace/camera";

export type PointerGesture =
  | Readonly<{
      kind: "move";
      ids: readonly string[];
      origin: EditorPoint;
      starts: Readonly<Record<string, EditorPoint>>;
      /** A body click becomes movement only after crossing the screen threshold. */
      activated?: boolean;
    }>
  | Readonly<{
      kind: "wire-segment";
      wireId: string;
      segmentIndex: number;
      points: readonly EditorPoint[];
    }>
  | Readonly<{ kind: "junction"; junctionId: string; origin: EditorPoint }>
  | Readonly<{ kind: "marquee"; start: EditorPoint; current: EditorPoint; additive: boolean }>
  | Readonly<{ kind: "pan"; screenStart: EditorPoint; cameraStart: CameraState }>;

export function beginMoveGesture(
  ids: readonly string[],
  origin: EditorPoint,
  starts: Readonly<Record<string, EditorPoint>>,
): PointerGesture {
  return { kind: "move", ids: [...ids], origin, starts: { ...starts } };
}

export function beginMarqueeGesture(start: EditorPoint, additive: boolean): PointerGesture {
  return { kind: "marquee", start, current: start, additive };
}

export function beginWireSegmentGesture(
  wireId: string,
  segmentIndex: number,
  points: readonly EditorPoint[],
): PointerGesture {
  return {
    kind: "wire-segment",
    wireId,
    segmentIndex,
    points: points.map((point) => ({ ...point })),
  };
}

export function beginJunctionGesture(junctionId: string, origin: EditorPoint): PointerGesture {
  return { kind: "junction", junctionId, origin: { ...origin } };
}

export function updateMarqueeGesture(
  gesture: PointerGesture,
  current: EditorPoint,
): PointerGesture {
  return gesture.kind === "marquee" ? { ...gesture, current } : gesture;
}

export function beginPanGesture(
  screenStart: EditorPoint,
  cameraStart: CameraState,
): PointerGesture {
  return { kind: "pan", screenStart, cameraStart };
}

export function cameraForPanGesture(
  gesture: PointerGesture,
  screenCurrent: EditorPoint,
): CameraState | null {
  if (gesture.kind !== "pan") return null;
  const { cameraStart, screenStart } = gesture;
  return {
    ...cameraStart,
    x: cameraStart.x - (screenCurrent.x - screenStart.x) / cameraStart.zoom,
    y: cameraStart.y - (screenCurrent.y - screenStart.y) / cameraStart.zoom,
  };
}
