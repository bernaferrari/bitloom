import {
  createCircuitDoc,
  saveDocToIdb,
  restoreSnapshot,
  snapshotCircuit,
  type CircuitLayer,
  type YJunction,
  type YComponent,
  type YWire,
} from "@signal-foundry/collab";
import { addCircuitToProject, loadProject, saveProject } from "./projectStore";
import type { ProjectDocument } from "@signal-foundry/project-model";
import type { CircuitId } from "@signal-foundry/core";
import { prepareFoldTopology } from "./foldCircuitTopology";
import { fromProjectCircuit, toProjectCircuit } from "../editor/workspace/projectSnapshot";
import { componentWorldPins } from "../editor/document/componentGeometry";

export type FoldModuleResult = {
  project: ProjectDocument;
  childCircuitId: string;
  childName: string;
  /** World origin of the selection (min x/y) — place the subcircuit box here. */
  origin: { x: number; y: number };
  selectedIds: string[];
  /** Parent wires touching the folded region; removed before promoted ports are added. */
  selectedWireIds?: string[];
  componentCount: number;
  /** In-memory child body (also persisted to IDB). */
  childComponents: YComponent[];
  childWires: YWire[];
  childJunctions?: YJunction[];
  childLayers?: CircuitLayer[];
  childActiveLayerId?: string;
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
  junctions?: readonly YJunction[],
  floorState?: { layers?: readonly CircuitLayer[]; activeLayerId?: string },
): Promise<FoldModuleResult | null> {
  const selected = components.filter((c) => selectedIds.includes(c.id as string));
  if (!selected.length) return null;

  const initialProject = loadProject(projectId);
  const parent = initialProject?.circuitDocuments[parentCircuitId];
  const savedParent = parent ? fromProjectCircuit(parent) : undefined;
  const geometryLibrary = Object.fromEntries(
    Object.entries(initialProject?.circuitDocuments ?? {}).map(([id, circuit]) => [
      id,
      {
        components: circuit.components.map((component) => ({
          id: component.id as string,
          typeId: component.typeId,
          ...(typeof component.properties.label === "string"
            ? { label: component.properties.label }
            : {}),
        })),
      },
    ]),
  );
  // A named lamp is a visible circuit output. Preserve its signal as a child
  // output port so folding does not hide the machine's interface.
  const foldComponents = components.map((component) => {
    if (
      !selectedIds.includes(String(component.id)) ||
      !component.label?.trim() ||
      (component.typeId !== "C-LED" && component.typeId !== "C-PIXEL")
    )
      return component;
    const sourcePin = componentWorldPins(component, geometryLibrary)[0];
    const port = { ...component, typeId: "C-OUTPUT", x: 0, y: 0, rotation: 0 as const };
    const portPin = componentWorldPins(port, geometryLibrary)[0];
    if (!sourcePin || !portPin) return component;
    return { ...port, x: sourcePin.x - portPin.x, y: sourcePin.y - portPin.y };
  });
  const origin = {
    x: Math.min(...selected.map((component) => component.x)),
    y: Math.min(...selected.map((component) => component.y)),
  };
  const prepared = prepareFoldTopology(
    foldComponents,
    wires,
    junctions ?? savedParent?.junctions ?? [],
    selectedIds,
    origin,
    geometryLibrary,
  );
  const layers = floorState?.layers ?? savedParent?.layers;
  const activeLayerId = floorState?.activeLayerId ?? savedParent?.activeLayerId;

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
  restoreSnapshot(doc, {
    ...prepared,
    ...(layers ? { layers: layers.map((layer) => ({ ...layer })) } : {}),
    ...(activeLayerId ? { activeLayerId } : {}),
  });

  // Seed both key styles used by studio (room + library snapshot).
  await saveDocToIdb(`circuit:${childCircuitId}`, doc.doc);
  await saveDocToIdb(childCircuitId, doc.doc);

  const child = snapshotCircuit(doc);
  doc.doc.destroy();

  // Board edits and other circuit snapshots can land while the independent
  // child document is being written. Overlay only this child onto the latest
  // project; never replace newer copper or sibling state with the earlier index.
  const latest = loadProject(projectId);
  if (!latest) return null;
  const finalProject: ProjectDocument = {
    ...latest,
    updatedAt: new Date().toISOString(),
    circuitDocuments: {
      ...latest.circuitDocuments,
      [childCircuitId]: toProjectCircuit(child),
    },
  };
  saveProject(finalProject);

  return {
    project: finalProject,
    childCircuitId,
    childName,
    origin,
    selectedIds: selected.map((c) => c.id as string),
    selectedWireIds: prepared.selectedWireIds,
    componentCount: child.components.length,
    childComponents: child.components,
    childWires: child.wires,
    childJunctions: child.junctions,
    ...(child.layers ? { childLayers: child.layers } : {}),
    ...(child.activeLayerId ? { childActiveLayerId: child.activeLayerId } : {}),
  };
}

export function isFoldableSelection(selectedIds: string[]): boolean {
  return selectedIds.length >= 1;
}
