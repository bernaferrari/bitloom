import type { CircuitBinding } from "@signal-foundry/collab";
import type { ProjectDocument } from "@signal-foundry/project-model";
import {
  preparePortableCircuitImport,
  type PortableCircuitSnapshot,
} from "./portableCircuitModules";
import { toLibComp } from "./studioCircuitAdapters";
import type { StudioCircuitLibraryEntry } from "./studioCircuitLibraryActions";
import { toProjectCircuit } from "./workspace/projectSnapshot";

type ImportPorts = {
  binding: CircuitBinding;
  project: () => ProjectDocument;
  allowsType: (typeId: string) => boolean;
  moduleExists: (id: string) => boolean;
  reject: (reason: "classroom.partUnavailable" | "status.modulesMissing") => void;
  save: (project: ProjectDocument) => void;
  publish: (project: ProjectDocument) => void;
  addLibrary: (library: Record<string, StudioCircuitLibraryEntry>) => void;
  restore: (snapshot: PortableCircuitSnapshot) => void;
};

/** Commit a complete, independent graph before replacing the visible document.
 * A storage failure leaves the live board and its library untouched.
 */
export function applyPortableCircuitImport(
  snapshot: PortableCircuitSnapshot,
  p: ImportPorts,
): boolean {
  const allParts = [
    ...snapshot.components,
    ...(snapshot.modules ?? []).flatMap((module) => module.components),
  ];
  if (allParts.some((part) => !p.allowsType(part.typeId))) {
    p.reject("classroom.partUnavailable");
    return false;
  }
  const included = new Set((snapshot.modules ?? []).map((module) => module.circuitId));
  if (
    allParts.some(
      (part) =>
        part.typeId === "C-SUBCIRCUIT" &&
        (!part.refCircuitId ||
          !(included.has(part.refCircuitId) || p.moduleExists(part.refCircuitId))),
    )
  ) {
    p.reject("status.modulesMissing");
    return false;
  }
  const prepared = preparePortableCircuitImport(snapshot, p.project());
  const project: ProjectDocument = {
    ...prepared.project,
    metadata: {
      ...prepared.project.metadata,
      [`pendingCircuitCheckpoint:${p.binding.circuitId}`]: "1",
    },
    circuitDocuments: {
      ...prepared.project.circuitDocuments,
      [p.binding.circuitId]: toProjectCircuit({
        ...prepared.snapshot,
        circuitId: p.binding.circuitId,
        name: p.binding.name,
      }),
    },
  };
  const library = Object.fromEntries(
    prepared.modules.map((module) => [
      module.circuitId,
      {
        components: module.components.map(toLibComp),
        wires: module.wires.map((wire) => ({ ...wire, id: String(wire.id) })),
      },
    ]),
  );
  p.save(project);
  p.publish(project);
  p.addLibrary(library);
  p.restore(prepared.snapshot);
  return true;
}
