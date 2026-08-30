import { wireIdAtPoint } from "./selection/connectivity";
import {
  componentIdsAtPoint,
  junctionIdAtPoint,
  screenPixelsToWorldDistance,
} from "./selection/hitTesting";

/** Structural canvas guides are selected through document structure, not blank canvas space. */
export function componentParticipatesInCanvasHit(component: { typeId?: string }): boolean {
  return component.typeId !== "C-CONTRACT";
}

export function studioHitComponents<
  T extends { id: unknown; x: number; y: number; typeId?: string },
>(
  components: readonly T[],
  sizeOf: (component: T) => { w: number; h: number },
): { id: string; x: number; y: number; width: number; height: number }[] {
  return components.filter(componentParticipatesInCanvasHit).map((component) => {
    const size = sizeOf(component);
    return {
      id: String(component.id),
      x: component.x,
      y: component.y,
      width: size.w,
      height: size.h,
    };
  });
}

export function studioHitTest(
  world: { x: number; y: number },
  hits: { id: string; x: number; y: number; width: number; height: number }[],
  zoom: number,
): string | null {
  return componentIdsAtPoint(world, hits, screenPixelsToWorldDistance(6, zoom))[0] ?? null;
}

export function studioHitTestAll(
  world: { x: number; y: number },
  hits: { id: string; x: number; y: number; width: number; height: number }[],
  zoom: number,
): string[] {
  return componentIdsAtPoint(world, hits, screenPixelsToWorldDistance(6, zoom));
}

export function studioSelectionPinOwners<T extends { id: unknown }>(
  components: readonly T[],
  pinsOf: (component: T) => readonly { x: number; y: number }[],
): { id: string; pins: { x: number; y: number }[] }[] {
  return components.map((component) => ({
    id: String(component.id),
    pins: pinsOf(component).map(({ x, y }) => ({ x, y })),
  }));
}

export function studioHitTestWire(
  world: { x: number; y: number },
  wires: readonly { id?: unknown; points: number[] }[],
  zoom: number,
  thresholdPx = 7,
): string | null {
  return wireIdAtPoint(
    world,
    wires.map((wire) => ({ id: String(wire.id ?? ""), points: wire.points })),
    screenPixelsToWorldDistance(thresholdPx, zoom),
  );
}

export function studioHitTestJunction(
  world: { x: number; y: number },
  junctions: readonly { id?: unknown; x: number; y: number }[],
  zoom: number,
  thresholdPx = 10,
): string | null {
  return junctionIdAtPoint(
    world,
    junctions.map((junction) => ({ id: String(junction.id ?? ""), x: junction.x, y: junction.y })),
    screenPixelsToWorldDistance(thresholdPx, zoom),
  );
}
