import {
  createCircuitDoc,
  DEFAULT_LAYERS,
  loadDocFromIdb,
  snapshotCircuit,
} from "@signal-foundry/collab";
import {
  createCircuitId,
  createComponentId,
  createJunctionId,
  createWireId,
} from "@signal-foundry/core";
import type { ProjectDocument } from "@signal-foundry/project-model";
import { parseCircuitFile, type CircuitPartSnapshot } from "./studioCircuitExport";
import { fromProjectCircuit, toProjectCircuit } from "./workspace/projectSnapshot";

type Snapshot = ReturnType<typeof parseCircuitFile>;
export type PortableCircuitModule = Snapshot & { circuitId: string; name: string };
export type PortableCircuitSnapshot = Snapshot & { modules?: PortableCircuitModule[] };
const MAX_MODULES = 256;

function references(components: readonly CircuitPartSnapshot[]): string[] {
  return components.flatMap((component) => {
    if (component.typeId !== "C-SUBCIRCUIT") return [];
    if (!component.refCircuitId) throw new Error("A reusable chip is missing its definition");
    return [component.refCircuitId];
  });
}

/** Validate every dependency before returning anything that can replace the live board. */
export function parsePortableCircuitFile(raw: string): PortableCircuitSnapshot {
  const data = JSON.parse(raw);
  const snapshot = parseCircuitFile(raw);
  if (data.modules === undefined) return snapshot;
  if (!Array.isArray(data.modules) || data.modules.length > MAX_MODULES)
    throw new Error("Invalid module library");
  const modules: PortableCircuitModule[] = data.modules.map((module: unknown) => {
    if (
      !module ||
      typeof module !== "object" ||
      !("circuitId" in module) ||
      typeof module.circuitId !== "string" ||
      !module.circuitId.trim() ||
      !("name" in module) ||
      typeof module.name !== "string" ||
      !module.name.trim() ||
      "modules" in module
    )
      throw new Error("Invalid reusable chip");
    return {
      ...parseCircuitFile(JSON.stringify(module)),
      circuitId: module.circuitId,
      name: module.name,
    };
  });
  const known = new Map(modules.map((module) => [module.circuitId, module]));
  if (known.size !== modules.length) throw new Error("Duplicate reusable chip definitions");
  const visited = new Set<string>();
  const visiting = new Set<string>();
  function visit(id: string) {
    if (visiting.has(id)) throw new Error("Recursive reusable chips cannot be imported");
    if (visited.has(id)) return;
    const module = known.get(id);
    if (!module) throw new Error("A reusable chip definition is missing");
    visiting.add(id);
    references(module.components).forEach(visit);
    visiting.delete(id);
    visited.add(id);
  }
  references(snapshot.components).forEach(visit);
  modules.forEach((module) => visit(module.circuitId));
  return { ...snapshot, modules };
}

async function loadModule(project: ProjectDocument, id: string): Promise<PortableCircuitModule> {
  const document = project.circuitDocuments[id];
  if (!document) throw new Error("A reusable chip definition is missing");
  const binding = createCircuitDoc(document.id, document.name, { initialize: false });
  try {
    const loaded =
      project.metadata[`pendingCircuitCheckpoint:${id}`] !== "1" &&
      ((await loadDocFromIdb(id, binding.doc)) ||
        (await loadDocFromIdb(`circuit:${id}`, binding.doc)));
    if (loaded)
      return {
        ...parseCircuitFile(JSON.stringify(snapshotCircuit(binding))),
        circuitId: id,
        name: document.name,
      };
  } catch {
    // The durable project document is an independent recovery source.
  } finally {
    binding.doc.destroy();
  }
  const snapshot = fromProjectCircuit(document);
  const layers = snapshot.layers ?? [...DEFAULT_LAYERS];
  for (const item of [...snapshot.components, ...snapshot.wires]) {
    if (item.layerId && !layers.some((layer) => layer.id === item.layerId)) {
      layers.push({ id: item.layerId, name: item.layerId, visible: true, locked: false });
    }
  }
  return {
    ...parseCircuitFile(
      JSON.stringify({
        ...snapshot,
        layers,
        activeLayerId: snapshot.activeLayerId ?? layers[0]!.id,
      }),
    ),
    circuitId: id,
    name: document.name,
  };
}

/** Export only the reachable graph; unrelated private sheets do not enter a remix file. */
export async function collectPortableCircuitModules(
  components: readonly CircuitPartSnapshot[],
  project: ProjectDocument | undefined,
  load: (project: ProjectDocument, id: string) => Promise<PortableCircuitModule> = loadModule,
): Promise<PortableCircuitModule[]> {
  const modules = new Map<string, PortableCircuitModule>();
  const visiting = new Set<string>();
  async function visit(id: string) {
    if (visiting.has(id)) throw new Error("Recursive reusable chips cannot be shared");
    if (modules.has(id)) return;
    if (!project || modules.size + visiting.size >= MAX_MODULES)
      throw new Error("Reusable chip library is unavailable or too large");
    visiting.add(id);
    const module = await load(project, id);
    for (const reference of references(module.components)) await visit(reference);
    visiting.delete(id);
    modules.set(id, module);
  }
  for (const reference of references(components)) await visit(reference);
  return [...modules.values()];
}

/** Fresh IDs isolate an imported creation from any same-named local chip definitions. */
export function preparePortableCircuitImport(
  snapshot: PortableCircuitSnapshot,
  project: ProjectDocument,
) {
  const modules = snapshot.modules ?? [];
  const circuitIds = new Map(modules.map((module) => [module.circuitId, createCircuitId()]));
  function remap(source: Snapshot): Snapshot {
    const componentIds = new Map(
      source.components.map((component) => [component.id, createComponentId()]),
    );
    const wireIds = new Map(source.wires.map((wire) => [wire.id, createWireId()]));
    const groupIds = new Map(source.components.flatMap((component) =>
      component.groupId ? [[component.groupId, `g_${createComponentId()}`] as const] : []));
    const junctionIds = new Map(
      (source.junctions ?? []).map((junction) => [junction.id, createJunctionId()]),
    );
    const endpoint = (value: NonNullable<Snapshot["wires"][number]["start"]>) => ({
      ...value,
      componentId: componentIds.get(value.componentId)!,
    });
    return {
      ...source,
      components: source.components.map((component) => ({
        ...component,
        id: componentIds.get(component.id)!,
        ...(component.groupId ? { groupId: groupIds.get(component.groupId)! } : {}),
        ...(component.refCircuitId
          ? { refCircuitId: circuitIds.get(component.refCircuitId) ?? component.refCircuitId }
          : {}),
      })),
      wires: source.wires.map((wire) => ({
        ...wire,
        id: wireIds.get(wire.id)!,
        ...(wire.start ? { start: endpoint(wire.start) } : {}),
        ...(wire.end ? { end: endpoint(wire.end) } : {}),
        ...(wire.junctionIds
          ? { junctionIds: wire.junctionIds.map((id) => junctionIds.get(id)!) }
          : {}),
      })),
      ...(source.junctions
        ? {
            junctions: source.junctions.map((junction) => ({
              ...junction,
              id: junctionIds.get(junction.id)!,
              wireIds: junction.wireIds.map((id) => wireIds.get(id)!),
            })),
          }
        : {}),
    };
  }
  const importedModules = modules.map((module) => ({
    ...remap(module),
    circuitId: circuitIds.get(module.circuitId)!,
    name: module.name,
  }));
  const documents = Object.fromEntries(
    importedModules.map((module) => [module.circuitId, toProjectCircuit(module)]),
  );
  return {
    snapshot: remap(snapshot),
    modules: importedModules,
    project: {
      ...project,
      updatedAt: new Date().toISOString(),
      circuits: [
        ...project.circuits,
        ...importedModules.map(({ circuitId: id, name }) => ({ id, name })),
      ],
      circuitDocuments: { ...project.circuitDocuments, ...documents },
    } satisfies ProjectDocument,
  };
}
