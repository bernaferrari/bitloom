import {
  ARCHITECTURE_PATHS,
  chooseArchitecturePath,
  loadCampaign,
  type ArchitecturePathId,
  type PathDifficulty,
} from "../lib/campaignPaths";
import { pathCopy } from "../lib/pathCopy";
import { saveIsaFamily } from "../lib/isaLab";
import type { LocaleId } from "../lib/i18n";

export function pathPickerSupportTopic(): "pathChoice" {
  return "pathChoice";
}

export function pathOptionSelectedClass(selected: boolean): Record<string, boolean> {
  return {
    "border-primary/50 bg-primary/10": selected,
    "border-border/70 bg-background/40 hover:bg-muted/30": !selected,
  };
}

export function loadCampaignSafe(): ReturnType<typeof loadCampaign> | null {
  try {
    return loadCampaign();
  } catch {
    return null;
  }
}

export function initialPathId(campaign: { pathId?: string } | null): ArchitecturePathId {
  return (campaign?.pathId as ArchitecturePathId | undefined) || "riscv";
}

export function initialDifficulty(campaign: { difficulty?: string } | null): PathDifficulty {
  return (campaign?.difficulty as PathDifficulty | undefined) || "standard";
}

export function enterPathShortName(pathId: ArchitecturePathId, locale: LocaleId): string {
  const p = ARCHITECTURE_PATHS.find((x) => x.id === pathId);
  return pathCopy(pathId, locale, p ?? { title: "lab", blurb: "" }).short || p?.short || "lab";
}

export function commitArchitecturePath(
  pathId: ArchitecturePathId,
  difficulty: PathDifficulty,
): void {
  chooseArchitecturePath(pathId, difficulty);
  const path = ARCHITECTURE_PATHS.find((x) => x.id === pathId);
  if (path?.isaId) {
    try {
      saveIsaFamily(path.isaId);
    } catch {
      /* ignore */
    }
  }
}

export function pathTopicPreview<T>(topics: readonly T[], limit = 3): T[] {
  return topics.slice(0, limit);
}
