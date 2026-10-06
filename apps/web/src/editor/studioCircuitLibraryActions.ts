import type { CircuitBinding, CircuitLayer, YJunction, YWire } from "@signal-foundry/collab";
import {
  createCircuitDoc,
  getActiveLayerId,
  listJunctions,
  listLayers,
  listComponents,
  listWires,
  loadDocFromIdb,
} from "@signal-foundry/collab";
import type { CircuitId } from "@signal-foundry/core";
import type { ProjectDocument } from "@signal-foundry/project-model";
import { toLibComp, type LibComp } from "./studioCircuitAdapters";
import { loadCircuitLibrary, retainReferencedCircuitEntries } from "./workspace/circuitLibrary";
import { fromProjectCircuit } from "./workspace/projectSnapshot";

export type StudioCircuitLibraryEntry = {
  components: LibComp[];
  wires: Array<Omit<YWire, "id"> & { id: string }>;
  junctions?: YJunction[];
  layers?: CircuitLayer[];
  activeLayerId?: string;
};

type StudioCircuitLibraryPorts = {
  project: () => ProjectDocument;
  activeCircuitId: string;
  binding: () => CircuitBinding | undefined;
  library: () => Record<string, StudioCircuitLibraryEntry>;
  setCircuitLibrary: (
    library:
      | Record<string, StudioCircuitLibraryEntry>
      | ((
          current: Record<string, StudioCircuitLibraryEntry>,
        ) => Record<string, StudioCircuitLibraryEntry>),
  ) => void;
};

/** Loads sibling circuits without coupling the editor shell to storage details. */
export function createStudioCircuitLibraryActions(ports: StudioCircuitLibraryPorts) {
  function projectCircuitSnapshot(circuitId: string): StudioCircuitLibraryEntry | null {
    const circuit = ports.project().circuitDocuments[circuitId];
    if (!circuit) return null;
    const snapshot = fromProjectCircuit(circuit);
    return {
      components: snapshot.components.map(toLibComp),
      wires: snapshot.wires.map((wire) => ({ ...wire, id: String(wire.id) })),
      ...(snapshot.junctions ? { junctions: snapshot.junctions } : {}),
      ...(snapshot.layers ? { layers: snapshot.layers } : {}),
      ...(snapshot.activeLayerId ? { activeLayerId: snapshot.activeLayerId } : {}),
    };
  }
  async function loadCircuitSnapshot(circuitId: string): Promise<StudioCircuitLibraryEntry | null> {
    let doc: CircuitBinding | undefined;
    try {
      doc = createCircuitDoc(circuitId as CircuitId, "tmp", { initialize: false });
      const loaded =
        (await loadDocFromIdb(circuitId, doc.doc)) ||
        (await loadDocFromIdb(`circuit:${circuitId}`, doc.doc));
      if (!loaded) {
        // A fork/import is already durable in the project before its new Yjs
        // document exists. Its real ports must be available on the first render.
        return projectCircuitSnapshot(circuitId);
      }
      const components = listComponents(doc).map((component) => toLibComp(component));
      const wires = listWires(doc).map((wire) => ({ ...wire, id: String(wire.id) }));
      return {
        components,
        wires,
        junctions: listJunctions(doc),
        layers: listLayers(doc),
        activeLayerId: getActiveLayerId(doc),
      };
    } catch {
      return projectCircuitSnapshot(circuitId);
    } finally {
      doc?.doc.destroy();
    }
  }

  async function refreshCircuitLibrary(): Promise<void> {
    const binding = ports.binding();
    const project = ports.project();
    const referencedCircuitIds = binding
      ? listComponents(binding).flatMap((component) =>
          component.refCircuitId ? [String(component.refCircuitId)] : [],
        )
      : [];
    const library = await loadCircuitLibrary<LibComp>({
      circuits: project.circuits,
      activeCircuitId: ports.activeCircuitId,
      referencedCircuitIds,
      retained: ports.library(),
      active: binding
        ? {
            components: listComponents(binding).map((component) => toLibComp(component)),
            wires: listWires(binding).map((wire) => ({
              ...wire,
              id: String(wire.id),
            })),
            junctions: listJunctions(binding),
            layers: listLayers(binding),
            activeLayerId: getActiveLayerId(binding),
          }
        : null,
      load: loadCircuitSnapshot,
    });
    ports.setCircuitLibrary((current) => {
      const liveBinding = ports.binding();
      const liveReferencedCircuitIds = liveBinding
        ? listComponents(liveBinding).flatMap((component) =>
            component.refCircuitId ? [String(component.refCircuitId)] : [],
          )
        : referencedCircuitIds;
      return retainReferencedCircuitEntries(library, current, liveReferencedCircuitIds);
    });
  }

  return { loadCircuitSnapshot, refreshCircuitLibrary };
}
