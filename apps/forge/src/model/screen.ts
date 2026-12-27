import { rotateLocal, rotatedSize } from "./geometry";
import type { Rot } from "./types";

/** Framebuffer and input share the same square, in any drawing units.
 * One tenth of each side is reserved for the bezel and pin labels. */
export function screenArea(width: number, height: number) {
  const size = Math.min(width, height) * 0.8;
  return { left: (width - size) / 2, top: (height - size) / 2, size };
}

export function screenPixel(
  x: number,
  y: number,
  width: number,
  height: number,
  resolution: number,
  rot: Rot = 0,
) {
  const { left, top, size } = screenArea(width, height);
  const bounds = rotatedSize(width, height, rot);
  const point = rotateLocal({ x, y }, bounds.w, bounds.h, ((4 - rot) % 4) as Rot);
  const column = Math.floor(((point.x - left) * resolution) / size);
  const row = Math.floor(((point.y - top) * resolution) / size);
  if (column < 0 || column >= resolution || row < 0 || row >= resolution) return;
  return row * resolution + column;
}
