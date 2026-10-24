import { tx } from "../../i18n";
import { SHARED_EVENT, achievementBus, achievementById, boardAchievements, markShared, unlockAchievements } from "../../game/achievements";
import { editor, toast } from "../../state/editor";
import type { Project } from "../../model/types";
import { scoreText } from "./scoreCopy";

let installed = false;

/**
 * Watches for achievements outside a puzzle solve and says each unlock once, as a quiet toast:
 * the board you are editing (a chip at version 3, 32 copies of one chip) and shared links
 * (any part of the game can dispatch `forge:shared` when a link is copied or sent).
 */
export function installAchievements() {
  if (installed || typeof window === "undefined") return;
  installed = true;
  achievementBus.subscribe(() => {
    const id = achievementBus.get().last;
    const a = id ? achievementById(id) : undefined;
    if (!a) return;
    // after the current update settles, so a toast never lands inside another store's update
    setTimeout(() => {
      const locale = editor.get().locale;
      toast(scoreText(locale, "unlocked", { title: tx(a.title, locale) }), "ok");
    }, 0);
  });
  let seen: Project | null = null;
  let timer: ReturnType<typeof setTimeout> | undefined;
  editor.subscribe(() => {
    const project = editor.get().project;
    if (project === seen) return;
    seen = project;
    clearTimeout(timer);
    timer = setTimeout(() => unlockAchievements(boardAchievements(project)), 700);
  });
  window.addEventListener(SHARED_EVENT, () => markShared());
}
