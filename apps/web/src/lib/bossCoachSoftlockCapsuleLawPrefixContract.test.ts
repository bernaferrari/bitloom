import { describe, expect, it } from "vitest";
import { t } from "./i18n";

const KEYS = [
  "status.bossStaticNotes",
  "status.readCoachTip",
  "settings.softlock",
  "rail.oneCapsule",
  "status.certCompletePath",
  "clear.nextLabStep",
  "status.factoryIsa",
  "path.archHeader",
  "home.pathsTitle",
  "status.soundMuted",
  "status.soundOn",
  "home.foundryBasics",
  "home.architecturePaths",
  "status.verilogStructural",
  "mission.predictHelp",
  "mission.scaffoldBlueprint",
] as const;

describe("boss/coach/softlock/capsule tips lead with Law/Lei on Living Device", () => {
  it("EN Law: and PT Lei: for static finale, coach miss, softlock last resort", () => {
    for (const key of KEYS) {
      const en = t(key, "en");
      const pt = t(key, "pt-BR");
      expect(en, key).toMatch(/^Law:/);
      expect(pt, key).toMatch(/^Lei:/);
      expect(en + pt, key).toMatch(/Living Device|Dispositivo Vivo/);
    }
    expect(t("status.bossStaticNotes", "en")).toMatch(/dark on purpose|STATIC FINALE/i);
    expect(t("mission.predictHelp", "en")).toMatch(/commit-then-verify|lock/i);
    expect(t("mission.predictHelp", "pt-BR").toLowerCase()).toMatch(/trave-e-verifique/);
    expect(t("mission.predictHelp", "pt-BR").toLowerCase()).not.toMatch(/commit-then-verify/);
    expect(t("settings.softlock", "pt-BR").toLowerCase()).toMatch(/trava\/softlock|softlock/);
    expect(t("rail.oneCapsule", "en")).toMatch(/one capsule|center coach/i);
    expect(t("status.factoryIsa", "en")).toMatch(/lab lens|honesty engine/i);
  });
});
