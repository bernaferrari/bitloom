import { uiText as t, type LocaleId } from "../lib/i18n";
import {
  MISSIONS,
  loadMissionProgress,
  saveMissionProgress,
  type Mission,
  type MissionCheck,
} from "../lib/missions";
import {
  capsuleLockedReason,
  capsuleTitle,
  currentStage,
  type CurriculumStage,
} from "../lib/curriculumStages";
import { markCertFinishedForDelay } from "../lib/delayedRetrieval";
import { markOnboardStep, type OnboardState } from "../lib/onboardingChecklist";
import { loadCampaign, unlockedCapsuleIds, type CampaignProgress } from "../lib/campaignPaths";
import { missionTrackOf } from "../lib/missionTrack";
import { missionCopy } from "../lib/missionCopy";
import { patchSession } from "../lib/studioSession";
import { resetPredGate, setActiveMissionId, setMissionCheckGate } from "../lib/predGate";
import { seedForMissionId } from "../lib/missionSeed";
import { raiseDemand, type DemandLevel } from "../lib/demandDial";
import { persistStudioLabHint } from "./studioCompleteMission";
import { resetStarterSeedGuard } from "./starterSeedRuntime";
import { openStudioMission } from "./studioOpenMission";
import { goStudioNextMission } from "./studioGoNextMission";
import {
  isBlueprintDeskMission,
  missionUiSessionPatch,
  missionWantsTimedPath,
  shouldOpenArchLab,
  shouldResetCmosOnOpen,
} from "./studioMissionUi";
import {
  applyFocusCmosForge,
  applyFocusPredictCoach,
  applyRestoreActiveMissionSeed,
  applySeedMissionBoard,
  type StudioSeedBoardPart,
} from "./studioSeedRestore";
import { applyResetAllProgress } from "./studioHostLeftovers";
import { clearStudioProgressKeys } from "./studioDocumentDatasets";
import { shouldNudgeDemandAfterClear } from "./studioWindowKeys";
import type { Logic } from "@signal-foundry/simulator-js";
import type { DesignRailTab } from "./designRailModel";
import type { EdgeWaveSample } from "../lib/foundryFloor";
import { type AchievementId, type AchievementState } from "../lib/achievements";

/** Clear-circuit batch command shape consumed by seed/clear flows. */
export type MissionClearCommand = Parameters<
  Parameters<typeof applySeedMissionBoard>[0]["dispatchClear"]
>[0];

export type StudioMissionUiPorts = Readonly<{
  locale: () => LocaleId;
  requiresPrediction: () => boolean;
  setActiveMissionId: (id: string) => void;
  timedSim: () => boolean;
  setTimedSim: (on: boolean) => void;
  setImplLevel: (level: "gate" | "cmos") => void;
  setBlueprintMode: (on: boolean) => void;
  setSimValues: (values: Record<string, Logic>) => void;
  setBossPhase: (phase: "living" | "static") => void;
  setPredictionLocked: (locked: boolean) => void;
  setMissionCheckGate: (check: MissionCheck | null) => void;
  seedMissionBoard: (mission: Mission, opts?: { force?: boolean }) => void;
  setInspectorTab: (tab: DesignRailTab) => void;
  setRightPanelOpen: (open: boolean) => void;
  setStatus: (message: string) => void;
}>;

export interface StudioMissionUiActions {
  syncMissionUi(m: Mission | null): void;
  enterBossStaticFinale(): void;
}

/** Mission-open UI sync + static finale entry. Instantiated before the session bag. */
export function createStudioMissionUiActions(p: StudioMissionUiPorts): StudioMissionUiActions {
  function syncMissionUi(m: Mission | null) {
    if (!m) return;
    resetPredGate(p.requiresPrediction());
    try {
      p.setPredictionLocked(!p.requiresPrediction() ? true : false);
    } catch {
      /* optional signal */
    }
    p.setActiveMissionId(m.id);
    // MIT timing spine: gate delay path on for setup/hold/edge labs (stranger-discoverable).
    if (missionWantsTimedPath(m.id) && !p.timedSim()) {
      p.setTimedSim(true);
      p.setStatus(t("status.timedPathOn", p.locale()));
    }
    patchSession(missionUiSessionPatch(m.id, p.requiresPrediction(), m.scaffold, m.kind));
    if (shouldResetCmosOnOpen(m.id)) {
      try {
        delete document.documentElement.dataset.cmosOpen;
      } catch {
        /* */
      }
      p.setImplLevel("gate");
    }
    p.setMissionCheckGate(null);
    const track = missionTrackOf(m);
    p.setBlueprintMode(
      isBlueprintDeskMission({
        scaffold: m.scaffold,
        kind: m.kind,
        ...(track ? { track } : {}),
      }),
    );
    if (m.scaffold === "blueprint") p.setSimValues({});
    if (m.id === "sf.gate1-boss") p.setBossPhase("living");
    queueMicrotask(() => p.seedMissionBoard(m));
    if (shouldOpenArchLab(m.id)) {
      queueMicrotask(() => {
        p.setInspectorTab("arch");
        p.setRightPanelOpen(true);
        p.setStatus(t("status.coreLabHint", p.locale()));
      });
    }
  }

  function enterBossStaticFinale() {
    p.setBossPhase("static");
    p.setBlueprintMode(true);
    p.setSimValues({});
    p.setStatus(t("status.gate1BossStatic", p.locale()));
    p.setInspectorTab("mission");
  }

  return { syncMissionUi, enterBossStaticFinale };
}

/** Unlock bookkeeping shared by the open/advance flow. */
export interface StudioUnlockHelpers {
  stageFromCompleted(
    completed: readonly string[],
  ): { id: string; labPath?: readonly string[] } | undefined;
  unlockedFromCampaign(campaign: {
    completed: readonly string[];
    certificationComplete?: boolean;
  }): Set<string>;
  lockedReason(
    id: string,
    completed: readonly string[],
    certComplete: boolean,
    locale: LocaleId,
  ): string | null;
  blueprintDeskOf(mission: { scaffold?: string; kind?: string; id?: string }): boolean;
}

export type StudioMissionFlowPorts = Readonly<{
  locale: () => LocaleId;
  projectId: string;
  missions: readonly Mission[];
  activeMission: () => Mission | null;
  completedMissions: () => string[];
  campaignForUnlocks: () => CampaignProgress;
  clearAdvanceApi: { open?: (id: string, opts?: { forceSeed?: boolean }) => void };
  binding: () => unknown;
  canMutate: () => boolean;
  listBindingComponents: () => readonly StudioSeedBoardPart[];
  listBindingWires: () => readonly StudioSeedBoardPart[];
  listBindingJunctions: () => readonly StudioSeedBoardPart[];
  dispatchClear: (command: MissionClearCommand) => void;
  clearBoard: () => void;
  refresh: () => void;
  applyStarterSeed: (seed: string) => void;
  syncMissionUi: (m: Mission | null) => void;
  persistWorkspaceMode: (mode: "freeplay" | "mission", missionId?: string) => void;
  setActiveMission: (mission: Mission | null) => void;
  setBlueprintMode: (on: boolean) => void;
  setSimValuesEmpty: () => void;
  setLabHint: (hint: { stageId: string; stepId: string }) => void;
  setMissionCheck: (check: MissionCheck | null) => void;
  setMissionOpen: (open: boolean) => void;
  setSelectedIds: (ids: string[]) => void;
  setSelectedWireIds: (ids: string[]) => void;
  setInspectorTab: (tab: string) => void;
  setRightPanelOpen: (open: boolean) => void;
  setTool: (tool: string) => void;
  setEdgeWave: (wave: EdgeWaveSample[]) => void;
  simRunning: () => boolean;
  setSimRunning: (on: boolean) => void;
  requirePrediction: () => boolean;
  stayOnClear: () => boolean;
  setOnboard: (next: OnboardState) => void;
  setCompletedMissions: (ids: string[]) => void;
  setAchievements: (state: AchievementState) => void;
  bumpCheck: () => void;
  setStatus: (message: string) => void;
}>;

export interface StudioMissionFlowActions extends StudioUnlockHelpers {
  seedMissionBoard(m: Mission, opts?: { force?: boolean }): void;
  restoreActiveMissionSeed(): boolean;
  focusCmosForge(): void;
  focusPredictCoach(): void;
  resetAllProgress(): void;
  openMissionById(
    id: string,
    opts?: { forceSeed?: boolean; bypassUnlock?: boolean },
  ): boolean;
  goNextMission(): void;
}

/**
 * Mission open/advance/seed flow. Instantiated at the former openMissionById site;
 * the first `openMissionById` call re-arms `clearAdvanceApi.open` exactly as before.
 */
export function createStudioMissionFlowActions(
  p: StudioMissionFlowPorts,
): StudioMissionFlowActions {
  function stageFromCompleted(completed: readonly string[]) {
    const stage = currentStage([...completed]);
    return stage
      ? { id: stage.id, ...(stage.labPath ? { labPath: stage.labPath } : {}) }
      : undefined;
  }
  function unlockedFromCampaign(campaign: {
    completed: readonly string[];
    certificationComplete?: boolean;
  }) {
    return unlockedCapsuleIds({
      ...p.campaignForUnlocks(),
      completed: [...campaign.completed],
      ...(campaign.certificationComplete !== undefined
        ? { certificationComplete: campaign.certificationComplete }
        : {}),
    });
  }
  function lockedReason(
    id: string,
    completed: readonly string[],
    certComplete: boolean,
    locale: LocaleId,
  ) {
    return capsuleLockedReason(id, [...completed], certComplete, locale);
  }
  function blueprintDeskOf(mission: { scaffold?: string; kind?: string; id?: string }) {
    const track = missionTrackOf(mission);
    return isBlueprintDeskMission({
      scaffold: mission.scaffold,
      kind: mission.kind,
      ...(track ? { track } : {}),
    });
  }

  const seedMissionBoard = (m: Mission, opts?: { force?: boolean }) =>
    applySeedMissionBoard({
      binding: p.binding(),
      canMutate: p.canMutate(),
      mission: m,
      ...(opts?.force !== undefined ? { force: opts.force } : {}),
      listComponents: p.listBindingComponents,
      listWires: p.listBindingWires,
      listJunctions: p.listBindingJunctions,
      dispatchClear: p.dispatchClear,
      resetStarterSeedGuard,
      applyStarterSeed: p.applyStarterSeed,
    });
  const restoreActiveMissionSeed = () =>
    applyRestoreActiveMissionSeed({
      mission: p.activeMission(),
      openMissionById,
      seedMissionBoard,
      setStatus: p.setStatus,
      locale: p.locale(),
    });
  const focusCmosForge = () =>
    applyFocusCmosForge({
      binding: p.binding(),
      components: p.listBindingComponents() as readonly { id: unknown; typeId: string }[],
      setSelectedIds: p.setSelectedIds,
      setSelectedWireIds: p.setSelectedWireIds,
      setInspectorTab: p.setInspectorTab,
      setRightPanelOpen: p.setRightPanelOpen,
      setTool: p.setTool,
      setStatus: p.setStatus,
      locale: p.locale(),
    });
  const focusPredictCoach = () =>
    applyFocusPredictCoach({
      setInspectorTab: p.setInspectorTab,
      setRightPanelOpen: p.setRightPanelOpen,
      setStatus: p.setStatus,
      locale: p.locale(),
    });

  const resetAllProgress = () =>
    applyResetAllProgress({
      locale: p.locale(),
      confirm: () =>
        typeof window === "undefined" || window.confirm(t("confirm.resetProgressApp", p.locale())),
      clearKeys: () => clearStudioProgressKeys(localStorage),
      clearCompleted: () => p.setCompletedMissions([]),
      clearAchievements: () => p.setAchievements({ unlocked: [] as AchievementId[], at: {} }),
      openFirst: () => openMissionById(MISSIONS[0]?.id || "sf.blink", { forceSeed: true }),
      fallbackFirst: () => {
        p.setActiveMission(MISSIONS[0]!);
        p.syncMissionUi(MISSIONS[0]!);
      },
      setStatus: p.setStatus,
      bumpCheck: p.bumpCheck,
    });

  function openMissionById(
    id: string,
    opts?: { forceSeed?: boolean; bypassUnlock?: boolean },
  ) {
    p.clearAdvanceApi.open = openMissionById;
    return openStudioMission(id, opts, {
      locale: p.locale(),
      projectId: p.projectId,
      missions: [...p.missions],
      completedMissions: p.completedMissions,
      currentStage: stageFromCompleted,
      campaignForUnlocks: p.campaignForUnlocks,
      unlockedCapsuleIds: unlockedFromCampaign,
      capsuleLockedReason: lockedReason,
      persistLabHint: (hint) => persistStudioLabHint(sessionStorage, p.projectId, hint),
      setLabHint: p.setLabHint,
      setStatus: p.setStatus,
      openMissionRail: () => {
        p.setInspectorTab("mission");
        p.setRightPanelOpen(true);
      },
      clearFreePlay: () => {
        sessionStorage.removeItem(`cs:freePlay:${p.projectId}`);
      },
      persistWorkspaceMode: p.persistWorkspaceMode,
      setActiveMission: p.setActiveMission,
      setBlueprintMode: p.setBlueprintMode,
      clearLivingSeed: () => {
        p.setSimValuesEmpty();
        // Calm board: remove prior living seed so Blueprint desk is the focus
        if (p.binding() && p.canMutate() && p.listBindingComponents().length > 0) {
          p.clearBoard();
          p.refresh();
        }
      },
      syncMissionUi: p.syncMissionUi,
      seedForMissionId,
      seedMissionBoard,
      setMissionCheck: p.setMissionCheck,
      missionCopyTitle: (mission) =>
        missionCopy(mission.id, p.locale(), mission).title || mission.title,
      setEdgeWave: p.setEdgeWave,
      simRunning: p.simRunning,
      setSimRunning: p.setSimRunning,
      requirePrediction: p.requirePrediction,
      focusPresentation: (selector, focus) => {
        const el = document.querySelector<HTMLElement>(selector);
        if (focus) el?.focus?.();
        el?.scrollIntoView({ block: "nearest" });
      },
      focusPrediction: () => {
        document
          .querySelector<HTMLElement>("[data-pred-coach]")
          ?.scrollIntoView({ block: "nearest" });
      },
      bumpCheck: p.bumpCheck,
      queueMicrotask: queueMicrotask.bind(globalThis),
    });
  }

  function goNextMission() {
    goStudioNextMission({
      locale: p.locale(),
      current: p.activeMission(),
      markNextOnboard: () => p.setOnboard(markOnboardStep("next_mission")),
      campaign: p.campaignForUnlocks,
      unlockedIds: unlockedFromCampaign,
      catalog: [...p.missions],
      capsuleLockedReason: lockedReason,
      setStatus: p.setStatus,
      openMissionRail: () => {
        p.setInspectorTab("mission");
        p.setRightPanelOpen(true);
      },
      markCertFinished: markCertFinishedForDelay,
      bumpCheck: p.bumpCheck,
      stayOnClear: p.stayOnClear,
      persistWorkspaceMode: p.persistWorkspaceMode,
      setActiveMission: p.setActiveMission,
      resetPredGate,
      setActiveMissionId: (id) => setActiveMissionId(id),
      patchSession,
      setMissionCheckGate,
      setBlueprintMode: p.setBlueprintMode,
      isBlueprintDesk: blueprintDeskOf,
      setMissionCheck: p.setMissionCheck,
      setMissionOpen: p.setMissionOpen,
      clearSelection: () => p.setSelectedIds([]),
      persistActiveId: (id) => {
        const prog = loadMissionProgress();
        prog.activeId = id;
        saveMissionProgress(prog);
      },
      missionTitle: (mission) =>
        missionCopy(mission.id, p.locale(), mission).title ||
        capsuleTitle(mission.id, p.locale()) ||
        mission.title,
      openMissionById,
    });
  }

  return {
    stageFromCompleted,
    unlockedFromCampaign,
    lockedReason,
    blueprintDeskOf,
    seedMissionBoard,
    restoreActiveMissionSeed,
    focusCmosForge,
    focusPredictCoach,
    resetAllProgress,
    openMissionById,
    goNextMission,
  };
}

export type StudioDemandNudgePorts = Readonly<{
  locale: () => LocaleId;
  demandNudgeSeen: () => boolean;
  demandLevel: () => DemandLevel;
  setDemandNudgeSeen: (seen: boolean) => void;
  setDemandLevel: (level: DemandLevel) => void;
  setNextUnlockToast: (toast: string | null) => void;
}>;

export interface DemandNudgeAction {
  maybeNudgeDemandAfterClear(): void;
}

/** Post-clear demand dial nudge. */
export function createDemandNudgeAction(p: StudioDemandNudgePorts): DemandNudgeAction {
  function maybeNudgeDemandAfterClear() {
    try {
      if (!shouldNudgeDemandAfterClear(p.demandNudgeSeen(), p.demandLevel())) return;
      p.setDemandNudgeSeen(true);
      // Soft raise one step so Living Device shows new empty sockets — invitation, not a timer.
      const next = raiseDemand(p.demandLevel());
      p.setDemandLevel(next.level as DemandLevel);
      p.setNextUnlockToast(
        `${t("living.clearDemandNudgeGoal", p.locale())} · ${t("living.clearDemandNudgeBlurb", p.locale())}`,
      );
      window.setTimeout(() => p.setNextUnlockToast(null), 5200);
    } catch {
      /* optional */
    }
  }
  return { maybeNudgeDemandAfterClear };
}
