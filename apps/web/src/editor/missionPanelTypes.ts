import type { LocaleId } from "../lib/i18n";
import type { MissionCopy } from "../lib/missionCopy";
import type { Mission, MissionCheck } from "../lib/missions";
import type { MasteryState, ReadinessSnapshot } from "../lib/mastery";
import type { OwnershipState } from "../lib/ownership";

import type { PredictionCheck } from "./predictionReview";

export type MissionPanelCheck = Pick<MissionCheck, "passed" | "total"> & {
  ok?: boolean;
} & PredictionCheck;

export type MissionPanelProps = {
  presentation?: "play" | "learning" | undefined;
  mission: Mission;
  locale?: LocaleId;
  check?: MissionCheck | null;
  checkEpoch?: number;
  completedIds?: string[];
  mastery?: MasteryState;
  ownership?: OwnershipState;
  prediction?: Record<string, "0" | "1"> | null;
  predictionLocked?: boolean;
  onPredictionChange?: (next: Record<string, "0" | "1">) => void;
  onCommitPrediction?: (draft?: Record<string, "0" | "1">) => void;
  onCheck?: () => MissionCheck | void | null | undefined;
  onNext?: () => void;
  onSelect?: (m: Mission) => void;
  onBlueprintSubmit?: (
    answer: string,
    result: { ok: boolean; score: number; hits?: string[] },
    mission?: Mission,
  ) => void;
  blueprintMode?: boolean;
  onToggleBlueprint?: (on: boolean) => void;
  /** When true, omit outer chrome used by dock host. */
  embedded?: boolean;
};

export type MissionPanelViewProps = {
  presentation?: "play" | "learning" | undefined;
  mission: Mission;
  embedded?: boolean | undefined;
  locale: LocaleId;
  copy: MissionCopy;
  completed: Set<string>;
  certDone: number;
  certTotal?: number | undefined;
  labSearch: string;
  scaffoldHint: string;
  onSearch: (q: string) => void;
  predLocal: Record<string, "0" | "1">;
  prediction?: Record<string, "0" | "1"> | null | undefined;
  canLock: boolean;
  locked: boolean;
  predKind: string;
  onPredChange: (next: Record<string, "0" | "1">) => void;
  onLock: (draft: Record<string, "0" | "1">) => void;
  isBlueprint: boolean;
  bpAnswer: string;
  bpResult: { ok: boolean; hits: string[]; score: number } | null;
  onAnswerChange: (next: string) => void;
  onSubmit: () => void;
  check: MissionPanelCheck | null;
  pct: number;
  failCoach: string;
  readiness: ReadinessSnapshot | null;
  mastery?: MasteryState | undefined;
  frontier: { owned: number; total: number; borrowed: number } | null;
  completedIds?: string[] | undefined;
  primaryCoachOwns: boolean;
  capsules: Mission[];
  onSelect?: ((m: Mission) => void) | undefined;
  onCheck: () => void;
  onNext?: (() => void) | undefined;
};

export type MissionPanelBodyProps = {
  searchActive?: boolean | undefined;
  locale: LocaleId;
  mission: Mission;
  predLocal: Record<string, "0" | "1">;
  prediction?: Record<string, "0" | "1"> | null | undefined;
  canLock: boolean;
  locked: boolean;
  showFull: boolean;
  showLite: boolean;
  showLocked: boolean;
  showFillHint: boolean;
  onPredChange: (next: Record<string, "0" | "1">) => void;
  onLock: (draft: Record<string, "0" | "1">) => void;
  isBlueprint: boolean;
  bpAnswer: string;
  bpResult: { ok: boolean; hits: string[]; score: number } | null;
  onAnswerChange: (next: string) => void;
  onSubmit: () => void;
  check: MissionPanelCheck | null;
  pct: number;
  failCoach: string;
  readiness: ReadinessSnapshot | null;
  mastery?: MasteryState | undefined;
  frontier: { owned: number; total: number; borrowed: number } | null;
  completedIds?: string[] | undefined;
  completed: Set<string>;
  primaryCoachOwns: boolean;
  capsules: Mission[];
  onSelect?: ((m: Mission) => void) | undefined;
};

export type MissionPanelProgressProps = {
  searchActive?: boolean | undefined;
  locale: LocaleId;
  mission: Mission;
  check: MissionPanelCheck | null;
  pct: number;
  failCoach: string;
  readiness: ReadinessSnapshot | null;
  mastery?: MasteryState | undefined;
  frontier: { owned: number; total: number; borrowed: number } | null;
  completedIds?: string[] | undefined;
  completed: Set<string>;
  primaryCoachOwns: boolean;
  capsules: Mission[];
  onSelect?: ((m: Mission) => void) | undefined;
};

export type MissionPanelHeaderProps = {
  locale: LocaleId;
  mission: Mission;
  copy: MissionCopy;
  completed: Set<string>;
  certDone: number;
  certTotal: number;
  labSearch: string;
  scaffoldHint: string;
  onSearch: (q: string) => void;
};

export type MissionPredCoachProps = {
  check?: MissionPanelCheck | null | undefined;
  locale: LocaleId;
  mission: Mission;
  predLocal: Record<string, "0" | "1">;
  prediction?: Record<string, "0" | "1"> | null | undefined;
  canLock: boolean;
  locked: boolean;
  showFull: boolean;
  showLite: boolean;
  showLocked: boolean;
  showFillHint: boolean;
  onPredChange: (next: Record<string, "0" | "1">) => void;
  onLock: (draft: Record<string, "0" | "1">) => void;
};
