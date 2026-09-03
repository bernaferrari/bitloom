import { uiText as t, type LocaleId } from "../lib/i18n";
import { coachToastCopy } from "../lib/coachToastCopy";
import type { Mission } from "../lib/missions";
import { buildMissionOpenPolicy } from "./features/missionOpenPolicy";
import { missionOpenPresentation } from "./features/missionOpenPresentation";
import { coachScrollSelector } from "./features/coachScrollSelectors";

export type StudioOpenMissionPorts = Readonly<{
  locale: LocaleId;
  projectId: string;
  missions: readonly Mission[];
  completedMissions: () => readonly string[];
  currentStage: (
    completed: readonly string[],
  ) => { id: string; labPath?: readonly string[] } | undefined;
  campaignForUnlocks: () => { completed: readonly string[]; certificationComplete?: boolean };
  unlockedCapsuleIds: (campaign: {
    completed: readonly string[];
    certificationComplete?: boolean;
  }) => Set<string>;
  capsuleLockedReason: (
    id: string,
    completed: readonly string[],
    certComplete: boolean,
    locale: LocaleId,
  ) => string | null;
  persistLabHint: (hint: { stageId: string; stepId: string }) => void;
  setLabHint: (hint: { stageId: string; stepId: string }) => void;
  setStatus: (status: string) => void;
  openMissionRail: () => void;
  clearFreePlay: () => void;
  persistWorkspaceMode: (mode: "mission", id: string) => void;
  setActiveMission: (mission: Mission) => void;
  setBlueprintMode: (enabled: boolean) => void;
  clearLivingSeed: () => void;
  syncMissionUi: (mission: Mission) => void;
  seedForMissionId: (id: string, seed: string | undefined) => string | undefined;
  seedMissionBoard: (mission: Mission, opts: { force: boolean }) => void;
  setMissionCheck: (check: null) => void;
  missionCopyTitle: (mission: Mission) => string;
  setEdgeWave: (wave: []) => void;
  simRunning: () => boolean;
  setSimRunning: (running: boolean) => void;
  requirePrediction: () => boolean;
  focusPresentation: (selector: string, focus: boolean) => void;
  focusPrediction: () => void;
  bumpCheck: () => void;
  queueMicrotask: (task: () => void) => void;
}>;

export function unknownMissionStatus(locale: LocaleId, id: string): string {
  return t("status.unknownMission", locale).replace("{id}", id);
}

export function shouldForceMissionSeed(
  mission: Mission,
  resolvedSeed: string | undefined,
  forceSeed: boolean | undefined,
): boolean {
  return (
    !!(resolvedSeed || mission.seed) &&
    mission.scaffold !== "blueprint" &&
    mission.kind !== "static_cert" &&
    forceSeed !== false
  );
}

export function openStudioMission(
  id: string,
  opts: { forceSeed?: boolean; bypassUnlock?: boolean } | undefined,
  p: StudioOpenMissionPorts,
): boolean {
  const mission = p.missions.find((entry) => entry.id === id);
  if (!mission) {
    p.setStatus(unknownMissionStatus(p.locale, id));
    return false;
  }
  try {
    const stage = p.currentStage(p.completedMissions());
    if (stage?.labPath?.includes(id)) {
      const hint = { stageId: stage.id, stepId: id };
      p.setLabHint(hint);
      p.persistLabHint(hint);
    }
  } catch {
    /* ignore */
  }
  const campaign = p.campaignForUnlocks();
  const unlocked = p.unlockedCapsuleIds(campaign);
  if (!opts?.bypassUnlock && !unlocked.has(id) && !p.completedMissions().includes(id)) {
    p.setStatus(
      p.capsuleLockedReason(id, campaign.completed, !!campaign.certificationComplete, p.locale) ||
        coachToastCopy("Locked by curriculum stage", p.locale),
    );
    p.openMissionRail();
    return false;
  }
  try {
    p.clearFreePlay();
  } catch {
    /* private */
  }
  p.persistWorkspaceMode("mission", mission.id);
  p.setActiveMission(mission);
  const policy = buildMissionOpenPolicy(mission);
  p.setBlueprintMode(policy.isBlueprint);
  if (policy.isBlueprint) p.clearLivingSeed();
  p.syncMissionUi(mission);
  const forceSeed =
    !!(p.seedForMissionId(mission.id, mission.seed) || mission.seed) &&
    mission.scaffold !== "blueprint" &&
    mission.kind !== "static_cert" &&
    opts?.forceSeed !== false;
  if (forceSeed) p.queueMicrotask(() => p.seedMissionBoard(mission, { force: true }));
  p.setMissionCheck(null);
  p.openMissionRail();
  const title = p.missionCopyTitle(mission);
  if (policy.sequential) {
    p.setEdgeWave([]);
    if (!p.simRunning()) p.setSimRunning(true);
  }
  const presentation = missionOpenPresentation(
    policy,
    title,
    p.locale,
    (tab) => t(`coach.tab.${tab}` as never, p.locale),
    coachScrollSelector,
  );
  p.setStatus(presentation.status);
  p.openMissionRail();
  if (presentation.focus) {
    const focus = presentation.focus;
    p.queueMicrotask(() => p.focusPresentation(focus.selector, focus.focus));
  } else if (p.requirePrediction()) {
    p.queueMicrotask(p.focusPrediction);
  }
  p.bumpCheck();
  return true;
}
