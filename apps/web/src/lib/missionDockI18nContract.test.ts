import { describe, expect, it } from "vitest";
import { t } from "./i18n";

describe("mission dock cleared-state i18n", () => {
  it("localizes cleared copy and next/path CTAs", () => {
    expect(t("dock.clearedWarm", "en")).not.toBe("dock.clearedWarm");
    expect(t("dock.clearedWarm", "pt-BR")).toMatch(/combinações de entradas testadas/i);
    expect(t("dock.nextMission", "pt-BR")).toMatch(/Próxima|missão/i);
  });
});
