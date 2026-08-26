import { loadMissionProgress } from "../lib/missions";
import {
  loadCampaign,
  certificationComplete,
  type CampaignProgress,
} from "../lib/campaignPaths";

export type StudioCampaignPorts = Readonly<{
  completedMissions: () => readonly string[];
}>;

export interface StudioCampaignHelpers {
  mergedCompletedIds(extra?: string[]): string[];
  campaignForUnlocks(extra?: string[]): CampaignProgress;
}

/** Mission ∪ campaign clears — lock/unlock must not disagree with either store. */
function mergedCompletedIds(p: StudioCampaignPorts, extra: string[] = []): string[] {
  try {
    const prog = loadMissionProgress();
    const camp = loadCampaign();
    return Array.from(
      new Set([
        ...(Array.isArray(prog.completed) ? prog.completed.map(String) : []),
        ...(Array.isArray(camp.completed) ? camp.completed.map(String) : []),
        ...p.completedMissions().map(String),
        ...extra.map(String),
      ]),
    );
  } catch {
    return Array.from(new Set([...p.completedMissions().map(String), ...extra.map(String)]));
  }
}

export function createStudioCampaignHelpers(p: StudioCampaignPorts): StudioCampaignHelpers {
  function campaignForUnlocks(extra: string[] = []): CampaignProgress {
    const camp = loadCampaign();
    const merged = mergedCompletedIds(p, extra);
    const cert = camp.certificationComplete || certificationComplete(merged);
    return { ...camp, completed: merged, certificationComplete: cert };
  }
  return {
    mergedCompletedIds: (extra: string[] = []) => mergedCompletedIds(p, extra),
    campaignForUnlocks,
  };
}
