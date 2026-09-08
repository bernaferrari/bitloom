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
import { toProjectCircuit } from "../editor/workspace/projectSnapshot";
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
  childComponents: {
    id: string;
    typeId: string;
    x: number;
    y: number;
    label?: string;
    variant?: string;
    refCircuitId?: string;
    code?: string;
    inputValue?: string;
    rotation: number;
    locked?: boolean;
    zIndex?: number;
    layerId?: string;
  }[];
  childWires: {
    id: string;
    points: number[];
    bitWidth?: number;
    label?: string;
    layerId?: string;
  }[];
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

  const geometryLibrary = Object.fromEntries(
    Object.entries(loadProject(projectId)?.circuitDocuments ?? {}).map(([id, circuit]) => [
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
  const bp = createBlueprintFromSelection(
    name,
    foldComponents,
    wires,
    selectedIds,
    geometryLibrary,
  );
  if (!bp) return null;

  // Folding replaces the selected region with one subcircuit box. Remove every
  // parent wire that terminates on a selected pin; keeping those old segments
  // leaves dangling drivers behind (and turns an otherwise valid chip into X).
  const selectedPins = selected.flatMap((component) =>
    componentWorldPins(component, geometryLibrary),
  );
  const isSelectedPin = (x: number, y: number) =>
    selectedPins.some((pin) => Math.hypot(pin.x - x, pin.y - y) <= 1);
  const selectedWireIds = wires
    .filter((wire) => {
      const points = wire.points;
      if (points.length < 4) return false;
      return (
        isSelectedPin(points[0]!, points[1]!) ||
        isSelectedPin(points[points.length - 2]!, points[points.length - 1]!)
      );
    })
    .map((wire) => String(wire.id));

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
    const opts: Parameters<typeof placeComponent>[3] = { rotation: c.rotation };
    if (c.label !== undefined) opts.label = c.label;
    if (c.variant !== undefined) opts.variant = c.variant;
    if (c.locked !== undefined) opts.locked = c.locked;
    if (c.refCircuitId !== undefined) opts.refCircuitId = c.refCircuitId;
    if (c.zIndex !== undefined) opts.zIndex = c.zIndex;
    if (c.code !== undefined) opts.code = c.code;
    if (c.inputValue !== undefined) opts.inputValue = c.inputValue;
    if (c.layerId !== undefined) opts.layerId = c.layerId;
    placeComponent(doc, c.typeId, { x: c.x, y: c.y }, opts);
  }
  for (const w of bp.wires) {
    const pts: { x: number; y: number }[] = [];
    for (let i = 0; i + 1 < w.points.length; i += 2) {
      pts.push({ x: w.points[i]!, y: w.points[i + 1]! });
    }
    if (pts.length >= 2) {
      const options: Parameters<typeof addWire>[2] = {};
      if (w.bitWidth !== undefined) options.bitWidth = w.bitWidth;
      if (w.label !== undefined) options.label = w.label;
      if (w.layerId !== undefined) options.layerId = w.layerId;
      addWire(doc, pts, options);
    }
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
      rotation: c.rotation,
    };
    if (c.label !== undefined) item.label = c.label;
    if (c.variant !== undefined) item.variant = c.variant;
    if (c.refCircuitId !== undefined) item.refCircuitId = c.refCircuitId;
    if (c.code !== undefined) item.code = c.code;
    if (c.inputValue !== undefined) item.inputValue = c.inputValue;
    if (c.locked !== undefined) item.locked = c.locked;
    if (c.zIndex !== undefined) item.zIndex = c.zIndex;
    if (c.layerId !== undefined) item.layerId = c.layerId;
    return item;
  });
  const childWires = listWires(doc).map((w) => {
    const item: FoldModuleResult["childWires"][number] = {
      id: w.id as string,
      points: [...w.points],
    };
    if (w.bitWidth !== undefined) item.bitWidth = w.bitWidth;
    if (w.label !== undefined) item.label = w.label;
    if (w.layerId !== undefined) item.layerId = w.layerId;
    return item;
  });

  const finalProject: ProjectDocument = {
    ...fixed,
    updatedAt: new Date().toISOString(),
    circuitDocuments: {
      ...fixed.circuitDocuments,
      [childCircuitId]: toProjectCircuit({
        circuitId: childCircuitId,
        name: childName,
        components: listComponents(doc),
        wires: listWires(doc),
      }),
    },
  };
  saveProject(finalProject);

  return {
    project: finalProject,
    childCircuitId,
    childName,
    origin: { x: minX, y: minY },
    selectedIds: selected.map((c) => c.id as string),
    selectedWireIds,
    componentCount: bp.components.length,
    childComponents,
    childWires,
  };
}

export function isFoldableSelection(selectedIds: string[]): boolean {
  return selectedIds.length >= 1;
}
