import { G } from "../model/types";
import { signalFocus } from "../render/signalPresentation";
import { intersects, viewRect, type PartInfo, type Scene, type WireInfo } from "./scene";

export const SIGNAL_PART_CAP = 32;
export const SIGNAL_PIN_CAP = 128;
export const SIGNAL_PACKET_CAP = 48;

export interface SignalCamera { x: number; y: number; zoom: number }
export interface ScreenBox { x: number; y: number; w: number; h: number }
export interface SignalSelection { parts: PartInfo[]; wires: WireInfo[]; focus: Set<string> | null }

/** A selected wire explains its endpoints; a selected component explains one connected neighbourhood. */
export function focusedSignals(scene: Scene, selected: readonly string[], camera: SignalCamera, width: number, height: number): SignalSelection {
  const ids = new Set(selected.filter((id) => scene.partById.has(id)));
  for (const id of selected) {
    const wire = scene.wireById.get(id);
    if (wire) { ids.add(wire.wire.from.part); ids.add(wire.wire.to.part); }
  }
  const focus = signalFocus(scene.parts.length, [...ids]);
  if (focus?.size === 0) return { parts: [], wires: [], focus };
  const neighbourhood = focus ? new Set([...focus].slice(0, SIGNAL_PART_CAP)) : null;
  const wires: WireInfo[] = [];
  const view = viewRect(camera, width, height, 20);
  for (const wire of scene.wires) {
    if (focus && !focus.has(wire.wire.from.part) && !focus.has(wire.wire.to.part)) continue;
    if (!intersects(wire, view)) continue;
    if (neighbourhood) {
      if (neighbourhood.size < SIGNAL_PART_CAP) neighbourhood.add(wire.wire.from.part);
      if (neighbourhood.size < SIGNAL_PART_CAP) neighbourhood.add(wire.wire.to.part);
      if (!neighbourhood.has(wire.wire.from.part) || !neighbourhood.has(wire.wire.to.part)) continue;
    }
    wires.push(wire);
  }
  const parts = scene.parts.filter((part) => (!neighbourhood || neighbourhood.has(part.part.id)) && intersects(part, view));
  parts.sort((a, b) => Number(!!focus?.has(b.part.id)) - Number(!!focus?.has(a.part.id)));
  return { parts: parts.slice(0, SIGNAL_PART_CAP), wires, focus };
}

export function screenPoint(x: number, y: number, camera: SignalCamera) {
  return { x: (x - camera.x) * camera.zoom, y: (y - camera.y) * camera.zoom };
}

export function overlaps(a: ScreenBox, b: ScreenBox, gap = 2) {
  return a.x < b.x + b.w + gap && a.x + a.w + gap > b.x && a.y < b.y + b.h + gap && a.y + a.h + gap > b.y;
}

export function partScreenBox(part: PartInfo, camera: SignalCamera): ScreenBox {
  const point = screenPoint(part.x0 * G, part.y0 * G, camera);
  return { ...point, w: (part.x1 - part.x0) * G * camera.zoom, h: (part.y1 - part.y0) * G * camera.zoom };
}
