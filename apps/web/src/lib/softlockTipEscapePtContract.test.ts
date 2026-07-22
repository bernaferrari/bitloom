import { describe, expect, it } from "vitest";
import { t } from "./i18n";

describe("softlock tip PT", () => {
  it("avoids bare Escape anglicism and keeps softlock dual gloss", () => {
    const g = t("settings.softlockTipGoal", "pt-BR");
    expect(g.toLowerCase()).toMatch(/trava|softlock|faq|suporte/);
    expect(g).not.toMatch(/^Escape de/);
    expect(t("settings.softlock", "pt-BR")).toMatch(/trava|softlock/i);
    expect(t("settings.backupFail", "pt-BR").toLowerCase()).toMatch(/falha|backup/);
    expect(t("settings.softlockBtn", "pt-BR")).toMatch(/certifica/i);
  });
});
