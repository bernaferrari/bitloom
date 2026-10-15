/** Plane UVs start at the lower-left. Engine/screens use top-left, row-major addresses.
 * Flip rows in the upload buffer explicitly; keep DataTexture.flipY false so typed-array
 * uploads do not depend on browser pixel-store flip behavior.
 */
export function framebufferTexelOffset(x: number, y: number, size: number): number {
  return ((size - 1 - y) * size + x) * 4;
}
