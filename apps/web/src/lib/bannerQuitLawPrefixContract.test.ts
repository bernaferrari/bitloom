import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { t } from "./i18n";

const KEYS = [
  "banner.offline",
  "banner.offlineTip",
  "banner.deckHint",
  "banner.gamepadSupport",
  "quit.tipSupport",
  "banner.viewerSupport",
] as const;

describe("banner/quit Support tips + specialty rebuild missionId win", () => {
  it("Law:/Lei: on offline/Deck/quit chrome; openLab sets explicit missionId last", () => {
    for (const key of KEYS) {
      const en = t(key, "en");
      const pt = t(key, "pt-BR");
      expect(en, key).toMatch(/^Law:/);
      expect(pt, key).toMatch(/^Lei:/);
      expect(en + pt, key).toMatch(/Living Device|Dispositivo Vivo/);
    }
    expect(t("banner.offline", "en")).toMatch(/local|offline|Support FAQ/i);
    expect(t("banner.deckHint", "en")).toMatch(/Steam Input|Living Device/i);
    expect(t("banner.deckHint", "pt-BR")).toMatch(/Steam Input|Dispositivo Vivo/i);

    const home = readFileSync(join(__dirname, "../pages/HomePage.tsx"), "utf8");
    expect(home).toMatch(/rebuildMission/);
    expect(home).toMatch(/openLab\(title, seed[\s\S]*rebuild\)/);
    const start = home.indexOf("function openLab");
    expect(start).toBeGreaterThan(0);
    const openLab = home.slice(start, start + 8000);
    expect(openLab).toMatch(/Explicit missionId wins after/);
    expect(openLab).toMatch(/seed === "inverter"/);
    expect(openLab).toMatch(/cs:mission:\$\{project\.id\}[\s\S]{0,40}missionId/);
    const seedDefault = openLab.indexOf('seed === "inverter"');
    const setMission = openLab.search(/setItem\(`cs:mission:\$\{project\.id\}`,\s*missionId\)/);
    expect(seedDefault).toBeGreaterThan(0);
    expect(setMission).toBeGreaterThan(seedDefault);
  });
});
