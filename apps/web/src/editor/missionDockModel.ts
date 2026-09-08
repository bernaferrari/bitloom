import type { FirstHourCampaignState } from "../lib/firstHourCampaign";
import type { Mission, MissionCheck } from "../lib/missions";
import type { MasteryState } from "../lib/mastery";
import type { OwnershipState } from "../lib/ownership";

export type MissionDockProps = {
  playCampaign?: FirstHourCampaignState | null | undefined;
  presentation?: "play" | "learning" | undefined;
  mission: Mission;
  check: MissionCheck | null;
  completedIds: string[];
  mastery: MasteryState;
  ownership: OwnershipState;
  prediction: Record<string, "0" | "1">;
  predictionLocked: boolean;
  blueprintMode: boolean;
  onPredictionChange: (next: Record<string, "0" | "1">) => void;
  onCommitPrediction: () => void;
  onToggleBlueprint: (on: boolean) => void;
  onBlueprintSubmit: (answer: string, result: { ok: boolean; score: number }) => void;
  onCheck: () => MissionCheck | void | null | undefined;
  onNext: () => void;
  onSelect: (m: Mission) => void;
  onReview: () => void;
  onPathChosen?: () => void;
  celebrateActive?: boolean;
};

export const DOCK_GATE1_IDS = ["sf.blink", "sf.and", "sf.half-add"] as const;

export function dockCompletedIds(
  sessionIds: readonly string[],
  propIds: readonly string[],
): string[] {
  return sessionIds.length > 0 ? [...sessionIds] : [...propIds];
}

export function dockResolveMission(
  sessionId: string | null | undefined,
  missions: readonly Mission[],
  fallback: Mission,
): Mission {
  if (!sessionId || sessionId === fallback.id) return fallback;
  return missions.find((m) => m.id === sessionId) || fallback;
}

export function dockResolveCheck(
  sessionCheck: MissionCheck | null | undefined,
  propCheck: MissionCheck | null,
): MissionCheck | null {
  return sessionCheck ?? propCheck;
}

export function dockCleared(completedIds: readonly string[], missionId: string): boolean {
  return completedIds.includes(missionId);
}

export function dockSupportTopic(showPathHint: boolean): "pathChoice" | "progress" {
  return showPathHint ? "pathChoice" : "progress";
}

export function dockIsGate1(id: string): boolean {
  return (DOCK_GATE1_IDS as readonly string[]).includes(id);
}

export function pickUnlockedCapsule(
  missions: readonly Mission[],
  unlocked: ReadonlySet<string>,
  completedIds: readonly string[],
): Mission | undefined {
  return (
    missions.find(
      (m) => unlocked.has(m.id) && !completedIds.includes(m.id) && !dockIsGate1(m.id),
    ) || missions.find((m) => unlocked.has(m.id) && !completedIds.includes(m.id))
  );
}
