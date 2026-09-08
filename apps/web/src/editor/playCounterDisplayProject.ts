import { createCircuitId, createComponentId } from "@signal-foundry/core";
import type { ProjectDocument } from "@signal-foundry/project-model";
import { COUNTER_DISPLAY_MISSION_ID, counterDisplayTitle } from "../lib/playVisualMission";
import type { LocaleId } from "../lib/i18n";

/** Fork the live counter so the next construction task never seeds over it. */
export function playCounterDisplayProject(current: ProjectDocument, sourceId: string, locale: LocaleId) {
  const source = current.circuitDocuments[sourceId];
  if (!source) throw new Error("Current counter is unavailable");
  const existingId = current.metadata.playCounterDisplayCircuitId;
  const existing = existingId ? current.circuitDocuments[existingId] : undefined;
  const id = existing?.id ?? createCircuitId();
  const name = counterDisplayTitle(locale);
  const right = Math.max(0, ...source.components.map((c) => c.position.x + 160));
  const top = Math.min(160, ...source.components.map((c) => c.position.y));
  const document = existing ?? {
    ...structuredClone(source), id, name,
    components: [...structuredClone(source.components), {
      id: createComponentId(), typeId: "C-HEXDIG", position: { x: right + 100, y: top + 80 },
      rotation: 0 as const, properties: { label: "Count" },
    }],
  };
  const project: ProjectDocument = {
    ...current, activeCircuitId: id, updatedAt: new Date().toISOString(),
    metadata: {
      ...current.metadata, workspaceMode: "mission", missionId: COUNTER_DISPLAY_MISSION_ID,
      playCounterDisplayCircuitId: id,
      [`playMission:${sourceId}`]: "sf.counter4", [`playMission:${id}`]: COUNTER_DISPLAY_MISSION_ID,
    },
    circuits: existing ? current.circuits : [...current.circuits, { id, name }],
    circuitDocuments: { ...current.circuitDocuments, [id]: document },
  };
  return { project, circuitId: id };
}
