import { SHARED_EVENT, boardAchievements, markShared, unlockAchievements } from "../../game/achievements";
import { editor } from "../../state/editor";
import type { Project } from "../../model/types";

let installed = false;

/**
 * Watches for achievements outside a puzzle solve. Unlocks are recorded silently and live on
 * Progress (a solved puzzle names its own in one line of the result strip; never a toast):
 * the board you are editing (a chip at version 3, 32 copies of one chip) and shared links
 * (any part of the game can dispatch `forge:shared` when a link is copied or sent).
 */
export function installAchievements() {
  if (installed || typeof window === "undefined") return;
  installed = true;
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
