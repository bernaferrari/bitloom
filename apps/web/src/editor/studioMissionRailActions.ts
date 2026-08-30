import { uiText as t, type LocaleId } from "../lib/i18n";
import {
  ARCHITECTURE_PATHS,
  PATH_DIFFICULTIES,
  chooseArchitecturePath,
  loadCampaign,
  type ArchitecturePathId,
  type PathDifficulty,
} from "../lib/campaignPaths";
import { currentStage } from "../lib/curriculumStages";
import { capsuleTitle } from "../lib/curriculumStages";
import { difficultyCopy, pathCopy } from "../lib/pathCopy";
import type { StudioMissionRailSurfaceProps } from "./studioMissionRailSurfaceTypes";

export function nextPathDifficulty(current: string | undefined): PathDifficulty {
  const order = ["gentle", "standard", "hardline"] as const;
  const index = order.indexOf(current as (typeof order)[number]);
  return order[(index + 1) % order.length] ?? "standard";
}

export function cyclePathDifficultyStatus(locale: LocaleId, next: PathDifficulty): string {
  const found = PATH_DIFFICULTIES.find((entry) => entry.id === next) ?? { title: next, blurb: "" };
  return t("status.difficultyNow", locale).replace(
    "{diff}",
    difficultyCopy(next, locale, { title: found.title, blurb: found.blurb }).title,
  );
}

export function applyRailPathChoice(
  pathId: ArchitecturePathId,
  input: Readonly<{
    locale: LocaleId;
    projectId: string;
    completedMissions: readonly string[];
    openMission: (id: string) => void;
    setLabHint: (hint: { stageId: string; stepId: string }) => void;
    setStatus: (status: string) => void;
    bumpCampaign: () => void;
    grantPathWalker: () => void;
    bumpCheck: () => void;
    openMissionRail: () => void;
  }>,
): void {
  input.bumpCampaign();
  input.grantPathWalker();
  applyArchitecturePathChoice(pathId, input);
  input.bumpCheck();
  input.openMissionRail();
}

export function cycleCampaignDifficulty(input: {
  locale: LocaleId;
  loadDifficulty: () => string | undefined;
  setDifficulty: (next: PathDifficulty) => void;
  bumpEpoch: () => void;
  setStatus: (status: string) => void;
  syncPrediction: () => void;
}): void {
  const next = nextPathDifficulty(input.loadDifficulty());
  input.setDifficulty(next);
  input.bumpEpoch();
  input.setStatus(cyclePathDifficultyStatus(input.locale, next));
  input.syncPrediction();
}

export function applyArchitecturePathChoice(
  pathId: ArchitecturePathId,
  input: Readonly<{
    locale: LocaleId;
    projectId: string;
    completedMissions: readonly string[];
    openMission: (id: string) => void;
    setLabHint: (hint: { stageId: string; stepId: string }) => void;
    setStatus: (status: string) => void;
  }>,
): void {
  chooseArchitecturePath(pathId, "standard");
  try {
    const campaign = loadCampaign();
    const stage = currentStage(campaign.completed || input.completedMissions);
    const first = stage?.labPath?.[0] ?? "sf.alu-or";
    if (pathId !== "logic_only" && stage) {
      sessionStorage.setItem(
        `cs:labHint:${input.projectId}`,
        JSON.stringify({ stageId: stage.id, stepId: first, at: Date.now() }),
      );
      input.setLabHint({ stageId: stage.id, stepId: first });
    }
    input.openMission(String(first));
    const path = ARCHITECTURE_PATHS.find((entry) => entry.id === pathId);
    input.setStatus(
      pathId === "logic_only"
        ? t("status.pathLogicCraft", input.locale)
        : t("status.pathLab", input.locale)
            .replace("{path}", path ? pathCopy(path.id, input.locale, path).title : pathId)
            .replace("{n}", String(stage?.index ?? 1))
            .replace("{lab}", capsuleTitle(first, input.locale)),
    );
  } catch {
    input.setStatus(t("status.pathChosen", input.locale));
  }
}

export type MissionRailActionPorts = Readonly<{
  locale: LocaleId;
  runSim: () => void;
  easeDemand: () => void;
  raiseDemand: () => void;
  openSupport: StudioMissionRailSurfaceProps["actions"]["onOpenSupport"];
  openMission: (id: string) => void;
  firstBasicsId: string;
  openElective: () => void;
  openArchitecture: () => void;
  openResearch: () => void;
  setTourStep: (step: number) => void;
  persistTourStep: (step: number) => void;
  dismissOnboard: () => void;
  setRailChromeMode: StudioMissionRailSurfaceProps["actions"]["onRailModeChange"];
  setSettingsSupportOpen: (open: boolean) => void;
  setSettingsOpen: (open: boolean) => void;
  setStatus: (status: string) => void;
  onRelatedLocked: (reason: string) => void;
  cycleDifficulty: () => void;
  takeExam: () => void;
  choosePath: StudioMissionRailSurfaceProps["actions"]["onChoosePath"];
  toggleGlossaryTerm: StudioMissionRailSurfaceProps["actions"]["onToggleGlossaryTerm"];
  setPredictionDraft: StudioMissionRailSurfaceProps["actions"]["onPredictionChange"];
  missionHost: StudioMissionRailSurfaceProps["actions"]["missionHost"];
}>;

export function studioMissionGlossary(
  mission: { id: string; desire?: string; hint?: string } | null,
  terms: readonly unknown[],
  focused: unknown,
): StudioMissionRailSurfaceProps["glossary"] {
  return {
    terms: mission ? (terms as StudioMissionRailSurfaceProps["glossary"]["terms"]) : [],
    focused: focused as StudioMissionRailSurfaceProps["glossary"]["focused"],
  };
}

export function createMissionRailActions(
  p: MissionRailActionPorts,
): StudioMissionRailSurfaceProps["actions"] {
  return {
    onRunSimulation: p.runSim,
    onEaseDemand: p.easeDemand,
    onRaiseDemand: p.raiseDemand,
    onOpenSupport: p.openSupport,
    onStartFirstLight: () => p.openMission("sf.blink"),
    onContinueBasics: () => p.openMission(p.firstBasicsId),
    onOpenElective: p.openElective,
    onOpenArchitecture: p.openArchitecture,
    onOpenResearch: p.openResearch,
    onReplayFirstLight: () => p.openMission("sf.blink"),
    onTourStepChange: (step) => {
      p.setTourStep(step);
      p.persistTourStep(step);
    },
    onDismissOnboarding: p.dismissOnboard,
    onRailModeChange: p.setRailChromeMode,
    onSettingsSupportOpenChange: p.setSettingsSupportOpen,
    onSettingsOpenChange: p.setSettingsOpen,
    onStatusChange: p.setStatus,
    onOpenMission: (missionId) => p.openMission(missionId),
    onOpenRelated: (missionId) => p.openMission(missionId),
    onRelatedLocked: p.onRelatedLocked,
    onCycleDifficulty: p.cycleDifficulty,
    onTakeExam: p.takeExam,
    onChoosePath: p.choosePath,
    onToggleGlossaryTerm: p.toggleGlossaryTerm,
    onPredictionChange: p.setPredictionDraft,
    missionHost: p.missionHost,
  };
}
