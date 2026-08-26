import type { LocaleId } from "../lib/i18n";

export type MissionTrack = "build" | "run" | "explain";
export type SupportTopic = "exam" | "testStructure" | "progress";

export type MissionReadinessModel = {
  certDone: number;
  certTotal: number;
  hoursDone: number;
  hoursLeft: number;
  currentHours: number;
  pathLabel: string;
  pathHours: number;
  pathId: string | null;
  readiness: number;
  track: MissionTrack | null;
  difficulty: number | null;
  failTrace: { row: number; inputs: Record<string, string>; outputs: string[] } | null;
  prerequisites: string[];
  related: Array<{ id: string; title: string; open: boolean; reason: string }>;
  sequentialTip: boolean;
  gateReadiness: number | null;
  pathMode: {
    id: string;
    epoch: number;
    difficulty: string;
    difficultyTitle: string;
    title: string;
    requirePrediction: boolean;
    challengeScore: number | null;
  } | null;
  mastery: Array<{ id: string; title: string; blurb: string; score: number }>;
};

export type MissionReadinessCardProps = {
  locale: LocaleId;
  visible: boolean;
  model: MissionReadinessModel;
  onOpenSupport: (topic: SupportTopic) => void;
  onOpenRelated: (missionId: string) => void;
  onRelatedLocked: (reason: string) => void;
  onCycleDifficulty: () => void;
};
