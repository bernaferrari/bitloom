import type {
  SelectableComponent,
  SelectableWire,
  EditorPoint,
  ComponentSize,
} from "../selection/geometry";
import type { EditorSelection } from "../selection/model";
import type { PointerGesture } from "../gestures/state";
import { completeMarqueeGesture, type MarqueeCompletion } from "./pointerCompletion";
import type { WirePointerPin } from "./wirePointer";
import type { WireGestureKind } from "./magneticWiring";

export type PointerReleasePorts<TComponent extends SelectableComponent> = Readonly<{
  tool: string;
  wireGesture: WireGestureKind;
  wireOrigin: WirePointerPin | null;
  cursorWorld: EditorPoint;
  wireThreshold: number;
  findWireTarget: (point: EditorPoint) => WirePointerPin | null;
  buttonHeldId: string | null;
  drag: PointerGesture | null;
  components: readonly TComponent[];
  wires: readonly SelectableWire[];
  selection: EditorSelection;
  componentSize: (component: TComponent) => ComponentSize;
}>;

export type PointerReleasePlan = Readonly<{
  isWiring: boolean;
  cancelWire: boolean;
  wireTarget: WirePointerPin | null;
  releaseButtonId: string | null;
  marquee: MarqueeCompletion | null;
  endGestureUndo: boolean;
}>;

/** Resolve pointer-up effects without mutating Solid, Yjs, or the renderer. */
export function resolvePointerRelease<TComponent extends SelectableComponent>(
  ports: PointerReleasePorts<TComponent>,
): PointerReleasePlan {
  if (ports.wireGesture) {
    let wireTarget: WirePointerPin | null = null;
    if (ports.wireOrigin) {
      const moved = Math.hypot(
        ports.cursorWorld.x - ports.wireOrigin.x,
        ports.cursorWorld.y - ports.wireOrigin.y,
      );
      if (moved > ports.wireThreshold) {
        const candidate = ports.findWireTarget(ports.cursorWorld);
        if (
          candidate &&
          Math.hypot(candidate.x - ports.wireOrigin.x, candidate.y - ports.wireOrigin.y) > 1
        ) {
          wireTarget = candidate;
        }
      }
    }
    return {
      isWiring: true,
      cancelWire: ports.wireGesture === "direct" && !wireTarget,
      wireTarget,
      releaseButtonId: null,
      marquee: null,
      endGestureUndo: false,
    };
  }

  return {
    isWiring: false,
    cancelWire: false,
    wireTarget: null,
    releaseButtonId: ports.buttonHeldId,
    marquee: ports.drag
      ? completeMarqueeGesture(
          ports.drag,
          ports.components,
          ports.wires,
          ports.selection,
          ports.componentSize,
        )
      : null,
    endGestureUndo:
      ports.drag?.kind === "move" ||
      ports.drag?.kind === "wire-segment" ||
      ports.drag?.kind === "junction",
  };
}
