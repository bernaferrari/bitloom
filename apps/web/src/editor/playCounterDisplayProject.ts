import { createComponentId } from "@signal-foundry/core";
import type { ProjectDocument } from "@signal-foundry/project-model";
import { COUNTER_DISPLAY_MISSION_ID, counterDisplayTitle } from "../lib/playVisualMission";
import type { LocaleId } from "../lib/i18n";
import { forkScoreMachineCircuit } from "./playScoreMachineProject";

/** Fork the live counter so the next construction task never seeds over it. */
export function playCounterDisplayProject(current: ProjectDocument, sourceId: string, locale: LocaleId) {
  const source = current.circuitDocuments[sourceId];
  if (!source) throw new Error("Current counter is unavailable");
  const existingId = current.metadata.playCounterDisplayCircuitId;
  const existing = existingId && existingId !== sourceId ? current.circuitDocuments[existingId] : undefined;
  const name = counterDisplayTitle(locale);
  const fork = existing ? null : forkScoreMachineCircuit(current, sourceId, name);
  const id = existing?.id ?? fork!.circuitId;
  const copied = existing ?? fork!.documents[id]!;
  const right = Math.max(0, ...source.components.map((c) => c.position.x + 160));
  const top = Math.min(160, ...source.components.map((c) => c.position.y));
  const document = existing ?? {
    ...copied,
    components: [...copied.components, ...(copied.components.some((component) => component.typeId === "C-HEXDIG" && component.properties.label === "Count") ? [] : [{
      id: createComponentId(), typeId: "C-HEXDIG", position: { x: right + 100, y: top + 80 },
      rotation: 0 as const, properties: { label: "Count" },
    }])],
  };
  const project: ProjectDocument = {
    ...current, activeCircuitId: id, updatedAt: new Date().toISOString(),
    metadata: {
      ...current.metadata, workspaceMode: "mission", missionId: COUNTER_DISPLAY_MISSION_ID,
      playMachine: "score", playDirection: "visual", playDirectionCircuitId: current.metadata.playDirectionCircuitId || sourceId,
      playCounterDisplayCircuitId: id,
      [`playMission:${sourceId}`]: "sf.counter4", [`playMission:${id}`]: COUNTER_DISPLAY_MISSION_ID,
    },
    circuits: existing ? current.circuits : [...current.circuits, ...fork!.summaries],
    circuitDocuments: existing ? current.circuitDocuments : { ...current.circuitDocuments, ...fork!.documents, [id]: document },
  };
  return { project, circuitId: id };
}
