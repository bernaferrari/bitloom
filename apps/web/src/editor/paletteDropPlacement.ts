import type { CanvasRenderer } from "@signal-foundry/renderer";
import { screenToWorld, snapToGrid } from "@signal-foundry/renderer";

export type PaletteDropClientPoint = Readonly<{
  clientX: number;
  clientY: number;
  pointerType: string;
}>;

type DropRenderer = Pick<CanvasRenderer, "clientToScreen" | "getCamera">;
type DropBounds = Pick<DOMRect, "left" | "right" | "top" | "bottom">;

/** Resolve a palette drop through the renderer's live viewport and camera transforms. */
export function paletteDropWorldPoint(
  renderer: DropRenderer,
  canvasBounds: DropBounds,
  point: PaletteDropClientPoint,
  grid = 10,
): { x: number; y: number } | null {
  if (
    point.clientX < canvasBounds.left ||
    point.clientX > canvasBounds.right ||
    point.clientY < canvasBounds.top ||
    point.clientY > canvasBounds.bottom
  ) {
    return null;
  }
  const screen = renderer.clientToScreen(point.clientX, point.clientY);
  return snapToGrid(screenToWorld(renderer.getCamera(), screen), grid);
}
