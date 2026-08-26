import { labCoachDockAllowed } from "../lib/labCoachPolicy";
import {
  sequentialCoach,
  wallBudgetMeter,
  type FoundryFloorState,
  type SeqCoach,
  type WallBudgetMeter,
} from "../lib/foundryFloor";
import { localizeWallMeter } from "../lib/wallMeterCopy";
import type { LocaleId } from "../lib/i18n";

export type FoundryHudProgress = { completed?: readonly string[] } | null | undefined;
export type FoundryHudDifficulty = "gentle" | "standard" | "hardline" | null | undefined;
export type FoundryHudCost = {
  gates: number;
  modules: number;
  delay?: number | undefined;
  area?: number | undefined;
};

/** App chrome: completed mission count from injected progress. */
export function completedCountChromeFrom(progress: FoundryHudProgress): number {
  return progress?.completed?.length ?? 0;
}

/** App chrome: whether the lab coach dock may open. */
export function labDockOpenChromeFrom(
  missionId: string | null | undefined,
  completedCount: number,
  difficulty?: FoundryHudDifficulty,
): boolean {
  return labCoachDockAllowed(missionId, completedCount, difficulty);
}

/** Sequential coach snapshot; null when the mission is not sequential. */
export function seqCoachSnapFrom(
  missionId: string | null | undefined,
  components: readonly { typeId: unknown }[],
): SeqCoach | null {
  try {
    return sequentialCoach(
      missionId,
      components.map((c) => ({ typeId: String(c.typeId) })),
    );
  } catch {
    return null;
  }
}

/** Localized wall budget meter; null when there is no mission. */
export function wallMeterFrom(
  missionId: string | null | undefined,
  cost: FoundryHudCost,
  floor: FoundryFloorState,
  locale: LocaleId = "en",
): WallBudgetMeter | null {
  if (!missionId) return null;
  try {
    const raw = wallBudgetMeter(
      missionId,
      {
        gates: cost.gates,
        modules: cost.modules,
        ...(cost.delay !== undefined ? { delay: cost.delay } : {}),
        ...(cost.area !== undefined ? { area: cost.area } : {}),
      },
      floor,
    );
    return raw ? localizeWallMeter(raw, locale) : null;
  } catch {
    return null;
  }
}
