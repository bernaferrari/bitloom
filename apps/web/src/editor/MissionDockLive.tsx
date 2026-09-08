import { MissionPanel } from "./MissionPanel";
import type { Mission, MissionCheck } from "../lib/missions";
import type { MasteryState } from "../lib/mastery";
import type { OwnershipState } from "../lib/ownership";

export function MissionDockLive(props: {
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
}) {
  return <MissionPanel embedded {...props} />;
}
