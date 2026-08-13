import type { Mission, MissionCheck } from "../lib/missions";
import type { LocaleId } from "../lib/i18n";
import type { OnboardState } from "../lib/onboardingChecklist";
import type { MasteryState } from "../lib/mastery";
import type { OwnershipState } from "../lib/ownership";
import type { DemandProfile } from "../lib/demandDial";
import type { LivingDeviceSnapshot } from "../lib/livingDevice";
import type { ArchitecturePathId } from "../lib/campaignPaths";
import type { MissionPreludeRailProps } from "./MissionPreludeRail";
import type { GlossaryTerm } from "./CurriculumContextPanels";
import { MissionPreludeRail } from "./MissionPreludeRail";
import { MissionRailHost } from "./MissionRailHost";
import type { MissionReadinessModel } from "./MissionReadinessCard";
import type { MissionHostActions } from "./workspace/missionHostActions";

type LivingGuide = { goal: string; blurb: string; kind: string } | null;

export type StudioMissionRailSurfaceProps = Readonly<{
  locale: LocaleId;
  activeMission: Mission | null;
  living: Readonly<{
    demandLevel: number;
    demand: DemandProfile;
    device: LivingDeviceSnapshot;
    simulationRunning: boolean;
    demandSatisfied: boolean;
    guide: LivingGuide;
  }>;
  freePlay: Readonly<{
    spineComplete: boolean;
    firstLightComplete: boolean;
  }>;
  firstSession: Readonly<{
    visible: boolean;
    tourStep: number;
    onboard: OnboardState;
  }>;
  curriculum: Readonly<{
    completedMissionIds: readonly string[];
    activeMissionId: string | null;
    full: boolean;
    delayedPathReady: boolean;
    labHint: { stageId: string; stepId: string } | null;
  }>;
  readiness: Readonly<{
    visible: boolean;
    model: MissionReadinessModel;
  }>;
  pathHandoff: Readonly<{
    visible: boolean;
    examPassed: boolean;
  }>;
  glossary: Readonly<{
    terms: readonly GlossaryTerm[];
    focused: GlossaryTerm | null;
  }>;
  host: Readonly<{
    celebrateActive: boolean;
    epoch: number;
    check: MissionCheck | null;
    completedIds: string[];
    mastery: MasteryState;
    ownership: OwnershipState;
    prediction: Record<string, "0" | "1">;
    predictionLocked: boolean;
    blueprintMode: boolean;
  }>;
  actions: Readonly<{
    onRunSimulation: () => void;
    onEaseDemand: () => void;
    onRaiseDemand: () => void;
    onOpenSupport: (topic: string) => void;
    onStartFirstLight: () => void;
    onContinueBasics: () => void;
    onOpenElective: () => void;
    onOpenArchitecture: () => void;
    onOpenResearch: () => void;
    onReplayFirstLight: () => void;
    onTourStepChange: (step: number) => void;
    onDismissOnboarding: () => void;
    onRailModeChange: (mode: "compact" | "full") => void;
    onSettingsSupportOpenChange: (open: boolean) => void;
    onSettingsOpenChange: (open: boolean) => void;
    onStatusChange: (status: string) => void;
    onOpenMission: (missionId: string) => void;
    onOpenRelated: (missionId: string) => void;
    onRelatedLocked: (reason: string) => void;
    onCycleDifficulty: () => void;
    onTakeExam: () => void;
    onChoosePath: (pathId: ArchitecturePathId) => void;
    onToggleGlossaryTerm: (term: GlossaryTerm) => void;
    missionHost: MissionHostActions;
    onPredictionChange: (next: Record<string, "0" | "1">) => void;
  }>;
}>;

/**
 * Presentation boundary for the mission rail inside the Studio shell.
 *
 * The editor owns all Solid signals, persistence, and commands. This surface
 * only maps a typed snapshot and action ports into the curriculum rail and
 * mission host, which makes the dense rail independently renderable.
 */
export function StudioMissionRailSurface(props: StudioMissionRailSurfaceProps) {
  const living: MissionPreludeRailProps["living"] = {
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
  };
  const freePlay: MissionPreludeRailProps["freePlay"] = {
    spineComplete: props.freePlay.spineComplete,
    firstLightComplete: props.freePlay.firstLightComplete,
    onOpenSupport: () => props.actions.onOpenSupport("emptyEndgame"),
    onStartFirstLight: props.actions.onStartFirstLight,
    onContinueBasics: props.actions.onContinueBasics,
    onOpenElective: props.actions.onOpenElective,
    onOpenArchitecture: props.actions.onOpenArchitecture,
    onOpenResearch: props.actions.onOpenResearch,
    onReplayFirstLight: props.actions.onReplayFirstLight,
  };
  const firstSession: MissionPreludeRailProps["firstSession"] = {
    visible: props.firstSession.visible,
    tourStep: props.firstSession.tourStep,
    onboard: props.firstSession.onboard,
    onTourStepChange: props.actions.onTourStepChange,
    onDismissOnboarding: props.actions.onDismissOnboarding,
    onOpenSupport: () => props.actions.onOpenSupport("softlock"),
  };
  const curriculum: MissionPreludeRailProps["curriculum"] = {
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
  };
  const readiness: MissionPreludeRailProps["readiness"] = {
    visible: props.readiness.visible,
    model: props.readiness.model,
    onOpenSupport: (topic) => props.actions.onOpenSupport(topic),
    onOpenRelated: props.actions.onOpenRelated,
    onRelatedLocked: props.actions.onRelatedLocked,
    onCycleDifficulty: props.actions.onCycleDifficulty,
  };
  const pathHandoff: MissionPreludeRailProps["pathHandoff"] = {
    visible: props.pathHandoff.visible,
    examPassed: props.pathHandoff.examPassed,
    onOpenSupport: () => props.actions.onOpenSupport("pathChoice"),
    onTakeExam: props.actions.onTakeExam,
    onChoosePath: (pathId) => props.actions.onChoosePath(pathId),
  };
  const glossary: MissionPreludeRailProps["glossary"] = {
    terms: props.glossary.terms,
    focused: props.glossary.focused,
    onOpenSupport: () => props.actions.onOpenSupport("mit"),
    onToggleTerm: props.actions.onToggleGlossaryTerm,
  };

  return (
    <MissionPreludeRail
      locale={props.locale}
      activeMission={props.activeMission}
      living={living}
      freePlay={freePlay}
      firstSession={firstSession}
      curriculum={curriculum}
      readiness={readiness}
      pathHandoff={pathHandoff}
      glossary={glossary}
    >
      <MissionRailHost
        celebrateActive={props.host.celebrateActive}
        epoch={props.host.epoch}
        mission={props.activeMission}
        check={props.host.check}
        completedIds={props.host.completedIds}
        mastery={props.host.mastery}
        ownership={props.host.ownership}
        prediction={props.host.prediction}
        predictionLocked={props.host.predictionLocked}
        blueprintMode={props.host.blueprintMode}
        onPredictionChange={props.actions.onPredictionChange}
        onCommitPrediction={props.actions.missionHost.onCommitPrediction}
        onToggleBlueprint={props.actions.missionHost.onToggleBlueprint}
        onBlueprintSubmit={props.actions.missionHost.onBlueprintSubmit}
        onCheck={props.actions.missionHost.onCheck}
        onNext={props.actions.missionHost.onNext}
        onOpenArch={props.actions.missionHost.onOpenArch}
        onSelect={props.actions.missionHost.onSelect}
        onReview={props.actions.missionHost.onReview}
        onPathChosen={props.actions.missionHost.onPathChosen}
      />
    </MissionPreludeRail>
  );
}
