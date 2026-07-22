/**
 * Softlock escape hatch for Steam strangers.
 * Clears progress keys only — never wipes project circuits unless asked.
 */

import { BACKUP_KEYS } from "./localBackup";
import { resetStudioSession } from "./studioSession";

/** Progress / meta keys safe to wipe when "Start certification over" is chosen. */
export const PROGRESS_RESET_KEYS = [
  "circuit-studio.missions.v1",
  "circuit-studio.campaign.v1",
  "circuit-studio.exam.v1",
  "circuit-studio.coreLab.v1",
  "circuit-studio.examWeakDomains",
  "circuit-studio.examDraft.v1",
  "circuit-studio.achievements.v1",
  "circuit-studio.onboarding.v1",
  "circuit-studio.playtime.v1",
  "circuit-studio.research.v1",
  "circuit-studio.delayed.v1",
  "circuit-studio.delayed.path.v1",
  "circuit-studio.delayed.debug",
  "circuit-studio.analytics.v1",
  "circuit-studio.firstRun.v1",
  // Softlock-prone progress that used to survive reset
  "circuit-studio.blueprints.v1",
  "circuit-studio.unlocks.v1",
  "circuit-studio.tour.v1",
  "circuit-studio.clearStreak.v1",
  "circuit-foundry.mastery.v1",
  "circuit-studio.steamAchQueue.v1",
  "circuit-foundry.floor.v1",
  "circuit-foundry.focusMode.v1",
  "circuit-foundry.ownership.v1",
  // Re-show first-hour controller/keyboard tips after softlock escape
  "circuit-studio.keyTip",
  "circuit-studio.padTip",
] as const;

export type ResetScope = "progress" | "progress_and_prefs";

const PREF_EXTRA = [
  "circuit-studio.mute",
  "circuit-studio.uiScale",
  "circuit-studio.perf",
  "circuit-studio.theme",
  "circuit-studio.reduceMotion",
  "circuit-studio.deck",
  "circuit-studio.stayOnClear",
  "circuit-studio.locale",
] as const;

export function listResetKeys(scope: ResetScope = "progress"): string[] {
  const keys = new Set<string>(PROGRESS_RESET_KEYS);
  // include any backup progress keys that look mission/campaign related
  for (const k of BACKUP_KEYS) {
    if (/mission|campaign|exam|achiev|onboard|playtime|research|delayed|analytics|firstRun|unlock|blueprint|tour|mastery|streak|steamAch|floor|focusMode|ownership/i.test(k)) {
      keys.add(k);
    }
  }
  if (scope === "progress_and_prefs") {
    for (const k of PREF_EXTRA) keys.add(k);
  }
  return [...keys].sort();
}

export function resetLocalProgress(scope: ResetScope = "progress"): { cleared: string[] } {
  if (typeof localStorage === "undefined") return { cleared: [] };
  const cleared: string[] = [];
  for (const k of listResetKeys(scope)) {
    try {
      if (localStorage.getItem(k) != null) {
        localStorage.removeItem(k);
        cleared.push(k);
      }
    } catch {
      /* private mode */
    }
  }
  // session mission pins that softlock a project into a dead mission
  try {
    const doomed: string[] = [];
    for (let i = 0; i < sessionStorage.length; i++) {
      const key = sessionStorage.key(i);
      if (
        key &&
        (key.startsWith("cs:mission:") ||
          key.startsWith("cs:seed:") ||
          key.startsWith("cs:labHint:") ||
          key.startsWith("cs:predict:") ||
          key.startsWith("cs:coach:") ||
          key === "circuit-studio.crashBanner.v1" ||
          key === "circuit-studio.examWeakDomains" ||
          key === "circuit-studio.examDraft.v1" ||
          key === "circuit-studio.coreLab.v1")
      )
        doomed.push(key);
    }
    for (const k of doomed) sessionStorage.removeItem(k);
  } catch {
    /* */
  }
  try {
    resetStudioSession();
  } catch {
    /* node / tests without DOM */
  }
  return { cleared };
}
