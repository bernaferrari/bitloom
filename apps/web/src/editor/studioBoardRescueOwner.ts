import { uiText as t, type LocaleId } from "../lib/i18n";
import { FIRST_HOUR_SOFTLOCK_TIP } from "../lib/firstHour";
import { armRecommendedOrEditCode } from "./studioBoardActions";
import type {
  BoardRescueSurfacePorts,
  AchievementToast,
  GhostStats,
} from "./boardRescueSurfaceModel";
import type { Mission } from "../lib/missions";
import { scoreMachineHudFrom } from "./studioFoundryHud";

export type StudioBoardRescueOwnerPorts = Readonly<{
  locale: LocaleId;
  playMetadata?: Readonly<Record<string, string>> | undefined;
  empty: boolean;
  clearedToast: boolean;
  blueprintMode: boolean;
  missionScaffold: string | undefined;
  insideModule: boolean;
  onPlaceStarter: () => void;
  onLeaveModule: () => void;
  onOpenSupport: BoardRescueSurfacePorts["onOpenSupport"];
  setInspectorTab: (tab: string) => void;
  setRightPanelOpen: (open: boolean) => void;
  setRightOpen: (open: boolean) => void;
  setStatus: (message: string) => void;
  achievement: AchievementToast | null;
  ghostText: string | null;
  celebrating: boolean;
  fanfare: "clear" | "perfect";
  totalCleared: number | null;
  fanfareKicker: string;
  mission: Mission | null;
  missionTitle: string;
  celebrationBudget: string;
  ghostBest: GhostStats | null;
  nextLabLabel: string | null;
  nextUnlockTitle: string | null;
  stuckOpen: boolean;
  hasPrimaryCoach: boolean;
  seedNeeded: boolean;
  tip: BoardRescueSurfacePorts["tip"];
  openNextLab: () => void;
  seedMission: () => void;
  rescueVisible: boolean;
  missionId: string | null;
  codeMode: boolean;
  wireReady: boolean;
  staticReview: boolean;
  bossStatic: boolean;
  recommendedType: string | null;
  predictionRequired: boolean;
  bindingReady: boolean;
  recommended: string | null;
  choosePlaceType: (typeId: string) => void;
  findCode: () => { id: string | number } | undefined;
  editCode: (id: string) => void;
  focusBlueprint: () => void;
  focusPrediction: () => void;
}>;

export function rescueCelebrationTitle(missionTitle: string, locale: LocaleId): string {
  return missionTitle || t("toast.levelCleared", locale);
}

export function createStudioBoardRescueOwner(
  p: StudioBoardRescueOwnerPorts,
): BoardRescueSurfacePorts {
  const locale = p.locale;
  const scoreMachine = !!scoreMachineHudFrom(p.missionId, p.playMetadata, locale);
  return {
    locale,
    emptyVisible: p.empty && !p.clearedToast,
    blueprint: p.blueprintMode || p.missionScaffold === "blueprint",
    insideModule: p.insideModule,
    onPlaceStarter: p.onPlaceStarter,
    onLeaveModule: p.onLeaveModule,
    onOpenSupport: p.onOpenSupport,
    onFocusBlueprint: () => {
      p.setInspectorTab("mission");
      p.setRightPanelOpen(true);
      queueMicrotask(p.focusBlueprint);
    },
    achievement: p.achievement,
    ghostText: scoreMachine ? null : p.ghostText,
    celebrating: !scoreMachine && p.celebrating,
    fanfare: p.fanfare,
    fanfareKicker: p.fanfareKicker,
    totalCleared: p.totalCleared,
    celebrationTitle: rescueCelebrationTitle(p.missionTitle, locale),
    celebrationBudget: p.celebrationBudget,
    ghostBest: p.ghostBest,
    nextLabLabel: p.nextLabLabel,
    nextUnlockTitle: scoreMachine ? null : p.nextUnlockTitle,
    clearedToast: p.clearedToast,
    seed: {
      stuckOpen: p.stuckOpen,
      hasPrimaryCoach: p.hasPrimaryCoach,
      needed: p.seedNeeded,
      mission: p.mission,
      missionTitle: p.missionTitle,
      softlockTip: FIRST_HOUR_SOFTLOCK_TIP,
    },
    tip: p.tip,
    onOpenNextLab: p.openNextLab,
    onSeedMission: p.seedMission,
    rescueVisible: p.rescueVisible,
    missionId: p.missionId,
    codeMode: p.codeMode,
    wireReady: p.wireReady,
    staticReview: p.staticReview,
    bossStatic: p.bossStatic,
    recommendedType: p.recommendedType,
    predictionRequired: p.predictionRequired,
    onOpenPrediction: () => {
      p.setRightOpen(true);
      p.setInspectorTab("mission");
      queueMicrotask(p.focusPrediction);
      p.setStatus(t("status.questPickY", locale));
    },
    onArmBuild: () => {
      if (!p.bindingReady) return;
      armRecommendedOrEditCode({
        recommended: p.recommended,
        choosePlaceType: p.choosePlaceType,
        setStatus: p.setStatus,
        locale,
        findCode: p.findCode,
        editCode: p.editCode,
      });
    },
  };
}
