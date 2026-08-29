import type { YComponent, YWire } from "@signal-foundry/collab";
import type { Rotation } from "@signal-foundry/core";
import {
  componentWorldPins,
  type GeometryCircuitLibrary,
} from "../editor/document/componentGeometry";

export type Blueprint = {
  id: string;
  name: string;
  createdAt: string;
  components: {
    typeId: string;
    x: number;
    y: number;
    label?: string;
    variant?: string;
    rotation: Rotation;
    locked?: boolean;
    refCircuitId?: string;
    zIndex?: number;
    code?: string;
    inputValue?: string;
    layerId?: string;
  }[];
  wires: {
    points: number[];
    bitWidth?: number;
    label?: string;
    layerId?: string;
  }[];
};

type StoredBlueprint = Omit<Blueprint, "components"> & {
  components: (Omit<Blueprint["components"][number], "rotation"> & { rotation?: number })[];
};

const normalizeRotation = (rotation: number | undefined): Rotation =>
  rotation === 90 || rotation === 180 || rotation === 270 ? rotation : 0;

export function normalizeBlueprint(blueprint: StoredBlueprint): Blueprint {
  return {
    ...blueprint,
    components: blueprint.components.map((component) => ({
      ...component,
      rotation: normalizeRotation(component.rotation),
    })),
  };
}

export function buildBlueprintPlacement(blueprint: Blueprint, origin: { x: number; y: number }) {
  return {
    components: blueprint.components.map((component) => ({
      ...component,
      x: origin.x + component.x,
      y: origin.y + component.y,
    })),
    wires: blueprint.wires.map((wire) => ({
      ...wire,
      points: wire.points.map(
        (coordinate, index) => coordinate + (index % 2 === 0 ? origin.x : origin.y),
      ),
    })),
  };
}

const KEY = "circuit-studio.blueprints.v1";

function readAll(): Blueprint[] {
  if (typeof localStorage === "undefined") return [];
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as StoredBlueprint[];
    return Array.isArray(parsed) ? parsed.map(normalizeBlueprint) : [];
  } catch {
    return [];
  }
}

function writeAll(list: Blueprint[]) {
  if (typeof localStorage === "undefined") return;
  localStorage.setItem(KEY, JSON.stringify(list));
}

export function listBlueprints(): Blueprint[] {
  return readAll().sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

export function saveBlueprint(bp: Blueprint): void {
  const all = readAll().filter((x) => x.id !== bp.id);
  all.unshift(bp);
  writeAll(all);
}

export function deleteBlueprint(id: string): void {
  writeAll(readAll().filter((x) => x.id !== id));
}

export function createBlueprintFromSelection(
  name: string,
  components: YComponent[],
  wires: YWire[],
  selectedIds: string[],
  library: GeometryCircuitLibrary = {},
): Blueprint | null {
  const selected = components.filter((c) => selectedIds.includes(c.id as string));
  if (!selected.length) return null;

  const minX = Math.min(...selected.map((c) => c.x));
  const minY = Math.min(...selected.map((c) => c.y));
  const selectedPins = selected.flatMap((component) => componentWorldPins(component, library));
  const endpointIsSelectedPin = (x: number, y: number) =>
    selectedPins.some((pin) => Math.hypot(pin.x - x, pin.y - y) <= 1);

  // A folded wire is internal only when both of its endpoints terminate on
  // authoritative pins owned by the selection. Body proximity is not connectivity.
  const keptWires = wires.filter((w) => {
    const pts = w.points;
    if (pts.length < 4) return false;
    return (
      endpointIsSelectedPin(pts[0]!, pts[1]!) &&
      endpointIsSelectedPin(pts[pts.length - 2]!, pts[pts.length - 1]!)
    );
  });

  const bp: Blueprint = {
    id: `bp_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`,
    name: name.trim() || "Blueprint",
    createdAt: new Date().toISOString(),
    components: selected.map((c) => {
      const item: Blueprint["components"][number] = {
        typeId: c.typeId,
        x: c.x - minX,
        y: c.y - minY,
        rotation: c.rotation,
      };
      if (c.label !== undefined) item.label = c.label;
      if (c.variant !== undefined) item.variant = c.variant;
      if (c.locked !== undefined) item.locked = c.locked;
      if (c.refCircuitId !== undefined) item.refCircuitId = c.refCircuitId;
      if (c.zIndex !== undefined) item.zIndex = c.zIndex;
      if (c.code !== undefined) item.code = c.code;
      if (c.inputValue !== undefined) item.inputValue = c.inputValue;
      if (c.layerId !== undefined) item.layerId = c.layerId;
      return item;
    }),
    wires: keptWires.map((w) => {
      const item: Blueprint["wires"][number] = {
        points: w.points.map((v, i) => (i % 2 === 0 ? v - minX : v - minY)),
      };
      if (w.bitWidth !== undefined) item.bitWidth = w.bitWidth;
      if (w.label !== undefined) item.label = w.label;
      if (w.layerId !== undefined) item.layerId = w.layerId;
      return item;
    }),
  };
  saveBlueprint(bp);
  return bp;
}
