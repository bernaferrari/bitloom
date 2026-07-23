import { describe, expect, it } from "vitest";
import { t } from "./i18n";

describe("test status + palette search Living Device pedagogy", () => {
  it("testing status keeps {what} and names Living Device; palette searches chips/I/O", () => {
    expect(t("status.testing", "en")).toMatch(/\{what\}/);
    expect(t("status.testing", "en")).toMatch(/Living Device|testing/i);
    expect(t("status.testing", "pt-BR")).toMatch(/\{what\}/);
    expect(t("status.testing", "pt-BR")).toMatch(/Dispositivo Vivo|testando/i);
    expect(t("mission.testPass", "en")).toMatch(/PASS|lamps|match/i);
    expect(t("mission.testPass", "pt-BR")).toMatch(/OK|lâmpadas|batem/i);
    expect(t("palette.search", "en")).toMatch(/gates|I\/O|chips/i);
    expect(t("palette.search", "pt-BR")).toMatch(/portas|E\/S|chips/i);
    expect(t("palette.search", "en")).not.toMatch(/shapes/i);
  });
});
