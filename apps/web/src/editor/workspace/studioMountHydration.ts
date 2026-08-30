import type { Mission } from "../../lib/missions";
import type { Blueprint } from "../../lib/blueprints";
import { hydrateStudioDocument, type StudioHydrationPorts } from "./studioHydration";
import {
  hydrateMissionWorkspace,
  type MissionHydrationPorts,
  type MissionHydrationResult,
} from "./missionHydration";
import {
  restoreStudioWorkspace,
  type StudioWorkspaceHydrationPorts,
} from "./studioWorkspaceHydration";

export type StudioMountHydrationPorts = Readonly<{
  document: StudioHydrationPorts;
  mission: MissionHydrationPorts;
  restore: Omit<StudioWorkspaceHydrationPorts, "loaded" | "mission">;
  listBlueprints: () => Blueprint[];
  setBlueprints: (blueprints: Blueprint[]) => void;
  isActive?: () => boolean;
}>;

export async function hydrateAndRestoreStudio(p: StudioMountHydrationPorts): Promise<{
  loaded: boolean;
  mission: MissionHydrationResult;
}> {
  const isCurrent = () => p.isActive?.() ?? true;
  const loaded = await hydrateStudioDocument({ ...p.document, isActive: isCurrent });
  if (!isCurrent())
    return {
      loaded,
      mission: { loadedMission: null, seed: null, missionHint: null, completedIds: [] },
    };
  const mission = await hydrateMissionWorkspace({ ...p.mission, isActive: isCurrent });
  if (!isCurrent()) return { loaded, mission };
  try {
    p.setBlueprints(p.listBlueprints());
  } catch {
    /* */
  }
  restoreStudioWorkspace({
    ...p.restore,
    loaded,
    mission: { loadedMission: mission.loadedMission, seed: mission.seed },
    isActive: isCurrent,
  });
  return { loaded, mission };
}

export function blankOrFreePlayStatus(key: string, blank: string, freePlay: string): string {
  return key === "blank" ? blank : freePlay;
}

export function resolveMissionSeed(
  mission: Pick<Mission, "id" | "seed">,
  seedForId: (id: string, seed: string | undefined) => string | undefined,
): string | undefined {
  return seedForId(mission.id, mission.seed) || mission.seed || undefined;
}
