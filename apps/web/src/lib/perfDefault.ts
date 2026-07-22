/**
 * First-run performance mode for Steam Deck / handhelds.
 * Explicit localStorage "0"/"1" always wins.
 */
import { defaultDeckMode } from "./deckDetect";

export function defaultPerfMode(
  getItem: (k: string) => string | null = (k) =>
    typeof localStorage !== "undefined" ? localStorage.getItem(k) : null,
  isDeck: () => boolean = () => defaultDeckMode(),
): boolean {
  try {
    const raw = getItem("circuit-studio.perf");
    if (raw === "1") return true;
    if (raw === "0") return false;
    // First run on Deck: prefer perf mode (battery / thermal headroom).
    return isDeck();
  } catch {
    return false;
  }
}
