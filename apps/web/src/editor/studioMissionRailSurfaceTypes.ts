import type { FirstHourCampaignState } from "../lib/firstHourCampaign";
import type { Mission, MissionCheck } from "../lib/missions";
import type { LocaleId } from "../lib/i18n";
import type { OnboardState } from "../lib/onboardingChecklist";
import type { MasteryState } from "../lib/mastery";
import type { OwnershipState } from "../lib/ownership";
import type { DemandProfile } from "../lib/demandDial";
import type { LivingDeviceSnapshot } from "../lib/livingDevice";
import type { ArchitecturePathId } from "../lib/campaignPaths";
import type { GlossaryTerm } from "./CurriculumContextPanels";
import type { MissionReadinessModel } from "./MissionReadinessCard";
import type { MissionHostActions } from "./workspace/missionHostActions";

export type LivingGuide = { goal: string; blurb: string; kind: string } | null;

export type StudioMissionRailSurfaceProps = Readonly<{
  locale: LocaleId;
  activeMission: Mission | null;
  foregroundLiving: boolean;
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
    playCampaign?: FirstHourCampaignState | null | undefined;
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
