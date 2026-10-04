import { createCircuitId, createComponentId, type CircuitId } from "@signal-foundry/core";
import type { CircuitDocument, ComponentInstance, ProjectDocument } from "@signal-foundry/project-model";
import type { LocaleId } from "../lib/i18n";
import { SCORE_CONTROLS_MISSION_ID, scoreMachineStage } from "../lib/playScoreMachine";

/** Copy the reachable chip graph once, remapping references to independent definitions.
 * Wire endpoints and component metadata stay intact within each copied sheet.
 */
export function forkScoreMachineCircuit(current: ProjectDocument, sourceId: string, name: string) {
  if (!current.circuitDocuments[sourceId]) throw new Error("Current machine is unavailable");
  const ids = new Map<string, CircuitId>();
  const documents: Record<string, CircuitDocument> = {};
  const summaries: ProjectDocument["circuits"][number][] = [];
  function copy(sourceCircuitId: string): CircuitId {
    const copiedId = ids.get(sourceCircuitId);
    if (copiedId) return copiedId;
    const source = current.circuitDocuments[sourceCircuitId];
    if (!source) throw new Error("A referenced chip is unavailable");
    const id = createCircuitId();
    ids.set(sourceCircuitId, id);
    const copyName = sourceCircuitId === sourceId ? name : `${source.name} · ${name}`;
    const clone = structuredClone(source);
    const components = clone.components.map((component) => {
      const reference = component.properties.refCircuitId;
      if (component.typeId !== "C-SUBCIRCUIT" || typeof reference !== "string") return component;
      return { ...component, properties: { ...component.properties, refCircuitId: copy(reference) } };
    });
    documents[id] = { ...clone, id, name: copyName, components };
    summaries.push({ id, name: copyName });
    return id;
  }
  const circuitId = copy(sourceId);
  return { circuitId, documents, summaries };
}

/** Keep the player's real display and add only unwired control sockets. */
export function playScoreMachineProject(current: ProjectDocument, sourceId: string, locale: LocaleId) {
  const source = current.circuitDocuments[sourceId];
  if (!source) throw new Error("Current display is unavailable");
  const stage = scoreMachineStage(SCORE_CONTROLS_MISSION_ID)!;
  const existingId = current.metadata.playScoreControlsCircuitId;
  const existing = existingId && existingId !== sourceId ? current.circuitDocuments[existingId] : undefined;
  const fork = existing ? null : forkScoreMachineCircuit(current, sourceId, stage.title[locale]);
  const circuitId = existing?.id ?? fork!.circuitId;
  const document = existing ?? fork!.documents[circuitId]!;
  const left = Math.min(40, ...source.components.map((component) => component.position.x));
  const bottom = Math.max(0, ...source.components.map((component) => component.position.y + 160)) + 100;
  const controls: ComponentInstance[] = existing ? [] : ["EN", "RESET"].flatMap((label, index) => {
    if (document.components.some((component) => component.typeId === "C-INPUT" && component.properties.label === label)) return [];
    return [{ id: createComponentId(), typeId: "C-INPUT", position: { x: left + index * 120, y: bottom }, rotation: 0, properties: { label, inputValue: "0" } }];
  });
  const project: ProjectDocument = {
    ...current, activeCircuitId: circuitId, updatedAt: new Date().toISOString(),
    metadata: {
      ...current.metadata, workspaceMode: "mission", missionId: SCORE_CONTROLS_MISSION_ID,
      playMachine: "score", playDirection: "visual", playScoreControlsCircuitId: circuitId,
      [`playMission:${sourceId}`]: "sf.counter-display", [`playMission:${circuitId}`]: SCORE_CONTROLS_MISSION_ID,
    },
    circuits: existing ? current.circuits : [...current.circuits, ...fork!.summaries],
    circuitDocuments: existing ? current.circuitDocuments : { ...current.circuitDocuments, ...fork!.documents, [circuitId]: { ...document, components: [...document.components, ...controls] } },
  };
  return { project, circuitId };
}
