import { G } from "../model/types";
import { SelectionBoundsAccumulator } from "../render/selectionBounds";
import { screenPoint, signalPinLabelWidth, type SignalCamera } from "./signalLayout";
import type { PinInfo, Scene } from "./scene";

/** Stable, pre-overlay envelope: moving a panel cannot shrink the bounds it must avoid. */
export function selectionBounds2D(scene: Scene, selected: readonly string[], camera: SignalCamera, signals: boolean) {
  const bounds = new SelectionBoundsAccumulator();
  const pins = new Set<PinInfo>();
  for (const id of selected) {
    const part = scene.partById.get(id);
    if (part) {
      const at = screenPoint(part.x0 * G, part.y0 * G, camera);
      bounds.include(at.x, at.y, (part.x1 - part.x0) * G * camera.zoom, (part.y1 - part.y0) * G * camera.zoom);
      for (const pin of part.pins) pins.add(pin);
    }
    const wire = scene.wireById.get(id);
    if (wire) {
      for (const point of wire.px) {
        const at = screenPoint(point.x, point.y, camera);
        bounds.include(at.x - 4, at.y - 4, 8, 8);
      }
      const from = scene.pinByKey.get(`${wire.wire.from.part}:${wire.wire.from.pin}`), to = scene.pinByKey.get(`${wire.wire.to.part}:${wire.wire.to.pin}`);
      if (from) pins.add(from);
      if (to) pins.add(to);
    }
  }
  for (const pin of pins) {
    const at = screenPoint(pin.pos.x * G, pin.pos.y * G, camera);
    bounds.include(at.x - 4, at.y - 4, 8, 8);
    if (!signals) continue;
    const width = signalPinLabelWidth(pin, pin.spec.dir === "out" ? scene.fanout.get(pin.key) ?? 0 : 0);
    const distance = width / 2 + 10;
    for (const offset of [-40, 40]) {
      bounds.include(at.x + pin.dir.x * distance - pin.dir.y * offset - width / 2, at.y + pin.dir.y * distance + pin.dir.x * offset - 9, width, 18);
    }
  }
  return bounds.value;
}
