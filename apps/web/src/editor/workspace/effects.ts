import { createCamera, formatZoom, zoomAt, type CanvasRenderer } from "@signal-foundry/renderer";
import type { SelectionBounds } from "../selection/geometry";
import { centerCameraOnBounds, fitCameraToBounds, revealCameraBounds } from "./camera";
import { visibleCanvasViewport } from "./visibleViewport";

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
      const unit =
        event.deltaMode === 1
          ? 16
          : event.deltaMode === 2
            ? ports.viewport()?.clientHeight || 800
            : 1;
      const camera = renderer.getCamera();
      if (event.shiftKey || Math.abs(event.deltaX) > Math.abs(event.deltaY)) {
        commit({
          ...camera,
          x: camera.x + ((event.deltaX || event.deltaY) * unit) / camera.zoom,
          y: camera.y,
        });
      } else {
        const delta = Math.max(-600, Math.min(600, event.deltaY * unit));
        commit(
          zoomAt(camera, Math.exp(-delta * (event.ctrlKey ? 0.006 : 0.0015)), screen.x, screen.y),
        );
      }
    },
    fit() {
      const viewport = ports.viewport();
      const { bounds, selectionOnly } = ports.bounds();
      if (!viewport || !bounds) return ports.onStatus("empty-frame");
      const area = visibleCanvasViewport(viewport);
      const camera = fitCameraToBounds(bounds, area, {
        padding: 48,
        minimumSpan: 80,
        minZoom: 0.25,
        maxZoom: 4,
      });
      commit({ ...camera, x: camera.x - area.x / camera.zoom, y: camera.y - area.y / camera.zoom });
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
    reveal() {
      const renderer = ports.renderer();
      const viewport = ports.viewport();
      const { bounds } = ports.bounds();
      if (!renderer || !viewport || !bounds) return;
      const current = renderer.getCamera();
      const camera = revealCameraBounds(bounds, visibleCanvasViewport(viewport), current);
      if (camera.x !== current.x || camera.y !== current.y) commit(camera);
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
      const rect = ports.viewport()?.getBoundingClientRect();
      if (current && rect)
        commit(zoomAt(current, 1 / current.zoom, rect.width / 2, rect.height / 2));
    },
  };
}
