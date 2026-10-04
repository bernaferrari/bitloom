import { cameraForBounds, type Camera } from "@signal-foundry/renderer";

export type CircuitFitBounds = { minX: number; minY: number; maxX: number; maxY: number };

const NON_FOCAL_FIT_COMPONENTS = new Set(["C-CONTRACT"]);

/** Structural guides affect mission scope, not the camera's content hierarchy. */
export function componentParticipatesInFit(component: { typeId: string }): boolean {
  return !NON_FOCAL_FIT_COMPONENTS.has(component.typeId);
}

export function emptyCircuitBounds(): CircuitFitBounds {
  return { minX: 0, minY: 0, maxX: 480, maxY: 320 };
}

export function componentFitSize(
  component: { typeId: string; code?: string },
  measure: (component: { typeId: string; code?: string }) => { width: number; height: number },
): { width: number; height: number } {
  try {
    return measure(component);
  } catch {
    return { width: 40, height: 28 };
  }
}

export function expandCircuitBounds(
  bounds: CircuitFitBounds,
  components: readonly { x: number; y: number; typeId: string; code?: string }[],
  wires: readonly { points: number[] }[],
  measure: (component: { typeId: string; code?: string }) => { width: number; height: number },
): CircuitFitBounds {
  let { minX, minY, maxX, maxY } = bounds;
  for (const component of components) {
    if (!componentParticipatesInFit(component)) continue;
    const size = componentFitSize(component, measure);
    minX = Math.min(minX, component.x - 24);
    minY = Math.min(minY, component.y - 24);
    maxX = Math.max(maxX, component.x + size.width + 24);
    maxY = Math.max(maxY, component.y + size.height + 24);
  }
  for (const wire of wires) {
    for (let i = 0; i + 1 < wire.points.length; i += 2) {
      minX = Math.min(minX, wire.points[i]! - 12);
      minY = Math.min(minY, wire.points[i + 1]! - 12);
      maxX = Math.max(maxX, wire.points[i]! + 12);
      maxY = Math.max(maxY, wire.points[i + 1]! + 12);
    }
  }
  return Number.isFinite(minX) ? { minX, minY, maxX, maxY } : emptyCircuitBounds();
}

export function cameraForCircuitBounds(
  bounds: CircuitFitBounds,
  viewport: { w: number; h: number; x?: number; y?: number },
  pad: number,
): Camera {
  // Small teaching circuits should read as the subject of the screen, not as
  // tiny objects lost inside it. Scale the fit ceiling with the viewport so a
  // desktop gets a generous learning-stage composition without crowding a
  // compact window.
  const maximumZoom = Math.min(3, Math.max(2, viewport.w / 480));
  const camera = cameraForBounds(
    {
      x: bounds.minX,
      y: bounds.minY,
      w: Math.max(120, bounds.maxX - bounds.minX),
      h: Math.max(80, bounds.maxY - bounds.minY),
    },
    viewport,
    pad,
    0.28,
    maximumZoom,
  );
  return {
    ...camera,
    x: camera.x - (viewport.x ?? 0) / camera.zoom,
    y: camera.y - (viewport.y ?? 0) / camera.zoom,
  };
}

export function fitCircuitMotion(reduced: boolean): "immediate" | "lerp" {
  return reduced ? "immediate" : "lerp";
}

export function fitFallbackCamera(): { x: number; y: number; zoom: number } {
  return { x: -20, y: -10, zoom: 0.95 };
}

export function applyFitCircuitToView(p: {
  ready: boolean;
  pad: number;
  components: readonly { x: number; y: number; typeId: string; code?: string }[];
  wires: readonly { points: number[] }[];
  measure: (component: { typeId: string; code?: string }) => { width: number; height: number };
  viewport: { w: number; h: number; x?: number; y?: number };
  getCamera: () => { x: number; y: number; zoom: number };
  setCamera: (camera: { x: number; y: number; zoom: number }) => void;
  reducedMotion: boolean;
  lerp: (
    from: { x: number; y: number; zoom: number },
    to: { x: number; y: number; zoom: number },
    t: number,
  ) => { x: number; y: number; zoom: number };
  bump: (zoom: number) => void;
  refresh: () => void;
  now: () => number;
  frame: (cb: (now: number) => void) => void;
  fallback: (error: unknown) => void;
}): (() => void) | undefined {
  if (!p.ready) return;
  try {
    const bounds = expandCircuitBounds(
      { minX: Infinity, minY: Infinity, maxX: -Infinity, maxY: -Infinity },
      p.components,
      p.wires,
      p.measure,
    );
    const target = cameraForCircuitBounds(bounds, p.viewport, p.pad);
    const from = p.getCamera();
    if (fitCircuitMotion(p.reducedMotion) === "immediate") {
      p.setCamera(target);
      p.bump(target.zoom);
      p.refresh();
      return;
    }
    const t0 = p.now();
    let cancelled = false;
    const step = (now: number) => {
      if (cancelled) return;
      const t = Math.min(1, (now - t0) / 280);
      const cam = p.lerp(from, target, t);
      p.setCamera(cam);
      p.bump(cam.zoom);
      p.refresh();
      if (t < 1) p.frame(step);
    };
    p.frame(step);
    return () => {
      cancelled = true;
    };
  } catch (error) {
    p.fallback(error);
  }
}
