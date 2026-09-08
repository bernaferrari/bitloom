import type { MissionPreludeRailProps } from "./MissionPreludeRail";
import type { ComponentProps } from "solid-js";
import { MissionRailHost } from "./MissionRailHost";
import type { StudioMissionRailSurfaceProps } from "./studioMissionRailSurfaceTypes";
import {
  railFirstSessionSupportTopic,
  railFreePlaySupportTopic,
  railGlossarySupportTopic,
  railPathHandoffSupportTopic,
} from "./studioMissionRailView";

export function buildPreludeRailProps(
  props: StudioMissionRailSurfaceProps,
): Omit<MissionPreludeRailProps, "children"> {
  return {
    locale: props.locale,
    activeMission: props.activeMission,
    foregroundLiving: props.foregroundLiving,
    living: {
      demandLevel: props.living.demandLevel,
      demand: props.living.demand,
      device: props.living.device,
      simulationRunning: props.living.simulationRunning,
      demandSatisfied: props.living.demandSatisfied,
      guide: props.living.guide,
      onRunSimulation: props.actions.onRunSimulation,
      onEaseDemand: props.actions.onEaseDemand,
      onRaiseDemand: props.actions.onRaiseDemand,
      onOpenSupport: (topic) => props.actions.onOpenSupport(topic),
    },
    freePlay: {
      spineComplete: props.freePlay.spineComplete,
      firstLightComplete: props.freePlay.firstLightComplete,
      onOpenSupport: () => props.actions.onOpenSupport(railFreePlaySupportTopic()),
      onStartFirstLight: props.actions.onStartFirstLight,
      onContinueBasics: props.actions.onContinueBasics,
      onOpenElective: props.actions.onOpenElective,
      onOpenArchitecture: props.actions.onOpenArchitecture,
      onOpenResearch: props.actions.onOpenResearch,
      onReplayFirstLight: props.actions.onReplayFirstLight,
    },
    firstSession: {
      visible: props.firstSession.visible,
      tourStep: props.firstSession.tourStep,
      onboard: props.firstSession.onboard,
      onTourStepChange: props.actions.onTourStepChange,
      onDismissOnboarding: props.actions.onDismissOnboarding,
      onOpenSupport: () => props.actions.onOpenSupport(railFirstSessionSupportTopic()),
    },
    curriculum: {
      completedMissionIds: props.curriculum.completedMissionIds,
      activeMissionId: props.curriculum.activeMissionId,
      full: props.curriculum.full,
      delayedPathReady: props.curriculum.delayedPathReady,
      labHint: props.curriculum.labHint,
      onRailModeChange: props.actions.onRailModeChange,
      onSettingsSupportOpenChange: props.actions.onSettingsSupportOpenChange,
      onSettingsOpenChange: props.actions.onSettingsOpenChange,
      onStatusChange: props.actions.onStatusChange,
      onOpenMission: props.actions.onOpenMission,
    },
    readiness: {
      visible: props.readiness.visible,
      model: props.readiness.model,
      onOpenSupport: (topic) => props.actions.onOpenSupport(topic),
      onOpenRelated: props.actions.onOpenRelated,
      onRelatedLocked: props.actions.onRelatedLocked,
      onCycleDifficulty: props.actions.onCycleDifficulty,
    },
    pathHandoff: {
      visible: props.pathHandoff.visible,
      examPassed: props.pathHandoff.examPassed,
      onOpenSupport: () => props.actions.onOpenSupport(railPathHandoffSupportTopic()),
      onTakeExam: props.actions.onTakeExam,
      onChoosePath: (pathId) => props.actions.onChoosePath(pathId),
    },
    glossary: {
      terms: props.glossary.terms,
      focused: props.glossary.focused,
      onOpenSupport: () => props.actions.onOpenSupport(railGlossarySupportTopic()),
      onToggleTerm: props.actions.onToggleGlossaryTerm,
    },
  };
}

export function buildMissionRailHostProps(
  props: StudioMissionRailSurfaceProps,
): ComponentProps<typeof MissionRailHost> {
  return {
    playCampaign: props.host.playCampaign,
    presentation: props.foregroundLiving ? "play" : "learning",
    celebrateActive: props.host.celebrateActive,
    epoch: props.host.epoch,
    mission: props.activeMission,
    check: props.host.check,
    completedIds: props.host.completedIds,
    mastery: props.host.mastery,
    ownership: props.host.ownership,
    prediction: props.host.prediction,
    predictionLocked: props.host.predictionLocked,
    blueprintMode: props.host.blueprintMode,
    onPredictionChange: props.actions.onPredictionChange,
    onCommitPrediction: props.actions.missionHost.onCommitPrediction,
    onToggleBlueprint: props.actions.missionHost.onToggleBlueprint,
    onBlueprintSubmit: props.actions.missionHost.onBlueprintSubmit,
    onCheck: props.actions.missionHost.onCheck,
    onNext: props.actions.missionHost.onNext,
    onOpenArch: props.actions.missionHost.onOpenArch,
    onSelect: props.actions.missionHost.onSelect,
    onReview: props.actions.missionHost.onReview,
    onPathChosen: props.actions.missionHost.onPathChosen,
  };
}
