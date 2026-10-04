import type { ProjectDocument } from "@signal-foundry/project-model";
import type { MissionCheck } from "../lib/missions";
import {
  markScoreMachineStageComplete,
  scoreMachineProgress,
  scoreMachineStage,
} from "../lib/playScoreMachine";

type CheckpointPorts = Readonly<{
  missionId: string | undefined;
  check: Pick<MissionCheck, "ok"> | undefined;
  circuitId: string;
  project: () => ProjectDocument;
  canMutate: () => boolean;
  save: (project: ProjectDocument) => void;
  publish: (project: ProjectDocument) => void;
  onFailure: () => void;
}>;

/** A checkpoint records a real tested build; it never claims edited work still passes. */
export function recordScoreMachineCheckpoint(ports: CheckpointPorts): boolean {
  if (!ports.check?.ok || !ports.canMutate()) return false;
  const current = ports.project();
  if (current.metadata.experience !== "play") return false;
  const stage = scoreMachineStage(ports.missionId);
  const legacyVisual =
    stage &&
    current.metadata.playDirection === "visual" &&
    current.metadata[stage.circuitMetadataKey] === ports.circuitId &&
    (current.metadata[`playMission:${ports.circuitId}`] ?? current.metadata.missionId) ===
      ports.missionId;
  const ownedMetadata =
    legacyVisual && !current.metadata.playMachine
      ? {
          ...current.metadata,
          playMachine: "score",
          [`playMission:${ports.circuitId}`]: ports.missionId!,
        }
      : current.metadata;
  const progress = scoreMachineProgress(ownedMetadata, ports.circuitId);
  if (!progress || progress.stage.missionId !== ports.missionId) return false;
  const metadata = markScoreMachineStageComplete(ownedMetadata, progress.stage.missionId);
  if (metadata.playScoreCompleted === current.metadata.playScoreCompleted) return true;
  try {
    const next = { ...current, metadata };
    ports.save(next);
    ports.publish(next);
    return true;
  } catch {
    ports.onFailure();
    return false;
  }
}
