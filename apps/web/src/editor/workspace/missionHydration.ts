import type { Mission, MissionProgress } from "../../lib/missions";
import type { ResearchProgress } from "../../lib/researchTree";
import type { UnlockProgress } from "../../lib/unlocks";
import { resolveWorkspaceLaunch, isFirstMachineCircuit } from "./workspaceLaunch";

type CampaignSnapshot = Readonly<{ completed?: readonly unknown[] }>;
type MissionCatalog = Readonly<{
  MISSIONS: readonly Mission[];
  missionById: (id: string | null | undefined) => Mission | undefined;
  missionBySeed: (seed: string | undefined) => Mission | undefined;
  saveMissionProgress: (progress: MissionProgress) => void;
}>;

export type MissionHydrationResult = Readonly<{
  loadedMission: Mission | null;
  seed: string | null;
  missionHint: string | null;
  completedIds: readonly string[];
}>;

export type MissionHydrationPorts = Readonly<{
  projectId: string;
  circuitId?: string;
  projectMetadata: Readonly<Record<string, string>>;
  sessionStorage?: Storage | undefined;
  loadProgress: () => MissionProgress;
  loadCampaign: () => CampaignSnapshot;
  saveProgress: (progress: MissionProgress) => void;
  patchSession: (patch: Record<string, unknown>) => void;
  research: () => ResearchProgress;
  setResearch: (progress: ResearchProgress) => void;
  syncResearch: (progress: ResearchProgress, completedIds: string[]) => ResearchProgress;
  unlocks: () => UnlockProgress;
  setUnlocks: (progress: UnlockProgress) => void;
  syncUnlocks: (progress: UnlockProgress, completedIds: string[]) => UnlockProgress;
  setCompleted: (ids: string[]) => void;
  bumpCampaign: () => void;
  setActiveMission: (mission: Mission | null) => void;
  setActiveMissionId: (id: string) => void;
  openMissionPanel: () => void;
  openArchitecturePanel?: () => void;
  syncMissionUi: (mission: Mission) => void;
  setStatus: (message: string) => void;
  statusText: (key: "blank" | "freePlay") => string;
  loadMissions: () => Promise<MissionCatalog>;
  isActive?: () => boolean;
}>;

function readSession(storage: Storage | undefined, key: string): string | null {
  try {
    return storage?.getItem(key) ?? null;
  } catch {
    return null;
  }
}

/** Restores the mission/campaign spine without owning Solid state or documents. */
export async function hydrateMissionWorkspace(
  ports: MissionHydrationPorts,
): Promise<MissionHydrationResult> {
  const isCurrent = () => ports.isActive?.() ?? true;
  const emptyResult = {
    loadedMission: null,
    seed: null,
    missionHint: null,
    completedIds: [],
  } as const;
  if (!isCurrent()) return emptyResult;
  const firstMachine = isFirstMachineCircuit(ports.projectMetadata, ports.circuitId);
  const seed = firstMachine
    ? null
    : readSession(ports.sessionStorage, `cs:seed:${ports.projectId}`);
  const missionHintFromSession = readSession(ports.sessionStorage, `cs:mission:${ports.projectId}`);
  if (
    !firstMachine &&
    readSession(ports.sessionStorage, `cs:openArch:${ports.projectId}`) === "1"
  ) {
    queueMicrotask(() => {
      if (isCurrent()) (ports.openArchitecturePanel ?? ports.openMissionPanel)();
    });
  }

  const progress = ports.loadProgress();
  const campaign = ports.loadCampaign();
  const completedIds = Array.from(
    new Set([
      ...(Array.isArray(progress.completed) ? progress.completed.map(String) : []),
      ...(Array.isArray(campaign.completed) ? campaign.completed.map(String) : []),
    ]),
  );
  ports.setCompleted(completedIds);
  ports.bumpCampaign();
  if (completedIds.length > progress.completed.length)
    ports.saveProgress({ ...progress, completed: completedIds });
  try {
    ports.patchSession({ completedIds: progress.completed ?? [] });
  } catch {
    /* session storage is optional */
  }
  try {
    ports.setResearch(ports.syncResearch(ports.research(), completedIds));
  } catch {
    /* optional progression */
  }
  try {
    ports.setUnlocks(ports.syncUnlocks(ports.unlocks(), completedIds));
  } catch {
    /* optional progression */
  }

  const catalog = await ports.loadMissions();
  if (!isCurrent()) return { loadedMission: null, seed, missionHint: null, completedIds };
  const launch = resolveWorkspaceLaunch({
    metadata: ports.projectMetadata,
    ...(ports.circuitId ? { circuitId: ports.circuitId } : {}),
    sessionFreePlay: readSession(ports.sessionStorage, `cs:freePlay:${ports.projectId}`) === "1",
    sessionMissionId: missionHintFromSession,
    sessionSeed: seed,
  });
  const missionHint = launch.missionId;
  const fromSeed = catalog.missionById(missionHint) ?? catalog.missionBySeed(seed || undefined);
  const loadedMission =
    fromSeed ??
    (launch.freePlay
      ? null
      : (catalog.missionById(progress.activeId) ?? catalog.MISSIONS[0] ?? null));

  if (launch.freePlay || launch.blank) {
    if (firstMachine)
      ports.patchSession({
        missionId: null,
        check: null,
        prediction: {},
        predictionLocked: true,
        blueprintMode: false,
        cmosForgeOpened: false,
      });
    ports.setActiveMission(null);
    ports.setStatus(ports.statusText(launch.blank ? "blank" : "freePlay"));
    try {
      ports.setActiveMissionId("");
    } catch {
      /* optional UI compatibility */
    }
  } else if (loadedMission) {
    ports.setActiveMission(loadedMission);
    ports.openMissionPanel();
    try {
      ports.syncMissionUi(loadedMission);
    } catch (error) {
      console.warn("syncMissionUi", error);
    }
    if (fromSeed) {
      try {
        catalog.saveMissionProgress({ completed: progress.completed ?? [], activeId: fromSeed.id });
        ports.sessionStorage?.removeItem(`cs:mission:${ports.projectId}`);
        ports.sessionStorage?.removeItem(`cs:seed:${ports.projectId}`);
      } catch {
        /* session storage is optional */
      }
    }
  }
  return { loadedMission, seed, missionHint, completedIds };
}
