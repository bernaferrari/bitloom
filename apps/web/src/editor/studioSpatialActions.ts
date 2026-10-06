import { listComponents, type CircuitBinding, type YComponent } from "@signal-foundry/collab";
import { snapToGrid } from "@signal-foundry/renderer";
import { createPlacementPlan, type PlacementOptions } from "./workspace/placement";
import { uiText as t, type LocaleId } from "../lib/i18n";
import type { WireFinishSnap } from "./studioFinishWire";
import type { ProjectDocument } from "@signal-foundry/project-model";
import type { OpaqueStudioSession } from "./studioAppSession";
import type { EditorCommand, MoveComponentCommand } from "./document/commands";
import { Map as YMap } from "yjs";

export type SpatialPinReference = { componentId: string; pinId: string };
export type SpatialPartMove = Readonly<{
  componentId: string;
  from: Readonly<{ x: number; y: number; layerId?: string }>;
  to: Readonly<{ x: number; y: number }>;
}>;
type SpatialLayer = Readonly<{ id: string; locked?: boolean; visible?: boolean }>;
type MovementPart = Readonly<Pick<YComponent, "id" | "x" | "y" | "layerId" | "locked">>;
type SpatialSelectionBridge = {
  setSelectedIds: (ids: string[]) => void;
  setSelectedWireIds: (ids: string[]) => void;
  setSelectedGroupId: (id: string | null) => void;
};

type SpatialActionPorts = {
  locale: () => LocaleId;
  canMutate: () => boolean;
  components: () => readonly YComponent[];
  movementPart?: (id: string) => MovementPart | undefined;
  layers: () => readonly SpatialLayer[];
  pins: (component: YComponent) => readonly {
    id: string;
    x: number;
    y: number;
    dir: "in" | "out" | "inout";
    width: number;
  }[];
  activeLayerId: () => string;
  activeLayerLocked: () => boolean;
  placeType: () => string;
  armedModule: () => { ref: string; name: string } | null;
  otherCircuit: () => { id: string; name: string } | null;
  grid: number;
  dispatchPlace: (
    typeId: string,
    position: { x: number; y: number },
    options: PlacementOptions,
  ) => string | null;
  dispatchCommand: (command: EditorCommand) => unknown;
  selectPart: (id: string) => void;
  selectWire?: (id: string) => void;
  clearSelection?: () => void;
  setWireOrigin: (pin: WireFinishSnap) => void;
  finishWire: (pin: WireFinishSnap) => boolean;
  cancelWire: () => void;
  placed: (typeId: string, id: string) => void;
  setStatus: (message: string) => void;
  refresh: () => void;
};

/** Spatial gestures share document commands with the 2D editor. */
export function createStudioSpatialActions(ports: SpatialActionPorts) {
  const movable = (component: MovementPart | undefined, layers: readonly SpatialLayer[]) => {
    if (
      !component ||
      component.locked ||
      !Number.isFinite(component.x) ||
      !Number.isFinite(component.y)
    )
      return false;
    const layer = layers.find((entry) => entry.id === (component.layerId ?? "L0"));
    return !!layer && !layer.locked && layer.visible !== false;
  };
  const editable = () => {
    if (!ports.canMutate()) return false;
    if (!ports.activeLayerLocked()) return true;
    ports.setStatus(
      ports.locale() === "pt-BR"
        ? "Desbloqueie a camada para editar."
        : "Unlock the layer to edit.",
    );
    return false;
  };
  const resolvePin = (reference: SpatialPinReference): WireFinishSnap | null => {
    const component = ports.components().find((part) => part.id === reference.componentId);
    const pin = component && ports.pins(component).find((entry) => entry.id === reference.pinId);
    return pin ? { ...pin, compId: reference.componentId, pinId: reference.pinId } : null;
  };
  return {
    canMovePart: (id: string): boolean =>
      ports.canMutate() &&
      movable(
        ports.movementPart
          ? ports.movementPart(id)
          : ports.components().find((part) => part.id === id),
        ports.layers(),
      ),
    moveParts: (moves: readonly SpatialPartMove[]): boolean => {
      if (!ports.canMutate() || !moves.length) return false;
      const components = new Map<string, YComponent>(
        ports.components().map((part) => [part.id, part]),
      );
      const layers = ports.layers();
      const seen = new Set<string>();
      const commands: MoveComponentCommand[] = [];
      // Validate the complete gesture before opening its one document transaction.
      for (const move of moves) {
        const component = components.get(move.componentId);
        if (
          seen.has(move.componentId) ||
          !component ||
          !movable(component, layers) ||
          !Number.isFinite(move.from.x) ||
          !Number.isFinite(move.from.y) ||
          !Number.isFinite(move.to.x) ||
          !Number.isFinite(move.to.y) ||
          component.x !== move.from.x ||
          component.y !== move.from.y ||
          (component.layerId ?? "L0") !== (move.from.layerId ?? "L0")
        )
          return false;
        seen.add(move.componentId);
        if (component.x === move.to.x && component.y === move.to.y) continue;
        commands.push({ type: "component.move", id: component.id, position: move.to });
      }
      if (!commands.length) return false;
      const result = ports.dispatchCommand({ type: "batch", commands });
      if (result === null || result === false) return false;
      ports.setStatus(
        ports.locale() === "pt-BR"
          ? `${commands.length} ${commands.length === 1 ? "peça movida" : "peças movidas"}.`
          : `Moved ${commands.length} ${commands.length === 1 ? "part" : "parts"}.`,
      );
      ports.refresh();
      return true;
    },
    cancelGesture: () => {
      ports.cancelWire();
      ports.refresh();
    },
    selectWire: (id: string) => {
      ports.selectWire?.(id);
      ports.refresh();
    },
    clearSelection: () => {
      ports.clearSelection?.();
      ports.refresh();
    },
    selectPart: (id: string) => {
      if (!ports.components().some((part) => part.id === id)) return;
      ports.selectPart(id);
      ports.refresh();
    },
    connectPins: (from: SpatialPinReference, to: SpatialPinReference): boolean => {
      if (!editable()) return false;
      const origin = resolvePin(from);
      const target = resolvePin(to);
      if (!origin || !target) return false;
      ports.setWireOrigin(origin);
      try {
        return ports.finishWire(target);
      } finally {
        ports.cancelWire();
        ports.refresh();
      }
    },
    placePart: (world: { x: number; y: number }): boolean => {
      if (!editable() || !Number.isFinite(world.x) || !Number.isFinite(world.y)) return false;
      const typeId = ports.placeType();
      const plan = createPlacementPlan({
        typeId,
        components: ports.components(),
        layerId: ports.activeLayerId(),
        noteLabel: t("common.note", ports.locale()),
        armedModule: ports.armedModule(),
        otherCircuit: ports.otherCircuit(),
      });
      if (plan.error) {
        ports.setStatus(t("status.createCircuitFirst", ports.locale()));
        return false;
      }
      const id = ports.dispatchPlace(typeId, snapToGrid(world, ports.grid), plan.options);
      if (!id) return false;
      ports.selectPart(id);
      ports.placed(typeId, id);
      ports.refresh();
      return true;
    },
  };
}

/** Narrow adapter keeps the App coordinator out of projection gesture details. */
export function studioSpatialActionPorts(
  bag: OpaqueStudioSession & SpatialSelectionBridge,
  documentReady: () => boolean,
  finishWire: SpatialActionPorts["finishWire"],
  grid: number,
): SpatialActionPorts {
  const s = bag as {
    localeId: SpatialActionPorts["locale"];
    getCollaborationController: () => { canMutate: () => boolean } | undefined;
    getBinding?: () => CircuitBinding | undefined;
    components: SpatialActionPorts["components"];
    pinWorld: SpatialActionPorts["pins"];
    activeLayerId: () => string;
    circuitLayers: () => readonly SpatialLayer[];
    placeType: () => string;
    getArmFoundryModule: SpatialActionPorts["armedModule"];
    projectLive: () => ProjectDocument;
    circuitId: string;
    dispatchDocumentCommand: (command: EditorCommand) => unknown;
    setSelectedIds: (ids: string[]) => void;
    setSelectedWireIds: (ids: string[]) => void;
    setSelectedGroupId: (id: string | null) => void;
    setWireOriginValue: (origin: WireFinishSnap) => void;
    clearWireOriginAndGesture: () => void;
    setWireActive: (active: boolean) => void;
    setWireDraft: (points: null) => void;
    setWirePreviewPts: (points: null) => void;
    setMagnet: (point: null) => void;
    setDrag: (gesture: null) => void;
    endGestureUndoCapture: () => void;
    setSeededEmpty: (value: boolean) => void;
    setLastPlaceType: (typeId: string) => void;
    setTool: (tool: "select") => void;
    track: (event: { type: string; typeId: string }) => void;
    setStatus: SpatialActionPorts["setStatus"];
    refresh: () => void;
  };
  return {
    locale: s.localeId,
    canMutate: () => documentReady() && !!s.getCollaborationController()?.canMutate(),
    components: () => {
      const binding = s.getBinding?.();
      return binding ? listComponents(binding) : s.components();
    },
    movementPart: (id) => {
      const binding = s.getBinding?.();
      if (!binding) return s.components().find((part) => part.id === id);
      // A drag checks only its members. Read the canonical root in case remote
      // hydration replaced map handles before the render cache has refreshed.
      const components = binding.doc.getMap("circuit").get("components");
      const part = components instanceof YMap ? components.get(id) : undefined;
      if (!(part instanceof YMap)) return undefined;
      return {
        id: id as YComponent["id"],
        x: Number(part.get("x") ?? 0),
        y: Number(part.get("y") ?? 0),
        layerId: String(part.get("layerId") ?? "L0"),
        locked: Boolean(part.get("locked") ?? false),
      };
    },
    layers: () => {
      const meta = s.getBinding?.()?.doc.getMap("circuit").get("meta");
      const stored = meta instanceof YMap ? meta.get("layers") : undefined;
      return Array.isArray(stored)
        ? stored.filter(
            (entry: unknown): entry is SpatialLayer =>
              typeof entry === "object" &&
              entry !== null &&
              "id" in entry &&
              typeof entry.id === "string",
          )
        : s.circuitLayers();
    },
    pins: s.pinWorld,
    activeLayerId: s.activeLayerId,
    activeLayerLocked: () =>
      !!s.circuitLayers().find((layer) => layer.id === s.activeLayerId())?.locked,
    placeType: s.placeType,
    armedModule: s.getArmFoundryModule,
    otherCircuit: () =>
      s.projectLive().circuits.find((circuit) => circuit.id !== s.circuitId) ?? null,
    grid,
    dispatchCommand: s.dispatchDocumentCommand,
    dispatchPlace: (typeId, position, options) => {
      const id = s.dispatchDocumentCommand({ type: "component.place", typeId, position, options });
      return id ? String(id) : null;
    },
    selectPart: (id) => {
      s.setSelectedIds([id]);
      s.setSelectedWireIds([]);
      s.setSelectedGroupId(null);
    },
    selectWire: (id) => {
      s.setSelectedIds([]);
      s.setSelectedWireIds([id]);
      s.setSelectedGroupId(null);
    },
    clearSelection: () => {
      s.setSelectedIds([]);
      s.setSelectedWireIds([]);
      s.setSelectedGroupId(null);
    },
    setWireOrigin: s.setWireOriginValue,
    finishWire,
    cancelWire: () => {
      s.clearWireOriginAndGesture();
      s.setWireActive(false);
      s.setWireDraft(null);
      s.setWirePreviewPts(null);
      s.setMagnet(null);
      s.setDrag(null);
      s.endGestureUndoCapture();
    },
    placed: (typeId) => {
      s.setSeededEmpty(true);
      s.setLastPlaceType(typeId);
      s.setTool("select");
      s.track({ type: "component_place", typeId });
    },
    setStatus: s.setStatus,
    refresh: s.refresh,
  };
}
