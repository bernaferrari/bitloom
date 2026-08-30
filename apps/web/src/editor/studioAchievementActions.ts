import { onCleanup, onMount } from "solid-js";
import { uiText as t, type LocaleId } from "../lib/i18n";
import {
  achievementById,
  unlockAchievement,
  type AchievementId,
  type AchievementState,
} from "../lib/achievements";
import { achievementCopy } from "../lib/achievementCopy";
import { crystallize, unlockDef, type UnlockProgress } from "../lib/unlocks";
import { queueSteamUnlock } from "../lib/steamBridge";

export type StudioAchievementToast = { id: AchievementId; title: string; blurb: string };

export type StudioAchievementActionsPorts = Readonly<{
  locale: () => LocaleId;
  achievements: () => AchievementState;
  setAchievements: (state: AchievementState) => void;
  setAchToast: (
    next:
      | StudioAchievementToast
      | null
      | ((prev: StudioAchievementToast | null) => StudioAchievementToast | null),
  ) => void;
  unlockProg: () => UnlockProgress;
  setUnlockProg: (next: UnlockProgress) => void;
  setStatus: (status: string) => void;
}>;

export interface StudioAchievementActions {
  crystallizeUnlock(id: string): void;
  grantAchievement(id: AchievementId): void;
}

function achievementFace(id: AchievementId, locale: LocaleId): StudioAchievementToast {
  const meta = achievementById(id);
  const copy = achievementCopy(id, locale, { title: meta?.title, blurb: meta?.blurb });
  return { id, title: copy.title, blurb: copy.blurb };
}

function surfaceToast(p: StudioAchievementActionsPorts, id: AchievementId) {
  p.setAchToast(achievementFace(id, p.locale()));
  setTimeout(() => p.setAchToast((cur) => (cur?.id === id ? null : cur)), 3200);
}

/** Achievement unlock/toast actions (verbatim move of the App wrappers). */
export function createStudioAchievementActions(
  p: StudioAchievementActionsPorts,
): StudioAchievementActions {
  function crystallizeUnlock(id: string) {
    p.setUnlockProg(crystallize(p.unlockProg(), id));
    const def = unlockDef(id);
    p.setStatus(t("status.crystallizedNamed", p.locale()).replace("{title}", def?.title ?? id));
  }

  function grantAchievement(id: AchievementId) {
    const { state, fresh } = unlockAchievement(p.achievements(), id);
    if (!fresh) return;
    p.setAchievements(state);
    queueSteamUnlock(id);
    surfaceToast(p, id);
    const face = achievementFace(id, p.locale());
    p.setStatus(t("status.achievement", p.locale()).replace("{title}", face.title));
  }

  return { crystallizeUnlock, grantAchievement };
}

/**
 * Desktop bridge: external `cs:achievement` events (Steam overlay, tests)
 * rehydrate stored achievements and surface the same toast (verbatim move).
 */
export function installStudioAchievementListener(
  p: StudioAchievementActionsPorts,
  loadAchievements: () => AchievementState,
) {
  if (typeof window === "undefined") return;
  onMount(() => {
    const onAch = (ev: Event) => {
      const id = (ev as CustomEvent).detail?.id as AchievementId | undefined;
      if (!id) return;
      try {
        p.setAchievements(loadAchievements());
        surfaceToast(p, id);
      } catch {
        /* */
      }
    };
    window.addEventListener("cs:achievement", onAch as EventListener);
    onCleanup(() => window.removeEventListener("cs:achievement", onAch as EventListener));
  });
}
