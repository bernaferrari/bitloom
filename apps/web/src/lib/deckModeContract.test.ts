
import { describe, expect, it, beforeEach } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { BACKUP_KEYS } from "./localBackup";
import { defaultDeckMode, looksLikeSteamDeck, persistDeckMode, readDeckPref } from "./deckDetect";

const here = dirname(fileURLToPath(import.meta.url));
const appSrc = readFileSync(join(here, "../editor/CircuitStudioApp.tsx"), "utf8");
const cssSrc = readFileSync(join(here, "../index.css"), "utf8");
const faqSrc = readFileSync(join(here, "../../../desktop/steam/SUPPORT_FAQ.md"), "utf8");

describe("Steam Deck layout mode", () => {
  beforeEach(() => {
    localStorage.removeItem("circuit-studio.deck");
  });

  it("settings toggle + data attribute + larger targets", () => {
    expect(appSrc).toMatch(/data-deck-mode/);
    expect(appSrc).toMatch(/defaultDeckMode|setDeckMode/);
    expect(appSrc).toMatch(/Deck layout|banner\.deckHint/);
    expect(cssSrc).toMatch(/\[data-deck-mode="true"\]/);
    expect(cssSrc).toMatch(/min-height:\s*2\.5rem|min-height:\s*2\.75rem/);
    expect(BACKUP_KEYS).toEqual(expect.arrayContaining(["circuit-studio.deck", "circuit-studio.uiScale"]));
    expect(faqSrc.toLowerCase()).toMatch(/deck/);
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
