/**
 * First-run mute policy for Steam Deck / handhelds.
 * Explicit localStorage "0"/"1" always wins.
 */
import { defaultDeckMode } from "./deckDetect";

export function defaultMuteSimSound(
  getItem: (k: string) => string | null = (k) =>
    typeof localStorage !== "undefined" ? localStorage.getItem(k) : null,
  isDeck: () => boolean = () => defaultDeckMode(),
): boolean {
  try {
    const raw = getItem("circuit-studio.mute");
    if (raw === "1") return true;
    if (raw === "0") return false;
    return isDeck();
  } catch {
    return false;
  }
}
