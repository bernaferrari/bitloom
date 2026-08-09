
import {
  certificationComplete,
  nextCertificationId,
  type CampaignProgress,
} from "./campaignPaths";
import {
  highestClearedStageIndex,
  nextLabPathStep,
  teachingSpineComplete,
} from "./curriculumStages";
import { nextDistinctLab } from "./distinctLabs";

/** Pure next-mission picker after a clear — keeps Gate-1 spine strict. */
export function nextMissionAfterClear(opts: {
  completed: string[];
  currentId: string;
  unlockedIds: Set<string>;
  catalogIds: string[];
  /** When cert is done, lab auto-next waits until the learner picks a path. */
  pathId?: string | null | undefined;
}): string | undefined {
  const completed = new Set(opts.completed);
  const list = [...completed];
  // During Gate-1: never skip the certification spine for a random catalog unlock
  if (!certificationComplete(list)) {
    return nextCertificationId(list);
  }
  // Certification just finished — path toast owns the center (no Stage-1 jump)
  if (!opts.pathId) {
    return undefined;
  }
  const lab = nextLabPathStep(list, opts.currentId);
  if (lab && opts.unlockedIds.has(lab) && !completed.has(lab)) return lab;
  // Full teaching spine cleared — prefer distinct mastery track, then free build
  if (teachingSpineComplete(list) || highestClearedStageIndex(list) >= 6) {
    const distinct = nextDistinctLab([...completed], opts.currentId);
    if (distinct && opts.unlockedIds.has(distinct) && !completed.has(distinct)) return distinct;
    return undefined;
  }
  const idx = opts.catalogIds.indexOf(opts.currentId);
  const fromCatalog = opts.catalogIds
    .slice(idx + 1)
    .find((id) => opts.unlockedIds.has(id) && !completed.has(id));
  if (fromCatalog) return fromCatalog;
  return opts.catalogIds.find(
    (id) => opts.unlockedIds.has(id) && !completed.has(id) && id !== opts.currentId,
  );
}

export function shouldOfferPathChoice(camp: Pick<CampaignProgress, "certificationComplete" | "completed" | "pathId">): boolean {
  const done = camp.certificationComplete || certificationComplete(camp.completed || []);
  return done && !camp.pathId;
}
