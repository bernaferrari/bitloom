import { createCircuitId, type CircuitId } from "@signal-foundry/core";
import type { ProjectDocument } from "@signal-foundry/project-model";
import { firstHourDirectionMissionId, type FirstHourDirection } from "../lib/firstHourCampaign";
import type { LocaleId } from "../lib/i18n";
import { COUNTER_DISPLAY_MISSION_ID } from "../lib/playVisualMission";
import { playCounterDisplayProject } from "./playCounterDisplayProject";
import { playScoreMachineProject } from "./playScoreMachineProject";
import { SCORE_CONTROLS_MISSION_ID } from "../lib/playScoreMachine";

/** Start the next machine on its own sheet; the caller supplies the live snapshot.
 * Repeating the same transition reuses its sheet rather than clearing player work.
 */
export function playDirectionProject(
  current: ProjectDocument,
  sourceCircuitId: string,
  direction: FirstHourDirection,
  name: string,
): { project: ProjectDocument; circuitId: string } {
  if (!current.circuitDocuments[sourceCircuitId]) throw new Error("Current machine is unavailable");
  const previousId = current.metadata.playDirectionCircuitId;
  const reuse =
    current.metadata.playDirection === direction &&
    previousId &&
    current.circuitDocuments[previousId];
  const circuitId = reuse ? (previousId! as CircuitId) : createCircuitId();
  const firstMachineId = current.metadata.playFirstMachineCircuitId || sourceCircuitId;
  const project: ProjectDocument = {
    ...current,
    activeCircuitId: circuitId,
    updatedAt: new Date().toISOString(),
    metadata: {
      ...current.metadata,
      workspaceMode: "mission",
      missionId: firstHourDirectionMissionId(direction),
      playFirstMachineCircuitId: firstMachineId,
      playDirectionCircuitId: circuitId,
      playDirection: direction,
      ...(direction === "visual" ? { playMachine: "score", [`playMission:${circuitId}`]: "sf.counter4" } : {}),
    },
    circuits: reuse ? current.circuits : [...current.circuits, { id: circuitId, name }],
    circuitDocuments: reuse
      ? current.circuitDocuments
      : {
          ...current.circuitDocuments,
          [circuitId]: { id: circuitId, name, components: [], wires: [] },
        },
  };
  return { project, circuitId };
}

export function createPlayDirectionLauncher(ports: {
  snapshot: () => ProjectDocument;
  circuitId: string;
  name: (direction: FirstHourDirection) => string;
  canMutate: () => boolean;
  passed: () => boolean;
  flush: () => Promise<boolean>;
  save: (project: ProjectDocument) => void;
  publish: (project: ProjectDocument) => void;
  select: (circuitId: string) => void;
}) {
  async function publish(result: { project: ProjectDocument; circuitId: string }) {
    ports.save(result.project);
    ports.publish(result.project);
    sessionStorage.removeItem(`cs:mission:${result.project.id}`);
    sessionStorage.removeItem(`cs:seed:${result.project.id}`);
    ports.select(result.circuitId);
  }
  const launch = async (direction: FirstHourDirection): Promise<void> => {
    if (!ports.canMutate()) throw new Error("Workspace is not editable");
    if (!(await ports.flush())) throw new Error("Current machine could not be saved");
    const current = ports.snapshot();
    const result = playDirectionProject(current, ports.circuitId, direction, ports.name(direction));
    await publish(result);
  };
  let continuing = false;
  return Object.assign(launch, {
    async continueVisual(missionId: string | undefined, locale: LocaleId): Promise<boolean> {
      const metadata = ports.snapshot().metadata;
      if (metadata.experience !== "play") return false;
      if (metadata.playDirection === "sound" || metadata.playDirection === "programmable") {
        return missionId === firstHourDirectionMissionId(metadata.playDirection);
      }
      if (metadata.playDirection !== "visual") return false;
      if (missionId === SCORE_CONTROLS_MISSION_ID) return true;
      if (missionId !== "sf.counter4" && missionId !== COUNTER_DISPLAY_MISSION_ID) return false;
      if (!ports.passed()) return true;
      if (continuing) return true;
      continuing = true;
      try {
        if (!ports.canMutate()) throw new Error("Workspace is not editable");
        if (!(await ports.flush())) throw new Error("Current counter could not be saved");
        if (!ports.passed()) return true;
        const current = ports.snapshot();
        await publish(missionId === "sf.counter4"
          ? playCounterDisplayProject(current, ports.circuitId, locale)
          : playScoreMachineProject(current, ports.circuitId, locale));
        return true;
      } finally { continuing = false; }
    },
  });
}
