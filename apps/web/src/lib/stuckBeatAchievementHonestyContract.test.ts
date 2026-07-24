import { describe, expect, it } from "vitest";
import { t } from "./i18n";

describe("stuck lab-beat + achievement honesty", () => {
  it("stuck beat prefers Mission panel language over bare Quest EN", () => {
    const en = t("stuck.labPathBeat", "en");
    expect(en).toMatch(/Living Device/i);
    expect(en).toMatch(/coach|textbook|CODE|Restore seed|Mission/i);
    expect(en).not.toMatch(/\bor Quest —/);
    expect(t("stuck.labPathBeat", "pt-BR")).toMatch(/Missão|Dispositivo Vivo|coach/i);
  });

  it("achievement chrome is mastery local-first until Steam AppID", () => {
    expect(t("status.achievement", "en")).toMatch(/Living Device|mastery/i);
    expect(t("status.achievement", "en")).toMatch(/local|AppID|Steam/i);
    expect(t("settings.achievementsTip", "en")).toMatch(/mastery|not loot|AppID|Support FAQ/i);
    expect(t("settings.achievementsTip", "pt-BR")).toMatch(/domínio|loot|AppID|Suporte/i);
    expect(t("ach.savedLocal", "en")).toMatch(/local|Living Device|Steam/i);
  });
});
