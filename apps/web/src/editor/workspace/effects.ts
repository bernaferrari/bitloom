import { createCamera, formatZoom, zoomAt, type CanvasRenderer } from "@signal-foundry/renderer";
import type { SelectionBounds } from "../selection/geometry";
import { centerCameraOnBounds, fitCameraToBounds } from "./camera";

export interface CameraEffectsPorts {
  renderer: () => CanvasRenderer | null;
  viewport: () => HTMLElement | null;
  bounds: () => { bounds: SelectionBounds | null; selectionOnly: boolean };
  onZoom: (label: string) => void;
  onStatus: (
    kind: "empty-frame" | "empty-center" | "framed-selection" | "framed-all" | "centered",
  ) => void;
  onRefresh: () => void;
}

export function createCameraEffects(ports: CameraEffectsPorts) {
  const commit = (camera: ReturnType<typeof createCamera>) => {
    ports.renderer()?.setCamera(camera);
    ports.onZoom(formatZoom(camera.zoom));
    ports.onRefresh();
  };
  return {
    wheel(event: WheelEvent) {
      const renderer = ports.renderer();
      if (!renderer) return;
      event.preventDefault();
      const screen = renderer.clientToScreen(event.clientX, event.clientY);
      commit(zoomAt(renderer.getCamera(), Math.exp(-event.deltaY * 0.0015), screen.x, screen.y));
    },
    fit() {
      const viewport = ports.viewport();
      const { bounds, selectionOnly } = ports.bounds();
      if (!viewport || !bounds) return ports.onStatus("empty-frame");
      commit(
        fitCameraToBounds(bounds, viewport.getBoundingClientRect(), {
          padding: 48,
          minimumSpan: 80,
          minZoom: 0.25,
          maxZoom: 4,
        }),
      );
      ports.onStatus(selectionOnly ? "framed-selection" : "framed-all");
    },
    center() {
      const renderer = ports.renderer();
      const viewport = ports.viewport();
      const { bounds } = ports.bounds();
      if (!renderer || !viewport || !bounds) return ports.onStatus("empty-center");
      commit(
        centerCameraOnBounds(bounds, viewport.getBoundingClientRect(), renderer.getCamera().zoom),
      );
      ports.onStatus("centered");
    },
    nudge(direction: 1 | -1) {
      const renderer = ports.renderer();
      const viewport = ports.viewport();
      if (!renderer || !viewport) return;
      const rect = viewport.getBoundingClientRect();
      commit(
        zoomAt(
          renderer.getCamera(),
          direction > 0 ? 1.12 : 1 / 1.12,
          rect.width / 2,
          rect.height / 2,
        ),
      );
    },
    reset() {
      const current = ports.renderer()?.getCamera();
      if (current) commit(createCamera({ x: current.x, y: current.y, zoom: 1 }));
    },
  };
}
