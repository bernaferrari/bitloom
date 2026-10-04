import { uiText as t, type LocaleId } from "../lib/i18n";
import type { Mission } from "../lib/missions";
import { clearProgressNote } from "../lib/clearFanfare";
import type { BoardRescueSurfaceProps } from "./BoardRescueSurface";
import type { BoardEmptyStateProps } from "./BoardEmptyState";
import type { BoardProgressToastsProps } from "./BoardProgressToasts";
import type { BoardProgressSupportTopic } from "./boardProgressToastModel";

export type AchievementToast = Readonly<{ id: string; title: string; blurb?: string }>;
export type GhostStats = Readonly<{ gates: number; wires: number; delay: number }>;

export type BoardRescueSeedInput = Readonly<{
  stuckOpen: boolean;
  hasPrimaryCoach: boolean;
  needed: boolean;
  mission: Mission | null;
  missionTitle: string;
  softlockTip: string;
}>;

export type BoardRescueSurfacePorts = Readonly<{
  locale: LocaleId;
  emptyVisible: boolean;
  blueprint: boolean;
  insideModule: boolean;
  onPlaceStarter: () => void;
  onLeaveModule: () => void;
  onOpenSupport: (
    topic: BoardProgressSupportTopic | Parameters<BoardEmptyStateProps["onOpenSupport"]>[0],
  ) => void;
  onFocusBlueprint: () => void;
  achievement: AchievementToast | null;
  ghostText: string | null;
  celebrating: boolean;
  fanfare: "clear" | "perfect";
  totalCleared: number | null;
  fanfareKicker: string;
  celebrationTitle: string;
  celebrationBudget: string;
  ghostBest: GhostStats | null;
  nextLabLabel: string | null;
  nextUnlockTitle: string | null;
  clearedToast: boolean;
  seed: BoardRescueSeedInput;
  tip: BoardProgressToastsProps["tip"];
  onOpenNextLab: () => void;
  onSeedMission: () => void;
  rescueVisible: boolean;
  missionId: string | null;
  codeMode: boolean;
  wireReady: boolean;
  staticReview: boolean;
  bossStatic: boolean;
  recommendedType: string | null;
  predictionRequired: boolean;
  onOpenPrediction: () => void;
  onArmBuild: () => void;
}>;

export function celebrationNextLabLabel(
  id: string | null,
  beat: { beat: number; beats: number; theme?: string | null } | null,
  title: string,
  locale: LocaleId,
): string {
  if (!id || !beat) return `${t("clear.nextLabStep", locale)} · ${title}`;
  const theme = beat.theme ? ` · ${beat.theme}` : "";
  return `${t("clear.nextLabBeat", locale)
    .replace("{beat}", String(beat.beat))
    .replace("{beats}", String(beat.beats))
    .replace("{theme}", theme)} · ${title}`;
}

export function boardCelebration(
  input: Readonly<{
    locale: LocaleId;
    celebrating: boolean;
    fanfare: "clear" | "perfect";
    fanfareKicker: string;
    totalCleared: number | null;
    title: string;
    budget: string;
    ghostBest: GhostStats | null;
    nextLabLabel: string | null;
  }>,
): BoardProgressToastsProps["celebration"] {
  if (!input.celebrating) return null;
  // Non-punitive progress info replaces the banned clear-streak counter:
  // cumulative clears, never reset on failure.
  const progress =
    input.totalCleared != null ? ` · ${clearProgressNote(input.totalCleared, input.locale)}` : "";
  return {
    fanfare: input.fanfare,
    kicker: `${input.fanfare === "clear" ? t("toast.bridgeHolds", input.locale) : input.fanfareKicker}${progress}`,
    title: input.title,
    budget: input.budget,
    ghostBest: input.ghostBest
      ? t("ghost.bestLine", input.locale)
          .replace("{gates}", String(input.ghostBest.gates))
          .replace("{wires}", String(input.ghostBest.wires))
          .replace("{delay}", String(input.ghostBest.delay))
      : null,
    nextLabLabel: input.nextLabLabel,
  };
}

export function boardGhostToast(
  text: string | null,
  celebrating: boolean,
  locale: LocaleId,
): BoardProgressToastsProps["ghost"] {
  if (!text || celebrating) return null;
  return {
    text,
    kicker: t("status.ghostKicker", locale),
    goalLabel: t("ghost.tipGoal", locale),
    blurb: t("ghost.tipBlurb", locale),
    support: t("ghost.tipSupport", locale),
  };
}

export function boardCelebrationBudget(
  locale: LocaleId,
  budget: { gates: number; wires: number; delay: number },
  missionBudget: Mission["budget"],
  copy: (
    budget: { gates: number; wires: number; delay: number },
    missionBudget: Mission["budget"],
    locale: LocaleId,
  ) => string | null,
): string {
  return (
    copy(budget, missionBudget, locale) ??
    t("budget.freeCost", locale)
      .replace("{g}", String(budget.gates))
      .replace("{w}", String(budget.wires))
      .replace("{d}", String(budget.delay))
  );
}

export function boardSeedRescue(
  input: BoardRescueSeedInput & Readonly<{ locale: LocaleId }>,
): BoardProgressToastsProps["seedRescue"] {
  if (input.stuckOpen || input.hasPrimaryCoach || !input.needed) return null;
  return {
    kicker: t("coach.firstHourRescue", input.locale),
    title: t("coach.boardEmpty", input.locale),
    description: t("coach.placeSeed", input.locale),
    softlockTip: input.softlockTip,
    action: `${t("coach.placeStarter", input.locale)} ${input.mission ? input.missionTitle : t("coach.missionFallback", input.locale)}`,
    support: t("coach.seedRescueSupport", input.locale),
  };
}

/** Builds empty/progress/rescue chrome from compact editor ports. */
export function createBoardRescueSurfaceProps(p: BoardRescueSurfacePorts): BoardRescueSurfaceProps {
  const locale = p.locale;
  return {
    locale,
    empty: {
      visible: p.emptyVisible,
      blueprint: p.blueprint,
      insideModule: p.insideModule,
      onPlaceStarter: p.onPlaceStarter,
      onLeaveModule: p.onLeaveModule,
      onOpenSupport: p.onOpenSupport,
      onFocusBlueprint: p.onFocusBlueprint,
    },
    progress: {
      achievement:
        p.achievement && !p.celebrating
          ? { ...p.achievement, blurb: p.achievement.blurb || undefined }
          : null,
      achievementKicker: t("rail.achievement", locale),
      achievementSaved: t("ach.savedLocal", locale),
      achievementSupport: t("ach.toastSupport", locale),
      ghost: boardGhostToast(p.ghostText, p.celebrating, locale),
      // The completion card owns this moment. Rendering the older celebration
      // HUD at the same time duplicates the result and creates competing next
      // actions over the circuit.
      celebration: p.clearedToast
        ? null
        : boardCelebration({
            locale,
            celebrating: p.celebrating,
            fanfare: p.fanfare,
            fanfareKicker: p.fanfareKicker,
            totalCleared: p.totalCleared,
            title: p.celebrationTitle,
            budget: p.celebrationBudget,
            ghostBest: p.ghostBest,
            nextLabLabel: p.nextLabLabel,
          }),
      celebrationTruthGreen: t("toast.truthGreen", locale),
      celebrationSupport: t("toast.celebrateSupport", locale),
      nextUnlock:
        p.nextUnlockTitle && !p.clearedToast
          ? {
              title: t("toast.raiseDemandChallenge", locale),
              kicker: t("toast.factoryPathUnlocked", locale),
              dismissLabel: t("common.close", locale),
              support: t("common.help", locale),
            }
          : null,
      seedRescue: boardSeedRescue({ locale, ...p.seed }),
      tip: p.tip,
      onOpenSupport: p.onOpenSupport,
      onOpenNextLab: p.onOpenNextLab,
      onSeedMission: p.onSeedMission,
    },
    rescue: {
      visible: p.rescueVisible,
      missionId: p.missionId,
      codeMode: p.codeMode,
      wireReady: p.wireReady,
      staticReview: p.staticReview,
      bossStatic: p.bossStatic,
      recommendedType: p.recommendedType,
      predictionRequired: p.predictionRequired,
      tip: p.tip,
      onOpenPrediction: p.onOpenPrediction,
      onArmBuild: p.onArmBuild,
      onOpenSupport: () => p.onOpenSupport("softlock"),
    },
  };
}
