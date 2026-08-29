import {
  componentIdsInRect,
  wireIdsInRect,
  type SelectableComponent,
  type SelectableWire,
} from "../selection/geometry";
import { applyMarqueeSelection, type EditorSelection } from "../selection/model";
import type { PointerGesture } from "../gestures/state";

export type MarqueeCompletion = Readonly<{
  selection: EditorSelection;
  hitComponentCount: number;
  hitWireCount: number;
  additive: boolean;
}>;

/** Complete a marquee without mutating Solid/Yjs state. */
export function completeMarqueeGesture<T extends SelectableComponent>(
  gesture: PointerGesture,
  components: readonly T[],
  wires: readonly SelectableWire[],
  current: EditorSelection,
  componentSize: (component: T) => Readonly<{ w: number; h: number }>,
): MarqueeCompletion | null {
  if (gesture.kind !== "marquee") return null;
  const componentIds = componentIdsInRect(
    gesture.start,
    gesture.current,
    components,
    componentSize,
  );
  const wireIds = wireIdsInRect(gesture.start, gesture.current, wires);
  return {
    selection: applyMarqueeSelection(current, { componentIds, wireIds }, gesture.additive),
    hitComponentCount: componentIds.length,
    hitWireCount: wireIds.length,
    additive: gesture.additive,
  };
}
