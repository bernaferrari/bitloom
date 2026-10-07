import {
  spatialRayPlanePoint,
  spatialScreenRay,
  zoomSpatialCamera,
  type SpatialCamera,
  type SpatialViewport,
} from "@signal-foundry/renderer/spatial";
import type { StudioViewMode } from "./StudioViewSwitcher";

type Position = { x: number; y: number };
export type BoardPointer = Position & {
  id: number;
  button: number;
  mode: StudioViewMode;
  shift?: boolean;
  alt?: boolean;
  ctrl?: boolean;
  meta?: boolean;
  padId?: string | undefined;
  netId?: string | undefined;
  deviceId?: string | undefined;
};
type TrackedPointer = BoardPointer & {
  start: Position;
  last: Position;
  moved: boolean;
  canClick: boolean;
};
export type BoardCameraMotion = {
  pan: boolean;
  dx: number;
  dy: number;
  zoom: number;
  anchor?: Position;
};

/** Click intent survives jitter, but never survives a camera gesture or a second pointer. */
export class BoardPointerGestures {
  private readonly pointers = new Map<number, TrackedPointer>();
  private multiple = false;
  private pinch: { center: Position; distance: number } | null = null;
  get ids(): number[] {
    return [...this.pointers.keys()];
  }
  get active(): boolean {
    return this.pointers.size > 0;
  }
  private measurement() {
    const iterator = this.pointers.values();
    const a = iterator.next().value,
      b = iterator.next().value;
    return a && b
      ? {
          center: { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 },
          distance: Math.hypot(b.x - a.x, b.y - a.y),
        }
      : null;
  }
  begin(pointer: BoardPointer): void {
    if (this.pointers.has(pointer.id)) this.suppressClick();
    this.pointers.set(pointer.id, {
      ...pointer,
      start: { x: pointer.x, y: pointer.y },
      last: { x: pointer.x, y: pointer.y },
      moved: false,
      canClick:
        pointer.button === 0 && !pointer.shift && !pointer.alt && !pointer.ctrl && !pointer.meta,
    });
    if (this.pointers.size > 1) {
      this.multiple = true;
      this.suppressClick();
    }
    this.pinch = this.measurement();
  }
  move(id: number, position: Position): BoardCameraMotion | null {
    const pointer = this.pointers.get(id);
    if (!pointer) return null;
    pointer.x = position.x;
    pointer.y = position.y;
    const pinch = this.measurement();
    if (pinch && this.pinch) {
      const previous = this.pinch;
      this.pinch = pinch;
      return {
        pan: true,
        dx: pinch.center.x - previous.center.x,
        dy: pinch.center.y - previous.center.y,
        anchor: pinch.center,
        zoom:
          previous.distance > 1 && pinch.distance > 1
            ? Math.max(0.5, Math.min(2, pinch.distance / previous.distance))
            : 1,
      };
    }
    if (
      !pointer.moved &&
      Math.hypot(position.x - pointer.start.x, position.y - pointer.start.y) <= 5
    )
      return null;
    const dx = position.x - pointer.last.x,
      dy = position.y - pointer.last.y;
    pointer.last = { ...position };
    pointer.moved = true;
    return {
      pan: this.multiple || pointer.mode !== "3d" || pointer.button !== 0 || !!pointer.shift,
      dx,
      dy,
      zoom: 1,
    };
  }
  end(id: number): BoardPointer | null {
    const pointer = this.pointers.get(id);
    if (!pointer) return null;
    this.pointers.delete(id);
    const click = !this.multiple && !pointer.moved && pointer.canClick ? pointer : null;
    this.pinch = this.measurement();
    for (const remaining of this.pointers.values())
      remaining.last = { x: remaining.x, y: remaining.y };
    if (!this.pointers.size) this.multiple = false;
    return click;
  }
  suppressClick(): void {
    for (const pointer of this.pointers.values()) {
      pointer.canClick = false;
      pointer.moved = true;
    }
  }
  cancel(): void {
    this.pointers.clear();
    this.multiple = false;
    this.pinch = null;
  }
}

/** Zoom about the pointer on the active workplane, in either projection. */
export function zoomBoardCameraAt(
  camera: SpatialCamera,
  viewport: SpatialViewport,
  pointer: Position,
  planeZ: number,
  factor: number,
): SpatialCamera {
  const next = zoomSpatialCamera(camera, factor);
  const before = spatialRayPlanePoint(spatialScreenRay(camera, viewport, pointer), planeZ);
  const after = spatialRayPlanePoint(spatialScreenRay(next, viewport, pointer), planeZ);
  if (!before || !after) return next;
  return {
    ...next,
    target: {
      x: next.target.x + before.x - after.x,
      y: next.target.y + before.y - after.y,
      z: next.target.z,
    },
  };
}
