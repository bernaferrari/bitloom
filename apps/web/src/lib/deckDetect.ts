/**
 * Steam Deck / handheld heuristics for default layout.
 * Never forces after user has an explicit pref.
 */

export function readDeckPref(): boolean | null {
  if (typeof localStorage === "undefined") return null;
  try {
    const v = localStorage.getItem("circuit-studio.deck");
    if (v === "1") return true;
    if (v === "0") return false;
  } catch {
    /* */
  }
  return null;
}

export function looksLikeSteamDeck(
  ua = typeof navigator !== "undefined" ? navigator.userAgent : "",
): boolean {
  const s = ua.toLowerCase();
  // Steam Deck browser / Big Picture / SteamOS handheld
  if (s.includes("steam deck") || s.includes("steamos")) return true;
  // Common Deck chrome UA fragment when in desktop mode still often includes Valve
  if (s.includes("valve") && (s.includes("steam") || s.includes("linux"))) return true;
  return false;
}

/** Default deck mode: explicit pref wins; else UA heuristic. */
export function defaultDeckMode(ua?: string): boolean {
  const pref = readDeckPref();
  if (pref != null) return pref;
  return looksLikeSteamDeck(ua);
}

export function applyDeckMode(on: boolean): void {
  if (typeof document === "undefined") return;
  document.documentElement.dataset.deckMode = on ? "true" : "false";
}

export function persistDeckMode(on: boolean): void {
  applyDeckMode(on);
  try {
    if (typeof localStorage !== "undefined") {
      localStorage.setItem("circuit-studio.deck", on ? "1" : "0");
    }
  } catch {
    /* */
  }
}
