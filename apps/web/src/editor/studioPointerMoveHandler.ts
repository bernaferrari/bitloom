import type { PointerGesture } from "./gestures/state";
import { preferredWireTargetDirection } from "./workspace/magneticWiring";
import { cameraForPanGesture, updateMarqueeGesture } from "./gestures/state";
import {
  planIdleHoverPaint,
  studioIdleHoverPreview,
  studioMoveCommands,
} from "./studioPointerMove";

export type StudioPointerMovePorts = Readonly<{
  ready: boolean;
  clientToScreen: (x: number, y: number) => { x: number; y: number };
  screenToWorld: (screen: { x: number; y: number }) => { x: number; y: number };
  setCursorWorld: (world: { x: number; y: number }) => void;
  setLastPointerWorld: (world: { x: number; y: number }) => void;
  setWireHintPosition: (screen: { x: number; y: number }) => void;
  setAwarenessCursor: (world: { x: number; y: number }) => void;
  snapToGrid: (world: { x: number; y: number }) => { x: number; y: number };
  drag: () => PointerGesture | null;
  setCamera: (camera: { x: number; y: number; zoom: number }) => void;
  bumpCamera: () => void;
  setDrag: (drag: PointerGesture) => void;
  components: () => readonly { id: string; locked?: boolean; x?: number; y?: number }[];
  snapMoveToAlignment: (
    ids: readonly string[],
    starts: Readonly<Record<string, { x: number; y: number }>>,
    origin: { x: number; y: number },
    world: { x: number; y: number },
  ) => { dx: number; dy: number; guides: unknown };
  setGuides: (guides: unknown) => void;
  grid: number;
  dispatchMove: (
    commands: readonly { type: "component.move"; id: string; position: { x: number; y: number } }[],
  ) => void;
  dispatchWireUpdate: (wireId: string, points: readonly { x: number; y: number }[]) => void;
  dispatchJunctionMove: (junctionId: string, position: { x: number; y: number }) => void;
  rerouteSegment: (
    points: readonly { x: number; y: number }[],
    segmentIndex: number,
    target: { x: number; y: number },
  ) => readonly { x: number; y: number }[];
  tool: () => string;
  directWireActive: () => boolean;
  magnetEnabled: () => boolean;
  nearestPin: (
    world: { x: number; y: number },
    prefer: "in" | "out" | undefined,
  ) => {
    x: number;
    y: number;
    compId: string;
    pinId: string;
    dir: "in" | "out" | "inout";
    width: number;
  } | null;
  nearestDirectPin: (world: {
    x: number;
    y: number;
  }) => ReturnType<StudioPointerMovePorts["nearestPin"]>;
  wireOrigin: () => {
    x: number;
    y: number;
    compId: string;
    pinId: string;
    dir: "in" | "out" | "inout";
    width: number;
  } | null;
  pinLabel: (compId: string, pinId: string) => string;
  validateConnection: (
    from: { componentId: string; pinId: string; direction: string; width: number },
    to: { componentId: string; pinId: string; direction: string; width: number },
  ) => { valid: boolean };
  setMagnet: (point: { x: number; y: number } | null) => void;
  setWireConnectionPreview: (preview: { valid: boolean } | null) => void;
  setWirePreviewPts: (points: readonly { x: number; y: number }[] | null) => void;
  setStatus: (status: string) => void;
  snapPinStatus: (label: string) => string;
  verdictCopy: (preview: { valid: boolean }) => string;
  orthogonalize: (
    from: { x: number; y: number },
    to: { x: number; y: number },
  ) => readonly { x: number; y: number }[];
  setHoverId: (id: string | null) => void;
  hitTest: (world: { x: number; y: number }) => string | null;
  scheduleRefresh: () => void;
  refresh: () => void;
}>;

export function applyStudioPointerMove(p: StudioPointerMovePorts, event: PointerEvent): void {
  if (!p.ready) return;
  const screen = p.clientToScreen(event.clientX, event.clientY);
  const world = p.screenToWorld(screen);
  p.setCursorWorld(world);
  p.setLastPointerWorld(world);
  p.setWireHintPosition(screen);
  p.setAwarenessCursor(p.snapToGrid(world));

  const drag = p.drag();
  if (drag?.kind === "pan") {
    const next = cameraForPanGesture(drag, { x: event.clientX, y: event.clientY });
    if (next) {
      p.setCamera(next);
      p.bumpCamera();
    }
    p.refresh();
    return;
  }
  if (drag?.kind === "marquee") {
    p.setDrag(updateMarqueeGesture(drag, world));
    p.refresh();
    return;
  }
  if (drag?.kind === "move") {
    // Use the camera conversion so a click stays a click at every zoom level.
    const threshold = p.screenToWorld({ x: screen.x + 5, y: screen.y });
    if (
      !drag.activated &&
      Math.hypot(world.x - drag.origin.x, world.y - drag.origin.y) <
        Math.hypot(threshold.x - world.x, threshold.y - world.y)
    )
      return;
    if (!drag.activated) p.setDrag({ ...drag, activated: true });
    const comps = new Map(p.components().map((component) => [component.id, component]));
    const { dx, dy, guides } = p.snapMoveToAlignment(drag.ids, drag.starts, drag.origin, world);
    p.setGuides(guides);
    const commands = studioMoveCommands({
      ids: drag.ids,
      starts: drag.starts,
      dx,
      dy,
      grid: p.grid,
      locked: (id) => !comps.has(id) || !!comps.get(id)?.locked,
    }).filter((command) => {
      const part = comps.get(command.id);
      return part?.x !== command.position.x || part?.y !== command.position.y;
    });
    if (commands.length) p.dispatchMove(commands);
    p.refresh();
    return;
  }
  if (drag?.kind === "wire-segment") {
    p.dispatchWireUpdate(
      drag.wireId,
      p.rerouteSegment(drag.points, drag.segmentIndex, p.snapToGrid(world)),
    );
    p.refresh();
    return;
  }
  if (drag?.kind === "junction") {
    p.dispatchJunctionMove(drag.junctionId, p.snapToGrid(world));
    p.refresh();
    return;
  }

  const tool = p.tool();
  const wiring = tool === "wire" || p.directWireActive();
  const origin = p.wireOrigin();
  const snap =
    wiring && (p.directWireActive() || p.magnetEnabled())
      ? p.directWireActive()
        ? p.nearestDirectPin(world)
        : p.nearestPin(world, preferredWireTargetDirection(origin))
      : null;
  const hover = studioIdleHoverPreview({
    tool,
    wiring,
    origin: origin ? { x: origin.x, y: origin.y } : null,
    snap: snap
      ? {
          x: snap.x,
          y: snap.y,
          valid: true,
          label: p.pinLabel(snap.compId, snap.pinId),
        }
      : null,
    world,
  });
  const paint = planIdleHoverPaint({
    hover,
    snap: snap ? { x: snap.x, y: snap.y } : null,
    tool,
    wiring,
    hasOrigin: !!origin,
  });
  if (!paint.validateWire) p.setMagnet(paint.magnet);
  if (paint.clearConnection) p.setWireConnectionPreview(null);
  if (paint.clearPreview) p.setWirePreviewPts(null);
  if (paint.validateWire && snap && origin) {
    const verdict = p.validateConnection(
      {
        componentId: origin.compId,
        pinId: origin.pinId,
        direction: origin.dir,
        width: origin.width,
      },
      { componentId: snap.compId, pinId: snap.pinId, direction: snap.dir, width: snap.width },
    );
    p.setWireConnectionPreview(verdict);
    p.setMagnet(verdict.valid ? paint.magnet : null);
    p.setStatus(verdict.valid ? p.snapPinStatus(paint.snapLabel ?? "") : p.verdictCopy(verdict));
    p.setWirePreviewPts(p.orthogonalize({ x: origin.x, y: origin.y }, paint.routeTo ?? snap));
  } else if (paint.routeTo && origin) {
    p.setWirePreviewPts(p.orthogonalize({ x: origin.x, y: origin.y }, paint.routeTo));
  }
  p.setHoverId(p.hitTest(world));
  p.scheduleRefresh();
}
