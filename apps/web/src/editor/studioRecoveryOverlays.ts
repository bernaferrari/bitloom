import type { BoardRecoveryOverlaysProps } from "./BoardRecoveryOverlays";
import type { StudioRecoverySurfaceProps } from "./studioRecoverySurfaceTypes";
import {
  controllerTipVisible,
  gamepadHintVisible,
  keyboardTipVisible,
  stuckWhyAvailable,
} from "./studioRecoveryView";

export function buildRecoveryOverlays(
  props: StudioRecoverySurfaceProps,
): BoardRecoveryOverlaysProps {
  const stageNextId = props.stageToastNextId();
  return {
    locale: props.locale,
    cleared: {
      model: props.missionClearedModel(),
      onOpenSupport: (topic) => props.actions.onOpenSupport(topic),
      onFoldModule: props.actions.onFoldModule,
      onNextMission: props.actions.onNextMission,
      onEnterFreePlay: props.actions.onEnterFreePlay,
      onKeepReviewing: props.actions.onKeepReviewing,
    },
    stuck: {
      visible: props.stuckOpen() && !!props.mission(),
      failureCount: props.stuckState().fails,
      signature: props.stuckState().lastSig,
      tip: props.notTip(),
      whyAvailable: stuckWhyAvailable(
        props.stuckState().lastSig,
        props.missionCheck()?.failOutputs?.length,
        props.lastFailureHasOutputs(),
      ),
      nextLabLabel: props.nextLabLabel(),
      supportTopic: props.supportTopic(),
      onRestoreSeed: props.actions.onRestoreSeed,
      onOpenQuest: props.actions.onOpenQuest,
      onOpenPrediction: props.actions.onOpenPrediction,
      onOpenWhy: props.actions.onOpenWhy,
      onOpenNextLab: props.actions.onOpenNextLab,
      onResetProgress: props.actions.onResetProgress,
      onOpenSupport: (topic) => props.actions.onOpenSupport(topic),
      onDismiss: props.actions.onDismissStuck,
    },
    stage: {
      visible: !!props.stageToast() && !props.clearedToast(),
      title: props.stageToast(),
      unlocks: props.stageToastUnlocks(),
      nextMissionTitle: stageNextId ? props.stageNextTitle(stageNextId) : null,
      nextBeat: stageNextId ? props.nextStageBeat(stageNextId) : null,
      onOpenProgressSupport: props.actions.onOpenProgressSupport,
      onStartNext: props.actions.onStartNext,
    },
    guidance: {
      desktopInfo: props.desktopInfo(),
      keyboardTipVisible: keyboardTipVisible({
        keyboardTip: props.keyboardTip(),
        gamepadConnected: props.gamepadConnected(),
        pausedStudio: props.pausedStudio(),
        celebrate: props.celebrate(),
        clearedToast: !!props.clearedToast(),
        primaryAssembleCoach: props.primaryAssembleCoach(props.mission()?.id),
      }),
      controllerTipVisible: controllerTipVisible(
        props.gamepadConnected(),
        props.controllerTip(),
        props.pausedStudio(),
      ),
      gamepadHintVisible: gamepadHintVisible(
        props.gamepadConnected(),
        props.deckMode(),
        props.pausedStudio(),
      ),
      gamepadConnected: props.gamepadConnected(),
      deckMode: props.deckMode(),
      controllerTip: props.controllerTip(),
      onOpenDeckSupport: props.actions.onOpenDeckSupport,
      onDismissKeyboardTip: props.actions.onDismissKeyboardTip,
      onDismissControllerTip: props.actions.onDismissControllerTip,
    },
    pause: {
      visible: props.pausedStudio(),
      deckMode: props.deckMode(),
      quitConfirm: props.quitConfirm(),
      onResume: props.actions.onResume,
      onOpenKeymap: props.actions.onOpenKeymap,
      onOpenSettings: props.actions.onOpenSettings,
      onOpenSupport: (topic) => props.actions.onOpenSupport(topic),
      onQuitConfirmChange: props.actions.onQuitConfirmChange,
    },
    failure: {
      visible: props.collapseVisible(),
      model: props.collapseModel(),
      onOpenQuestLock: props.actions.onOpenQuestLock,
      onOpenQuestHint: props.actions.onOpenQuestHint,
      onOpenWhy: props.actions.onFocusWhy,
      onFocusPredict: props.actions.onFocusPredict,
      onFocusCmosForge: props.actions.onFocusCmosForge,
      onOpenSupport: (topic) => props.actions.onOpenSupport(topic),
      onCycleFocus: props.actions.onCycleFocus,
    },
  };
}
