import { screenToWorld, snapToGrid } from "@signal-foundry/renderer";
import { uiText as t, type LocaleId } from "../lib/i18n";
import { wireMagnetPx } from "../lib/firstHour";
import { snapMoveToAlignment } from "./selection/alignment";
import { rerouteOrthogonalSegment, validateConnection } from "./wiring/connection";
import { componentDisplayName } from "./labels";
import { applyStudioPointerMove, type StudioPointerMovePorts } from "./studioPointerMoveHandler";
import type { PointerGesture } from "./gestures/state";
import type { OpaqueStudioSession } from "./studioAppSession";

const GRID = 10;
const MAGNET = 26;

// The app `s` object is a live closure; builders stay structural (same as studioAppSession).
interface PointerMoveHostView {
  getRenderer: () =>
    | {
        clientToScreen(x: number, y: number): { x: number; y: number };
        getCamera(): { x: number; y: number; zoom: number };
        setCamera(camera: { x: number; y: number; zoom: number }): void;
      }
    | undefined;
  getBinding: () => unknown;
  getAwareness: () => { setLocalStateField(field: string, value: unknown): void } | undefined;
  localeId: () => LocaleId;
  activeMission: () => { id?: string } | null;
  setCursorWorld: StudioPointerMovePorts["setCursorWorld"];
  setLastPointerWorld: StudioPointerMovePorts["setLastPointerWorld"];
  setWireHintPosition: StudioPointerMovePorts["setWireHintPosition"];
  drag: () => PointerGesture | null;
  setCameraRevision: (update: (revision: number) => number) => void;
  setDrag: (drag: PointerGesture) => void;
  components: () => readonly { id: string; locked?: boolean }[];
  componentSize: (component: never) => { w: number; h: number };
  dispatchDocumentCommand: (command: unknown) => unknown;
  dispatchGestureDocumentCommand: (command: unknown) => void;
  tool: () => string;
  directWireActive: () => boolean;
  magnetEnabled: () => boolean;
  nearestPin: (
    world: { x: number; y: number },
    maxDistPx?: number,
    prefer?: "in" | "out",
  ) => StudioPointerMovePorts["nearestPin"] extends (...args: never[]) => infer R ? R : never;
  nearestDirectPin: (
    world: { x: number; y: number },
    maxDistPx: number,
  ) => StudioPointerMovePorts["nearestPin"] extends (...args: never[]) => infer R ? R : never;
  getWireOrigin: () => StudioPointerMovePorts["wireOrigin"] extends () => infer R ? R : never;
  validateConnection: StudioPointerMovePorts["validateConnection"];
  setMagnet: (point: { x: number; y: number } | null) => void;
  setWireConnectionPreview: (preview: { valid: boolean } | null) => void;
  setWirePreviewPts: (points: readonly { x: number; y: number }[] | null) => void;
  setGuides: StudioPointerMovePorts["setGuides"];
  setStatus: (status: string) => void;
  connectionVerdictCopy: (verdict: unknown) => string;
  orthogonalize: StudioPointerMovePorts["orthogonalize"];
  setHoverId: (id: string | null) => void;
  hitTest: (world: { x: number; y: number }) => string | null;
  hoverRafRef: { get(): number; set(next: number): void };
  refresh: () => void;
}

function session(s: OpaqueStudioSession): PointerMoveHostView {
  return s as unknown as PointerMoveHostView;
}

/** App-closure ports for the pointer-move wrapper (verbatim move of onPointerMove). */
export function createStudioPointerMoveAction(bag: OpaqueStudioSession): (e: PointerEvent) => void {
  const s = session(bag);
  return (e) =>
    applyStudioPointerMove(
      {
        // Pointer feedback belongs to the mounted canvas, not to persistence.
        // A transient document rebind must not freeze cursor, drag, or magnetic
        // target feedback while the renderer is still interactive.
        ready: !!s.getRenderer(),
        clientToScreen: (x, y) =>
          s.getRenderer() ? s.getRenderer()!.clientToScreen(x, y) : { x: 0, y: 0 },
        screenToWorld: (screen) =>
          s.getRenderer() ? screenToWorld(s.getRenderer()!.getCamera(), screen) : screen,
        setCursorWorld: s.setCursorWorld,
        setLastPointerWorld: s.setLastPointerWorld,
        setWireHintPosition: s.setWireHintPosition,
        setAwarenessCursor: (world) => s.getAwareness()?.setLocalStateField("cursor", world),
        snapToGrid: (world) => snapToGrid(world, GRID),
        drag: s.drag,
        setCamera: (camera) => {
          if (s.getRenderer()) s.getRenderer()!.setCamera(camera);
        },
        bumpCamera: () => s.setCameraRevision((revision) => revision + 1),
        setDrag: s.setDrag,
        components: s.components,
        snapMoveToAlignment: (ids, starts, origin, world) =>
          snapMoveToAlignment(ids, starts, origin, world, s.components() as never, s.componentSize),
        setGuides: s.setGuides,
        grid: GRID,
        dispatchMove: (commands) => {
          if (commands.length) {
            s.dispatchGestureDocumentCommand({
              type: "batch",
              commands: commands.map((command) => ({
                type: "component.move" as const,
                id: command.id as never,
                position: command.position,
              })),
            });
          }
        },

        dispatchWireUpdate: (wireId, points) => {
          s.dispatchGestureDocumentCommand({
            type: "wire.update",
            id: wireId as never,
            fields: { points },
          });
        },
        dispatchJunctionMove: (junctionId, position) => {
          s.dispatchGestureDocumentCommand({
            type: "junction.move",
            id: junctionId as never,
            position,
          });
        },
        rerouteSegment: rerouteOrthogonalSegment,
        tool: s.tool,
        directWireActive: s.directWireActive,
        magnetEnabled: s.magnetEnabled,
        nearestPin: (world, prefer) =>
          s.nearestPin(world, wireMagnetPx(s.activeMission()?.id, MAGNET), prefer),
        nearestDirectPin: (world) =>
          s.nearestDirectPin(world, wireMagnetPx(s.activeMission()?.id, MAGNET)),
        wireOrigin: () => s.getWireOrigin(),
        pinLabel: (compId, pinId) => {
          const part = s.components().find((component) => component.id === compId);
          return `${part ? componentDisplayName(part as never) : "port"}.${pinId.toUpperCase()}`;
        },
        validateConnection: (from, to) =>
          validateConnection(
            {
              componentId: from.componentId,
              pinId: from.pinId,
              direction: from.direction as "in" | "out" | "inout",
              width: from.width,
            },
            {
              componentId: to.componentId,
              pinId: to.pinId,
              direction: to.direction as "in" | "out" | "inout",
              width: to.width,
            },
          ),
        setMagnet: s.setMagnet,
        setWireConnectionPreview: s.setWireConnectionPreview,
        setWirePreviewPts: s.setWirePreviewPts,
        setStatus: s.setStatus,
        snapPinStatus: (label) => t("status.snapPin", s.localeId()).replace("{dst}", label),
        verdictCopy: (preview) => s.connectionVerdictCopy(preview),
        orthogonalize: s.orthogonalize,
        setHoverId: s.setHoverId,
        hitTest: s.hitTest,
        scheduleRefresh: () => {
          if (s.hoverRafRef.get()) cancelAnimationFrame(s.hoverRafRef.get());
          s.hoverRafRef.set(
            requestAnimationFrame(() => {
              s.hoverRafRef.set(0);
              s.refresh();
            }),
          );
        },
        refresh: s.refresh,
      },
      e,
    );
}
