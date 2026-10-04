import type { Accessor } from "solid-js";
import type { LocaleId } from "../lib/i18n";
import type { Mission, MissionCheck } from "../lib/missions";
import type { StuckState } from "../lib/steamBridge";
import type { FocusPref } from "../lib/focusMode";
import type { CollapseFailureModel } from "./CollapseFailureToast";
import type { MissionClearedModel } from "./MissionClearedToast";
import type { MissionClearedState } from "./boardOverlayModels";
import type { StageCompletionToastProps } from "./StageCompletionToast";
import type { StuckHelpToastProps } from "./StuckHelpToast";
import type { WorkspaceGuidanceProps } from "./WorkspaceGuidance";

export type RecoverySupportTopic =
  | "progress"
  | "factory"
  | "hierarchy"
  | "pathChoice"
  | "softlock"
  | "deck"
  | "testStructure";
export type RecoveryStageBeat = StageCompletionToastProps["nextBeat"];

export type StudioRecoverySurfaceProps = Readonly<{
  playMetadata?: Readonly<Record<string, string>> | undefined;
  components?: Accessor<readonly { typeId: string }[]>;
  locale: LocaleId;
  mission: Accessor<Mission | null>;
  completedMissions: Accessor<readonly string[]>;
  storedCompletedMissions: () => readonly string[];
  stuckOpen: Accessor<boolean>;
  stuckState: Accessor<StuckState>;
  clearedToast: Accessor<MissionClearedState | null>;
  missionClearedModel: Accessor<MissionClearedModel | null>;
  stageToast: Accessor<string | null>;
  stageToastUnlocks: Accessor<readonly string[]>;
  stageToastNextId: Accessor<string | null>;
  nextStageBeat: (missionId: string) => RecoveryStageBeat | null;
  stageNextTitle: (missionId: string) => string | null;
  nextLabLabel: () => string | null;
  supportTopic: () => "hierarchy" | "softlock";
  notTip: Accessor<StuckHelpToastProps["tip"]>;
  missionCheck: Accessor<MissionCheck | null>;
  lastFailureHasOutputs: () => boolean;
  collapseVisible: Accessor<boolean>;
  collapseModel: Accessor<CollapseFailureModel>;
  desktopInfo: Accessor<WorkspaceGuidanceProps["desktopInfo"]>;
  keyboardTip: Accessor<boolean>;
  gamepadConnected: Accessor<boolean>;
  controllerTip: Accessor<boolean>;
  deckMode: Accessor<boolean>;
  pausedStudio: Accessor<boolean>;
  quitConfirm: Accessor<boolean>;
  bossPhase: Accessor<"living" | "static">;
  celebrate: Accessor<boolean>;
  primaryAssembleCoach: (missionId: string | undefined) => boolean;
  focusPref: Accessor<FocusPref>;
  coreLabPassed: () => boolean;
  actions: Readonly<{
    onAction: () => void;
    onOpenSupport: (topic?: RecoverySupportTopic) => void;
    onFoldModule: () => void;
    onNextMission: () => void;
    onEnterFreePlay: () => void;
    onKeepReviewing: () => void;
    onRestoreSeed: () => void;
    onOpenQuest: () => void;
    onOpenPrediction: () => void;
    onOpenWhy: () => void;
    onOpenNextLab: () => void;
    onResetProgress: () => void;
    onDismissStuck: () => void;
    onOpenProgressSupport: () => void;
    onStartNext: () => void;
    onOpenDeckSupport: () => void;
    onDismissKeyboardTip: () => void;
    onDismissControllerTip: () => void;
    onResume: () => void;
    onOpenKeymap: () => void;
    onOpenSettings: () => void;
    onQuitConfirmChange: (confirming: boolean) => void;
    onOpenQuestLock: () => void;
    onOpenQuestHint: () => void;
    onFocusWhy: (output?: string) => void;
    onFocusPredict: () => void;
    onFocusCmosForge: () => void;
    onCycleFocus: () => void;
  }>;
}>;
