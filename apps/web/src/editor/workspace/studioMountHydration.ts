import type { Mission } from "../../lib/missions";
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
  listBlueprints: () => unknown;
  setBlueprints: (blueprints: unknown) => void;
}>;

export async function hydrateAndRestoreStudio(p: StudioMountHydrationPorts): Promise<{
  loaded: boolean;
  mission: MissionHydrationResult;
}> {
  const loaded = await hydrateStudioDocument(p.document);
  const mission = await hydrateMissionWorkspace(p.mission);
  try {
    p.setBlueprints(p.listBlueprints());
  } catch {
    /* */
  }
  restoreStudioWorkspace({
    ...p.restore,
    loaded,
    mission: { loadedMission: mission.loadedMission, seed: mission.seed },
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
