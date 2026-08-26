import { describe, expect, it, beforeEach } from "vitest";
import { BACKUP_KEYS } from "./localBackup";
import { defaultDeckMode, looksLikeSteamDeck, persistDeckMode, readDeckPref } from "./deckDetect";

describe("Steam Deck layout mode", () => {
  beforeEach(() => {
    localStorage.removeItem("circuit-studio.deck");
  });

  it("settings toggle + data attribute + larger targets", () => {
    expect(BACKUP_KEYS).toEqual(
      expect.arrayContaining(["circuit-studio.deck", "circuit-studio.uiScale"]),
    );
  });

  it("UA heuristic defaults on; explicit pref wins", () => {
    expect(looksLikeSteamDeck("Mozilla/5.0 (X11; Linux x86_64) Steam Deck")).toBe(true);
    expect(looksLikeSteamDeck("Mozilla/5.0 (Macintosh)")).toBe(false);
    expect(defaultDeckMode("Steam Deck")).toBe(true);
    persistDeckMode(false);
    expect(readDeckPref()).toBe(false);
    expect(defaultDeckMode("Steam Deck")).toBe(false);
    persistDeckMode(true);
    expect(defaultDeckMode("Mozilla/5.0")).toBe(true);
  });
});
