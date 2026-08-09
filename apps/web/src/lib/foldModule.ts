import {
  addWire,
  createCircuitDoc,
  placeComponent,
  saveDocToIdb,
  type YComponent,
  type YWire,
} from "@signal-foundry/collab";
import { addCircuitToProject, loadProject, saveProject } from "./projectStore";
import type { ProjectDocument } from "@signal-foundry/project-model";
import type { CircuitId } from "@signal-foundry/core";
import { createBlueprintFromSelection } from "./blueprints";

export type FoldModuleResult = {
  project: ProjectDocument;
  childCircuitId: string;
  childName: string;
  /** World origin of the selection (min x/y) — place the subcircuit box here. */
  origin: { x: number; y: number };
  selectedIds: string[];
  componentCount: number;
  /** In-memory child body (also persisted to IDB). */
  childComponents: {
    id: string;
    typeId: string;
    x: number;
    y: number;
    label?: string | undefined;
    variant?: string | undefined;
    refCircuitId?: string | undefined;
    code?: string | undefined;
  }[];
  childWires: { id: string; points: number[] }[];
};

/**
 * Foundry law: every repeated solution can become an abstraction.
 * Snapshot selection into a new child circuit (IDB + project index),
 * then the editor replaces the selection with C-SUBCIRCUIT → ref.
 */
export async function foldSelectionToModule(
  projectId: string,
  name: string,
  components: YComponent[],
  wires: YWire[],
  selectedIds: string[],
  parentCircuitId: string,
): Promise<FoldModuleResult | null> {
  const selected = components.filter((c) => selectedIds.includes(c.id as string));
  if (!selected.length) return null;

  const bp = createBlueprintFromSelection(name, components, wires, selectedIds);
  if (!bp) return null;

  const childName = (name.trim() || "Module").slice(0, 48);
  const added = addCircuitToProject(projectId, childName);
  if (!added) return null;

  const childCircuitId = added.circuitId;

  // addCircuitToProject activates the child — restore parent as active sheet.
  const fixed: ProjectDocument = {
    ...added.project,
    activeCircuitId: parentCircuitId as CircuitId,
    updatedAt: new Date().toISOString(),
  };
  saveProject(fixed);

  const doc = createCircuitDoc(childCircuitId as never, childName);
  for (const c of bp.components) {
    const opts: { label?: string; variant?: string } = {};
    if (c.label) opts.label = c.label;
    if (c.variant) opts.variant = c.variant;
    placeComponent(doc, c.typeId, { x: c.x, y: c.y }, opts);
  }
  for (const w of bp.wires) {
    const pts: { x: number; y: number }[] = [];
    for (let i = 0; i + 1 < w.points.length; i += 2) {
      pts.push({ x: w.points[i]!, y: w.points[i + 1]! });
    }
    if (pts.length >= 2) addWire(doc, pts);
  }

  // Seed both key styles used by studio (room + library snapshot).
  await saveDocToIdb(`circuit:${childCircuitId}`, doc.doc);
  await saveDocToIdb(childCircuitId, doc.doc);

  const minX = Math.min(...selected.map((c) => c.x));
  const minY = Math.min(...selected.map((c) => c.y));

  const { listComponents, listWires } = await import("@signal-foundry/collab");
  const childComponents = listComponents(doc).map((c) => {
    const item: FoldModuleResult["childComponents"][number] = {
      id: c.id as string,
      typeId: c.typeId,
      x: c.x,
      y: c.y,
    };
    if (c.label !== undefined) item.label = c.label;
    if (c.variant !== undefined) item.variant = c.variant;
    if (c.refCircuitId !== undefined) item.refCircuitId = c.refCircuitId;
    if (c.code !== undefined) item.code = c.code;
    return item;
  });
  const childWires = listWires(doc).map((w) => ({
    id: w.id as string,
    points: [...w.points],
  }));

  return {
    project: fixed,
    childCircuitId,
    childName,
    origin: { x: minX, y: minY },
    selectedIds: selected.map((c) => c.id as string),
    componentCount: bp.components.length,
    childComponents,
    childWires,
  };
}

export function isFoldableSelection(selectedIds: string[]): boolean {
  return selectedIds.length >= 1;
}
