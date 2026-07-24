import { describe, expect, it } from "vitest";
import { t } from "./i18n";

const KEYS = [
  "home.spineLabel",
  "home.teachingSpine",
  "rail.curriculumSpine",
  "status.spineComplete",
  "toast.spineComplete",
  "toast.stageClearedSpine",
  "rail.spineFree",
  "spine.nextBuildTip",
  "home.sharedSpine",
  "home.pathsUnlockBlurb",
  "home.scaleUnlockBlurb",
  "home.steamLiveBlurb",
  "home.backupRestored",
  "status.rvSpineTesting",
  "railHost.spineDone",
  "studio.freePlayHint",
  "coach.rvTitle",
  "coach.datapath1",
  "mission.readiness",
  "path.path",
  "mission.next",
  "path.section",
] as const;

describe("teaching spine chrome uses eixo not bare espinha in pt-BR", () => {
  it("avoids fish-bone espinha calque on stranger-facing spine copy", () => {
    for (const k of KEYS) {
      const pt = t(k, "pt-BR");
      expect(pt, k).not.toMatch(/espinha/i);
      expect(pt, k).toMatch(/eixo/i);
      expect(pt, k).not.toMatch(/Uma eixo|eixo concluída|eixo completa|\ba eixo\b/i);
    }
    expect(t("home.teachingSpine", "pt-BR")).toMatch(/Eixo de ensino/i);
    expect(t("toast.spineComplete", "pt-BR")).toMatch(/Eixo de ensino completo/i);
    expect(t("home.sharedSpine", "pt-BR")).toMatch(/Um eixo|eixo booleano/i);
    expect(t("home.spineLabel", "pt-BR")).toMatch(/Seu eixo/i);
    expect(t("home.teachingSpine", "en")).toMatch(/spine|teaching/i);
  });
});
