import * as THREE from "three";
import { fitLearningPose, type CameraRegion, type LearningPose } from "./learningCamera";
import type { PlacedPin } from "../model/geometry";
import { S } from "./three-util";

export type CameraAction = "fit" | "selection" | "in" | "out" | "reset" | "top" | "iso" | "left" | "right";
export interface CameraAvailability {
  ready: boolean;
  content: boolean;
  selection: boolean;
  zoomIn: boolean;
  zoomOut: boolean;
}
export const EMPTY_CAMERA_AVAILABILITY: CameraAvailability = {
  ready: false, content: false, selection: false, zoomIn: false, zoomOut: false,
};

/** Camera bounds include the cable entries and raised value anchors, not just the housing. */
export function componentCameraPoints(
  bounds: { x0: number; y0: number; x1: number; y1: number; top: number },
  pins: readonly PlacedPin[],
) {
  const points = [bounds.x0, bounds.x1].flatMap((x) => [bounds.y0, bounds.y1].flatMap((z) =>
    [0, bounds.top].map((height) => new THREE.Vector3(x * S, height, z * S)),
  ));
  for (const pin of pins) {
    // A sleeve is 0.055×0.05 world units plus bevel; the square also covers its rotated cross-section.
    for (const dx of [-.031, .031]) for (const dz of [-.031, .031])
      for (const height of [0, bounds.top + .055])
        points.push(new THREE.Vector3(pin.pos.x * S + dx, height, pin.pos.y * S + dz));
    // Port values are raised above the cap and sit just beyond the schematic pin.
    points.push(new THREE.Vector3((pin.pos.x + pin.dir.x * .65) * S, bounds.top + .055, (pin.pos.y + pin.dir.y * .65) * S));
  }
  return points;
}

/**
 * Names printed beside inputs (left) and outputs (right) are part of what must fit on screen: a phone
 * framed only the bodies and cut "Opposite" off at the edge. Same generous room as the 2D Fit.
 */
export function sideLabelCameraPoints(
  bounds: { x0: number; y0: number; x1: number; y1: number; top: number },
  label: string | undefined,
  side: "left" | "right" | null,
) {
  if (!label || !side) return [];
  const room = Math.min(14, label.length * 0.8 + 2);
  const x = side === "left" ? bounds.x0 - room : bounds.x1 + room;
  return [bounds.y0, bounds.y1].map((z) => new THREE.Vector3(x * S, bounds.top, z * S));
}

/** Frame real geometry at the current viewing angle, independently of the previous pan or zoom. */
export function frameCameraPose(
  pose: LearningPose,
  points: readonly THREE.Vector3[],
  width: number,
  height: number,
  region: CameraRegion,
  labelRoom: { x: number; y: number } = { x: 0, y: 0 },
): LearningPose {
  if (!points.length) return pose;
  const bounds = new THREE.Box3();
  for (const point of points) bounds.expandByPoint(point);
  const target = bounds.getCenter(new THREE.Vector3());
  const right = new THREE.Vector3().crossVectors(new THREE.Vector3(0, 1, 0), pose.dir).normalize();
  const up = new THREE.Vector3().crossVectors(pose.dir, right).normalize();
  const offset = new THREE.Vector3();
  let halfWidth = 0, halfHeight = 0, halfDepth = 0;
  for (const point of points) {
    offset.copy(point).sub(target);
    halfWidth = Math.max(halfWidth, Math.abs(offset.dot(right)));
    halfHeight = Math.max(halfHeight, Math.abs(offset.dot(up)));
    halfDepth = Math.max(halfDepth, Math.abs(offset.dot(pose.dir)));
  }
  const viewHeight = Math.max(0.2, 2 * halfHeight, 2 * halfWidth * height / Math.max(1, width));
  // Perspective depth needs room before projecting, otherwise the closest corner can be behind the lens.
  const depth = pose.fov > 0 ? 2 * halfDepth * Math.tan(THREE.MathUtils.degToRad(pose.fov / 2)) : 0;
  const padX = Math.min(labelRoom.x, Math.max(0, (region.w - 100) / 2));
  const padY = Math.min(labelRoom.y, Math.max(0, (region.h - 100) / 2));
  const contentRegion = { x: region.x + padX, y: region.y + padY, w: region.w - padX * 2, h: region.h - padY * 2 };
  return fitLearningPose({ ...pose, target, dir: pose.dir.clone(), vh: viewHeight * 1.08 + depth }, points, width, height, contentRegion);
}

/** The dock and keyboard use the same scale clamp as OrbitControls. */
export function scaledCameraPose(pose: LearningPose, factor: number, minHeight: number, maxHeight: number): LearningPose {
  return { ...pose, target: pose.target.clone(), dir: pose.dir.clone(), vh: Math.min(maxHeight, Math.max(minHeight, pose.vh * factor)) };
}

/** Editing controls track the first touch without moving the camera, so a second touch can join it. */
export function setCameraGestureEnabled(
  controls: { enabled: boolean; enablePan: boolean; enableRotate: boolean; enableZoom: boolean },
  editing: boolean,
  touch: boolean,
) {
  controls.enabled = !editing || touch;
  controls.enablePan = controls.enableRotate = controls.enableZoom = !editing;
}
