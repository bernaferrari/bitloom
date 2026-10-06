import type {
  CircuitBinding,
  LocalAwareness,
  YComponent,
  YGroup,
  YJunction,
  YWire,
} from "@signal-foundry/collab";
import type { Point } from "@signal-foundry/core";
import type { CanvasRenderer } from "@signal-foundry/renderer";
import type { LocaleId } from "../../lib/i18n";
import type { Mission } from "../../lib/missions";
import type { Blueprint } from "../../lib/blueprints";
import type { PlacementOptions } from "./placement";
import { createThread, listComponents } from "@signal-foundry/collab";
import { componentDisplayName } from "../labels";
import { screenToWorld, snapToGrid } from "@signal-foundry/renderer";
import { beginPanGesture, type PointerGesture } from "../gestures/state";
import { applyPointerDownSelection, type PointerDownSelectionActions } from "./pointerDownEffects";
import { planPointerDownSelection, type PointerDownComponent } from "./pointerDownSelection";
import { resolvePointerDownMode } from "./pointerRouting";
import { handlePlacePointerDown, type PlaceGestureState } from "./placePointer";
import { handleWirePointerDown, type WirePointerPin } from "./wirePointer";
import { directPinHitRadiusPx, preferredWireTargetDirection } from "./magneticWiring";

type WireOrigin = WirePointerPin | null;
type WirePreviewPoint = Readonly<{ x: number; y: number }>;

export type PointerDownControllerPorts = Readonly<{
  grid: number;
  magnet: number;
  renderer: () => CanvasRenderer | null;
  canvas: () => HTMLCanvasElement | undefined;
  binding: () => CircuitBinding | null;
  locale: () => LocaleId;
  tool: () => string;
  spaceDown: () => boolean;
  commentMode: () => boolean;
  blueprintStamp: () => Blueprint | null;
  placeType: () => string;
  components: () => readonly YComponent[];
  wires: () => readonly YWire[];
  junctions: () => readonly YJunction[];
  groups: () => readonly YGroup[];
  activeLayerId: () => string;
  armedModule: () => { ref?: string; name: string } | null;
  otherCircuit: () => { id: string; name: string } | null;
  activeMission: () => Mission | null;
  selectedComponentIds: () => readonly string[];
  selectedWireIds: () => readonly string[];
  wireOrigin: () => WireOrigin;
  setWireOrigin: (origin: WireOrigin) => void;
  setWireGestureTime: (time: number) => void;
  setButtonHeldId: (id: string | null) => void;
  placeGesture: PlaceGestureState;
  meUser: () => unknown;
  commentDraft: () => string;
  awareness: () => LocalAwareness | null;
  dispatchPlace: (typeId: string, position: Point, options: PlacementOptions) => string | null;
  choosePlaceType: (typeId: string) => void;
  setPlaceGestureReady: (ready: boolean) => void;
  setSelectedIds: (ids: string[]) => void;
  setSelectedWireIds: (ids: string[]) => void;
  setSelectedGroupId: (id: string | null) => void;
  setTool: (tool: string) => void;
  setSeededEmpty: (seeded: boolean) => void;
  setLastPlaceType: (typeId: string) => void;
  setStatus: (message: string) => void;
  setCursorWorld: (point: Point) => void;
  setLastPointerWorld: (point: Point) => void;
  setDrag: (gesture: PointerGesture | null) => void;
  setMagnet: (point: Point | null) => void;
  setWireActive: (active: boolean) => void;
  setWireDraft: (points: readonly WirePreviewPoint[] | null) => void;
  setWirePreview: (points: readonly WirePreviewPoint[] | null) => void;
  setDirectWireActive: (active: boolean) => void;
  setActiveThreadId: (id: string | null) => void;
  setCommentDraft: (value: string) => void;
  setCommentMode: (enabled: boolean) => void;
  track: (event: { type: "component_place"; typeId: string } | { type: "comment_add" }) => void;
  grantDebugKitAchievement: () => void;
  refresh: () => void;
  fitBlueprint: (blueprint: Blueprint, at: Point) => void;
  finishWire: (pin: WirePointerPin) => void;
  onToggleInput: (componentId: string) => void;
  onOpenCode: (component: PointerDownComponent) => void;
  onSelectionProperties?: () => void;
  onSimulationRequested: () => void;
  simulationRunning: () => boolean;
  nearestPin: (point: Point, maxDistance: number, prefer?: "in" | "out") => WirePointerPin | null;
  nearestDirectPin: (point: Point, maxDistance: number) => WirePointerPin | null;
  hitTest: (point: Point) => string | null;
  hitTestWire: (point: Point) => string | null;
  hitTestJunction: (point: Point) => string | null;
  beginGestureUndoCapture: () => void;
  beginMoveGesture: (
    ids: readonly string[],
    origin: Point,
    starts: Readonly<Record<string, Point>>,
  ) => PointerGesture;
  beginJunctionGesture: (id: string, origin: Point) => PointerGesture;
  beginWireSegmentGesture: (
    wireId: string,
    segmentIndex: number,
    points: readonly Point[],
  ) => PointerGesture;
  beginMarqueeGesture: (start: Point, additive: boolean) => PointerGesture;
  duplicateSelection: (includeWires: boolean, preserveSelection: boolean) => readonly string[];
  setInputDrive: (componentId: string, value: string) => void;
  updatePointerMessage: (key: string, value?: string) => string;
}>;

function pointerComponent(component: YComponent): PointerDownComponent {
  return {
    id: String(component.id),
    typeId: component.typeId,
    ...(component.variant === undefined ? {} : { variant: component.variant }),
    ...(component.locked === undefined ? {} : { locked: component.locked }),
    x: component.x,
    y: component.y,
  };
}

/** Owns the complete pointer-down precedence chain without Solid lifecycle state. */
export function createPointerDownController(ports: PointerDownControllerPorts) {
  return {
    handle(event: PointerEvent): void {
      const renderer = ports.renderer();
      const binding = ports.binding();
      if (!renderer || !binding) return;
      ports.canvas()?.focus();
      const screen = renderer.clientToScreen(event.clientX, event.clientY);
      const worldRaw = screenToWorld(renderer.getCamera(), screen);
      const world = snapToGrid(worldRaw, ports.grid);
      ports.setCursorWorld(worldRaw);
      ports.setLastPointerWorld(worldRaw);
      const mode = resolvePointerDownMode({
        button: event.button,
        spaceDown: ports.spaceDown(),
        tool: ports.tool(),
        blueprintArmed: !!ports.blueprintStamp(),
        commentMode: ports.commentMode(),
      });
      if (mode === "context") return;
      const directPin =
        mode === "select" &&
        event.button === 0 &&
        !event.shiftKey &&
        !event.altKey &&
        !ports.wireOrigin()
          ? ports.nearestDirectPin(worldRaw, directPinHitRadiusPx(event.pointerType))
          : null;
      // Capture pan and selection drags so they survive crossing overlays.
      // Direct wiring stays on the board's native pointer path: every valid
      // destination is on the canvas, and capture can suppress the movement
      // events that drive magnetic target feedback in some browsers.
      if (mode === "pan" || (mode === "select" && !directPin))
        ports.canvas()?.setPointerCapture(event.pointerId);

      const stamp = ports.blueprintStamp();
      if (mode === "stamp" && stamp) {
        ports.fitBlueprint(stamp, world);
        event.preventDefault();
        return;
      }

      if (mode === "pan") {
        ports.setDrag(
          beginPanGesture({ x: event.clientX, y: event.clientY }, renderer.getCamera()),
        );
        return;
      }

      if (mode === "place") {
        handlePlacePointerDown({
          event,
          world,
          locale: ports.locale(),
          placeType: ports.placeType(),
          components: ports.components(),
          layerId: ports.activeLayerId(),
          armedModule: (() => {
            const module = ports.armedModule();
            return module?.ref ? { ref: module.ref, name: module.name } : null;
          })(),
          otherCircuit: ports.otherCircuit(),
          gesture: ports.placeGesture,
          getComponentsAfter: () => {
            const current = ports.binding();
            return current
              ? listComponents(current).map((component) => ({ typeId: String(component.typeId) }))
              : [];
          },
          getMission: ports.activeMission,
          dispatchPlace: ports.dispatchPlace,
          choosePlaceType: ports.choosePlaceType,
          setPlaceGestureReady: ports.setPlaceGestureReady,
          setSelectedIds: ports.setSelectedIds,
          setTool: ports.setTool,
          setSeededEmpty: ports.setSeededEmpty,
          setLastPlaceType: ports.setLastPlaceType,
          setStatus: ports.setStatus,
          trackPlace: (typeId) => ports.track({ type: "component_place", typeId }),
          grantDebugKitAchievement: ports.grantDebugKitAchievement,
          refresh: ports.refresh,
        });
        return;
      }

      if (mode === "wire" || directPin) {
        if (directPin) ports.setDirectWireActive(true);
        const prefer = preferredWireTargetDirection(ports.wireOrigin());
        const snap = directPin
          ? directPin
          : (ports.nearestPin(worldRaw, ports.magnet, prefer) ??
            ports.nearestPin(world, ports.magnet, prefer) ??
            ports.nearestPin(worldRaw, ports.magnet) ??
            ports.nearestPin(world, ports.magnet));
        const pin = snap
          ? {
              x: snap.x,
              y: snap.y,
              compId: snap.compId,
              pinId: snap.pinId,
              dir: snap.dir,
              width: snap.width,
            }
          : null;
        handleWirePointerDown({
          origin: ports.wireOrigin(),
          snap: pin,
          setMagnet: ports.setMagnet,
          setOrigin: ports.setWireOrigin,
          setGestureTime: ports.setWireGestureTime,
          setActive: ports.setWireActive,
          setDraft: ports.setWireDraft,
          setPreview: ports.setWirePreview,
          setStatus: ports.setStatus,
          finish: ports.finishWire,
          messages: {
            noPin: ports.wireOrigin()
              ? ports.updatePointerMessage("hoverPinConnect")
              : ports.updatePointerMessage("clickPinStart"),
            fromPickTarget: (source) => {
              const component = ports
                .components()
                .find((candidate) => String(candidate.id) === source.compId);
              const name = component ? componentDisplayName(component) : "port";
              return ports.updatePointerMessage(
                "fromPickTarget",
                `${name}.${source.pinId.toUpperCase()}`,
              );
            },
            pickDifferentPort: ports.updatePointerMessage("pickDifferentPort"),
          },
        });
        event.preventDefault();
        return;
      }

      if (mode === "comment") {
        if (!ports.meUser()) return;
        const thread = createThread(
          binding,
          ports.commentDraft().trim() || ports.updatePointerMessage("commentDefault"),
          world,
        );
        ports.setActiveThreadId(thread.id);
        ports.setCommentDraft("");
        ports.setCommentMode(false);
        ports.setStatus(ports.updatePointerMessage("commentAdded"));
        ports.track({ type: "comment_add" });
        ports.refresh();
        return;
      }

      const junctionHit = ports.tool() === "select" ? ports.hitTestJunction(worldRaw) : null;
      const selectedWire =
        ports.wires().find((wire) => ports.selectedWireIds().includes(String(wire.id))) ?? null;
      const hit = ports.hitTest(worldRaw);
      const hitWire = !hit ? ports.hitTestWire(worldRaw) : null;
      const selectedComponents = ports.components().map(pointerComponent);
      const plan = planPointerDownSelection({
        worldRaw,
        tool: ports.tool(),
        hitComponentId: hit,
        hitWireId: hitWire,
        hitJunction: junctionHit
          ? (ports.junctions().find((candidate) => String(candidate.id) === junctionHit) ?? null)
          : null,
        selectedWire: selectedWire
          ? { id: String(selectedWire.id), points: selectedWire.points }
          : null,
        groups: ports.groups().map((group) => ({
          id: group.id,
          x: group.x,
          y: group.y,
          w: group.w,
          h: group.h,
          name: group.name,
          memberIds: group.memberIds,
        })),
        components: selectedComponents,
        selectedComponentIds: ports.selectedComponentIds(),
        selectedWireIds: ports.selectedWireIds(),
        shiftKey: event.shiftKey,
        altKey: event.altKey,
        button: event.button,
        clickCount: event.detail,
        wireHandleThresholdWorld: 9 / renderer.getCamera().zoom,
      });
      const effectPorts: PointerDownSelectionActions = {
        components: () => ports.components().map(pointerComponent),
        setSelectedIds: (ids) => ports.setSelectedIds([...ids]),
        setSelectedWireIds: (ids) => ports.setSelectedWireIds([...ids]),
        setSelectedGroupId: ports.setSelectedGroupId,
        setDrag: ports.setDrag,
        setStatus: ports.setStatus,
        setAwarenessSelection: (ids) =>
          ports.awareness()?.setLocalStateField("selection", [...ids]),
        setAwarenessSoftLock: (id) => ports.awareness()?.setLocalStateField("softLock", id),
        beginGestureUndoCapture: ports.beginGestureUndoCapture,
        beginMoveGesture: ports.beginMoveGesture,
        beginJunctionGesture: ports.beginJunctionGesture,
        beginWireSegmentGesture: ports.beginWireSegmentGesture,
        beginMarqueeGesture: ports.beginMarqueeGesture,
        duplicateSelection: ports.duplicateSelection,
        onMomentaryInput: (componentId) => {
          ports.setButtonHeldId(componentId);
          ports.setInputDrive(componentId, "1");
        },
        onToggleInput: ports.onToggleInput,
        onOpenCode: ports.onOpenCode,
        onComponentSelected: (component, selectedCount) => {
          if (selectedCount === 1) ports.onSelectionProperties?.();
          if (selectedCount === 1 && component?.typeId === "C-SUBCIRCUIT") {
            ports.setStatus(ports.updatePointerMessage("chipSelected"));
          }
        },
        onSimulationRequested: ports.onSimulationRequested,
        simulationRunning: ports.simulationRunning,
        onRefresh: ports.refresh,
      };
      applyPointerDownSelection(plan, worldRaw, effectPorts, {
        junctionSelected: ports.updatePointerMessage("junctionSelected"),
        selected: ports.updatePointerMessage("selected"),
        groupMove: (name) => ports.updatePointerMessage("groupMove", name),
        duplicated: ports.updatePointerMessage("duplicated"),
        buttonDown: ports.updatePointerMessage("buttonDown"),
        wires: (count) => ports.updatePointerMessage("wiresN", String(count)),
        wireDeselected: ports.updatePointerMessage("wireDeselected"),
        shiftDragAdd: ports.updatePointerMessage("shiftDragAdd"),
        dragToSelect: ports.updatePointerMessage("dragToSelect"),
        componentSelected: (component) => {
          const selected = component
            ? ports.components().find((candidate) => String(candidate.id) === component.id)
            : null;
          return selected ? componentDisplayName(selected) : ports.updatePointerMessage("selected");
        },
      });
    },
  };
}
