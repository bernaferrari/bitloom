import type { CircuitLayer, YComponent, YJunction, YWire } from "@signal-foundry/collab";
import { createComponentId, createWireId, type Rotation } from "@signal-foundry/core";
import type { GeometryCircuitLibrary } from "../editor/document/componentGeometry";
import { prepareFoldTopology } from "./foldCircuitTopology";
import { cloneCircuitTopology } from "./circuitTopologyClone";
import { isStoredBlueprint } from "./blueprintValidation";

export type Blueprint = {
  id: string;
  name: string;
  createdAt: string;
  /** Optional graph IDs keep geometry-only stamps from earlier versions readable. */
  components: (Omit<YComponent, "id" | "label"> & { id?: YComponent["id"]; label?: string })[];
  wires: (Omit<YWire, "id"> & { id?: YWire["id"] })[];
  junctions?: YJunction[];
  layers?: CircuitLayer[];
  activeLayerId?: string;
};

export class BlueprintStorageError extends Error {
  constructor(cause: unknown) {
    super("Could not save blueprint", { cause });
    this.name = "BlueprintStorageError";
  }
}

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
  const graph = cloneCircuitTopology(
    blueprint.components.map((component) => ({
      ...component,
      id: component.id ?? createComponentId(),
      label: component.label ?? "",
    })),
    blueprint.wires.map((wire) => ({ ...wire, id: wire.id ?? createWireId() })),
    blueprint.junctions ?? [],
    { x: -origin.x, y: -origin.y },
  );
  return {
    ...graph,
    ...(blueprint.layers ? { layers: blueprint.layers.map((layer) => ({ ...layer })) } : {}),
  };
}

const KEY = "circuit-studio.blueprints.v1";

export type BlueprintLibraryRead = {
  blueprints: Blueprint[];
  skippedCount: number;
  status: "ready" | "unavailable" | "invalid";
};

function readRecords(): unknown[] {
  if (typeof localStorage === "undefined") throw new Error("Site storage is unavailable");
  const raw = localStorage.getItem(KEY);
  if (!raw) return [];
  const parsed: unknown = JSON.parse(raw);
  if (!Array.isArray(parsed)) throw new SyntaxError("Invalid pattern library");
  return parsed;
}

export function readBlueprintLibrary(): BlueprintLibraryRead {
  try {
    const records = readRecords();
    const seen = new Set<string>();
    const blueprints = records
      .flatMap((record) => {
        if (!isStoredBlueprint(record) || seen.has(record.id)) return [];
        seen.add(record.id);
        return [normalizeBlueprint(record)];
      })
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
    return { blueprints, skippedCount: records.length - blueprints.length, status: "ready" };
  } catch (error) {
    return {
      blueprints: [],
      skippedCount: 0,
      status: error instanceof SyntaxError ? "invalid" : "unavailable",
    };
  }
}

function writeAll(list: unknown[]) {
  try {
    if (typeof localStorage === "undefined") throw new Error("Site storage is unavailable");
    localStorage.setItem(KEY, JSON.stringify(list));
  } catch (error) {
    throw new BlueprintStorageError(error);
  }
}

export function listBlueprints(): Blueprint[] {
  return readBlueprintLibrary().blueprints;
}

export function saveBlueprint(bp: Blueprint): void {
  try {
    const all = readRecords().filter(
      (record) => !record || typeof record !== "object" || !("id" in record) || record.id !== bp.id,
    );
    all.unshift(bp);
    writeAll(all);
  } catch (error) {
    if (error instanceof BlueprintStorageError) throw error;
    throw new BlueprintStorageError(error);
  }
}

export function deleteBlueprint(id: string): void {
  try {
    writeAll(
      readRecords().filter(
        (record) => !record || typeof record !== "object" || !("id" in record) || record.id !== id,
      ),
    );
  } catch (error) {
    if (error instanceof BlueprintStorageError) throw error;
    throw new BlueprintStorageError(error);
  }
}

export function createBlueprintFromSelection(
  name: string,
  components: YComponent[],
  wires: YWire[],
  selectedIds: string[],
  library: GeometryCircuitLibrary = {},
  junctions: readonly YJunction[] = [],
  floorState?: { layers?: readonly CircuitLayer[]; activeLayerId?: string },
): Blueprint | null {
  const selected = components.filter((component) => selectedIds.includes(String(component.id)));
  if (!selected.length) return null;
  const origin = {
    x: Math.min(...selected.map((component) => component.x)),
    y: Math.min(...selected.map((component) => component.y)),
  };
  const graph = prepareFoldTopology(components, wires, junctions, selectedIds, origin, library, {
    resolveLegacyEndpoints: true,
  });
  const bp: Blueprint = {
    id: `bp_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`,
    name: name.trim() || "Blueprint",
    createdAt: new Date().toISOString(),
    components: graph.components,
    wires: graph.wires,
    junctions: graph.junctions,
    ...(floorState?.layers ? { layers: floorState.layers.map((layer) => ({ ...layer })) } : {}),
    ...(floorState?.activeLayerId ? { activeLayerId: floorState.activeLayerId } : {}),
  };
  saveBlueprint(bp);
  return bp;
}
