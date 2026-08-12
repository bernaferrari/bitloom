import type { Accessor } from "solid-js";
import { t, type LocaleId } from "../lib/i18n";
import type { Mission, MissionCheck } from "../lib/missions";
import type { StuckState } from "../lib/steamBridge";
import type { FocusPref } from "../lib/focusMode";
import { coachCtaLabel, gate1BossCtaLabel, coachTitleLabel } from "../lib/coachCta";
import { BoardRecoveryOverlays } from "./BoardRecoveryOverlays";
import type { CollapseFailureModel } from "./CollapseFailureToast";
import type { MissionClearedModel } from "./MissionClearedToast";
import {
  PostBossCoachCard,
  postBossCoachStage,
  shouldShowPostBossCoach,
} from "./PostBossCoachCard";
import type { MissionClearedState } from "./boardOverlayModels";
import type { StageCompletionToastProps } from "./StageCompletionToast";
import type { StuckHelpToastProps } from "./StuckHelpToast";
import type { WorkspaceGuidanceProps } from "./WorkspaceGuidance";

type SupportTopic =
  "progress" | "factory" | "hierarchy" | "pathChoice" | "softlock" | "deck" | "testStructure";
type StageBeat = StageCompletionToastProps["nextBeat"];

export type StudioRecoverySurfaceProps = Readonly<{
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
  nextStageBeat: (missionId: string) => StageBeat | null;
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
    onOpenSupport: (topic?: SupportTopic) => void;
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

/** Composes recovery and coaching chrome while leaving all state in Studio. */
export function StudioRecoverySurface(props: StudioRecoverySurfaceProps) {
  const missionId = () => props.mission()?.id ?? null;
  const completed = () =>
    new Set([
      ...props.storedCompletedMissions().map(String),
      ...props.completedMissions().map(String),
    ]);
  const nextLabLabel = () => props.nextLabLabel();
  const stageNextId = () => props.stageToastNextId();
  const stageBeat = () => (stageNextId() ? props.nextStageBeat(stageNextId()!) : null);

  return (
    <>
      <PostBossCoachCard
        visible={shouldShowPostBossCoach(
          missionId(),
          completed(),
          props.stuckOpen() || !!props.clearedToast(),
          props.coreLabPassed(),
        )}
        kicker={(() => {
          const stage = postBossCoachStage(missionId() ?? "");
          if (stage === "core") return "Core lab";
          if (stage === "first") return t("coach.firstHour", props.locale);
          if (stage === "timing") return "Timing";
          if (stage === "register") return "Register";
          return t("coach.stageN", props.locale).replace("{n}", String(stage));
        })()}
        title={coachTitleLabel(missionId() ?? "", props.locale)}
        action={
          props.mission()?.id === "sf.gate1-boss"
            ? gate1BossCtaLabel(props.bossPhase(), props.locale)
            : coachCtaLabel(missionId() ?? "", props.locale)
        }
        onAction={props.actions.onAction}
      />
      <BoardRecoveryOverlays
        locale={props.locale}
        cleared={{
          model: props.missionClearedModel(),
          onOpenSupport: (topic) => props.actions.onOpenSupport(topic),
          onFoldModule: props.actions.onFoldModule,
          onNextMission: props.actions.onNextMission,
          onEnterFreePlay: props.actions.onEnterFreePlay,
          onKeepReviewing: props.actions.onKeepReviewing,
        }}
        stuck={{
          visible: props.stuckOpen() && !!props.mission(),
          failureCount: props.stuckState().fails,
          signature: props.stuckState().lastSig,
          tip: props.notTip(),
          whyAvailable:
            props.stuckState().lastSig === "oscillation" ||
            !!(props.missionCheck()?.failOutputs?.length || props.lastFailureHasOutputs()),
          nextLabLabel: nextLabLabel(),
          supportTopic: props.supportTopic(),
          onRestoreSeed: props.actions.onRestoreSeed,
          onOpenQuest: props.actions.onOpenQuest,
          onOpenPrediction: props.actions.onOpenPrediction,
          onOpenWhy: props.actions.onOpenWhy,
          onOpenNextLab: props.actions.onOpenNextLab,
          onResetProgress: props.actions.onResetProgress,
          onOpenSupport: (topic) => props.actions.onOpenSupport(topic),
          onDismiss: props.actions.onDismissStuck,
        }}
        stage={{
          visible: !!props.stageToast() && !props.clearedToast(),
          title: props.stageToast(),
          unlocks: props.stageToastUnlocks(),
          nextMissionTitle: stageNextId() ? props.stageNextTitle(stageNextId()!) : null,
          nextBeat: stageBeat(),
          onOpenProgressSupport: props.actions.onOpenProgressSupport,
          onStartNext: props.actions.onStartNext,
        }}
        guidance={{
          desktopInfo: props.desktopInfo(),
          keyboardTipVisible:
            props.keyboardTip() &&
            !props.gamepadConnected() &&
            !props.pausedStudio() &&
            !props.celebrate() &&
            !props.clearedToast() &&
            !props.primaryAssembleCoach(props.mission()?.id),
          controllerTipVisible:
            props.gamepadConnected() && props.controllerTip() && !props.pausedStudio(),
          gamepadHintVisible:
            (props.gamepadConnected() || props.deckMode()) && !props.pausedStudio(),
          gamepadConnected: props.gamepadConnected(),
          deckMode: props.deckMode(),
          controllerTip: props.controllerTip(),
          onOpenDeckSupport: props.actions.onOpenDeckSupport,
          onDismissKeyboardTip: props.actions.onDismissKeyboardTip,
          onDismissControllerTip: props.actions.onDismissControllerTip,
        }}
        pause={{
          visible: props.pausedStudio(),
          deckMode: props.deckMode(),
          quitConfirm: props.quitConfirm(),
          onResume: props.actions.onResume,
          onOpenKeymap: props.actions.onOpenKeymap,
          onOpenSettings: props.actions.onOpenSettings,
          onOpenSupport: (topic) => props.actions.onOpenSupport(topic),
          onQuitConfirmChange: props.actions.onQuitConfirmChange,
        }}
        failure={{
          visible: props.collapseVisible(),
          model: props.collapseModel(),
          onOpenQuestLock: props.actions.onOpenQuestLock,
          onOpenQuestHint: props.actions.onOpenQuestHint,
          onOpenWhy: props.actions.onFocusWhy,
          onFocusPredict: props.actions.onFocusPredict,
          onFocusCmosForge: props.actions.onFocusCmosForge,
          onOpenSupport: (topic) => props.actions.onOpenSupport(topic),
          onCycleFocus: props.actions.onCycleFocus,
        }}
      />
    </>
  );
}
