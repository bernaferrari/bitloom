import { busAppearance } from "../render/busAppearance";
import { G } from "../model/types";
import { signalFocus, type SignalDetail } from "../render/signalPresentation";
import { signalAnnotationScope, type SignalAnnotationScope } from "../render/signalAnnotationScope";
import { focusedSignalWires } from "../render/signalTrafficScope";
import { intersects, viewRect, type PartInfo, type PinInfo, type Scene, type WireInfo } from "./scene";

export const SIGNAL_PART_CAP = 32;
export const SIGNAL_PIN_CAP = 128;
export const SIGNAL_PACKET_CAP = 48;

export interface SignalCamera { x: number; y: number; zoom: number }
export interface ScreenBox { x: number; y: number; w: number; h: number }
export interface SignalSelection { parts: PartInfo[]; wires: WireInfo[]; focus: Set<string> | null; scope: SignalAnnotationScope | null }

export function signalPinLabelWidth(pin: PinInfo, fanout: number) {
  const chars = pin.spec.width <= 4 ? pin.spec.width : Math.max(Math.ceil(pin.spec.width / 4) + 2, 7);
  return Math.max(24, chars * 7 + 12) + (fanout > 1 ? String(fanout).length * 7 + 21 : 0);
}

/** Transport follows inspected routes; annotation context stays selection-specific. */
export function focusedSignals(scene: Scene, selected: readonly string[], camera: SignalCamera, width: number, height: number, detail: SignalDetail = "contextual"): SignalSelection {
  const ids = new Set(selected.filter((id) => scene.partById.has(id)));
  for (const id of selected) {
    const wire = scene.wireById.get(id);
    if (wire) { ids.add(wire.wire.from.part); ids.add(wire.wire.to.part); }
  }
  const focus = signalFocus([...ids], detail);
  const scope = signalAnnotationScope(scene.project, scene.circuit.id, selected, detail);
  const quiet = focus?.size === 0;
  const priority = new Set(ids);
  for (const wire of scene.wires) if (ids.has(wire.wire.from.part) || ids.has(wire.wire.to.part)) {
    priority.add(wire.wire.from.part); priority.add(wire.wire.to.part);
    if (focus?.size) {
      if (focus.size < SIGNAL_PART_CAP && scene.partById.has(wire.wire.from.part)) focus.add(wire.wire.from.part);
      if (focus.size < SIGNAL_PART_CAP && scene.partById.has(wire.wire.to.part)) focus.add(wire.wire.to.part);
    }
  }
  const traffic = focusedSignalWires(scene.circuit, selected, focus);
  const neighbourhood = focus?.size ? new Set([...focus].slice(0, SIGNAL_PART_CAP)) : null;
  const wires: WireInfo[] = [];
  const view = viewRect(camera, width, height, 20);
  for (const wire of scene.wires) {
    if (traffic && !traffic.has(wire.wire.id)) continue;
    if (focus?.size && !focus.has(wire.wire.from.part) && !focus.has(wire.wire.to.part)) continue;
    if (!intersects(wire, view)) continue;
    if (neighbourhood) {
      if (neighbourhood.size < SIGNAL_PART_CAP) neighbourhood.add(wire.wire.from.part);
      if (neighbourhood.size < SIGNAL_PART_CAP) neighbourhood.add(wire.wire.to.part);
      if (!neighbourhood.has(wire.wire.from.part) || !neighbourhood.has(wire.wire.to.part)) continue;
    }
    wires.push(wire);
  }
  const parts = quiet ? [] : scene.parts.filter((part) => (scope ? scope.parts.has(part.part.id) : !neighbourhood || neighbourhood.has(part.part.id)) && intersects(part, view));
  parts.sort((a, b) => (ids.has(b.part.id) ? 2 : priority.has(b.part.id) ? 1 : 0) - (ids.has(a.part.id) ? 2 : priority.has(a.part.id) ? 1 : 0));
  return { parts: parts.slice(0, SIGNAL_PART_CAP), wires, focus, scope };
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

export const BUS_WIDTH_FONT_SIZE = 9;

/** One geometry for the painted slash/width and the space it reserves for other annotations. */
export function busWidthBadge(wire: WireInfo) {
  // Next to the driver, on the first straight run long enough to hold it clear of bends and junctions.
  let k = 0;
  for (let i = 0; i < Math.min(3, wire.px.length - 1); i++) {
    const length = (wire.cum[i + 1] ?? 0) - (wire.cum[i] ?? 0);
    if (length >= 18) { k = i; break; }
    if (length > (wire.cum[k + 1] ?? 0) - (wire.cum[k] ?? 0)) k = i;
  }
  const a = wire.px[k]!;
  const b = wire.px[k + 1] ?? a;
  const run = (wire.cum[k + 1] ?? 12) - (wire.cum[k] ?? 0);
  const horizontal = Math.abs(b.y - a.y) < 0.01;
  const distance = Math.min(k === 0 ? 10 : run / 2, run * 0.5);
  const x = a.x + (horizontal ? Math.sign(b.x - a.x) || 1 : 0) * distance;
  const y = a.y + (horizontal ? 0 : Math.sign(b.y - a.y) || 1) * distance;
  const clear = busAppearance(wire.width).stroke / 2 + BUS_WIDTH_FONT_SIZE * 0.75;
  const text = busAppearance(wire.width).label;
  // Keep two-digit widths centred over the slash. Offsetting them to the
  // right would run into a crossing just two grid steps from the driver.
  const label = horizontal ? { x: x + (text.length === 1 ? 4 : 0), y: y - clear, text } : { x: x + clear + text.length * 2.5, y, text };
  // Mono glyphs are narrower than 0.65em; include a small stroke/antialias margin as well.
  const halfWidth = label.text.length * BUS_WIDTH_FONT_SIZE * 0.65 / 2 + 1;
  const left = Math.min(x - 5, label.x - halfWidth);
  const top = Math.min(y - 5, label.y - BUS_WIDTH_FONT_SIZE / 2 - 1);
  const right = Math.max(x + 5, label.x + halfWidth);
  const bottom = Math.max(y + 5, label.y + BUS_WIDTH_FONT_SIZE / 2 + 1);
  return { x, y, horizontal, label, bounds: { x: left, y: top, w: right - left, h: bottom - top } };
}

export function busWidthBadgeBox(wire: WireInfo, camera: SignalCamera): ScreenBox | null {
  if (camera.zoom < 1 || wire.width <= 1 || wire.len <= 40 || wire.mismatch) return null;
  const { bounds } = busWidthBadge(wire);
  return { ...screenPoint(bounds.x, bounds.y, camera), w: bounds.w * camera.zoom, h: bounds.h * camera.zoom };
}
