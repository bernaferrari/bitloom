import { describe, expect, it } from "vitest";
import { t } from "./i18n";

describe("More menu i18n", () => {
  it("menu items use t()", () => {
    expect(t("menu.runSim", "pt-BR")).toMatch(/simulação/);
    expect(t("menu.foldModule", "en")).toBe("Make Chip");
    expect(t("menu.foldModule", "pt-BR")).toBe("Make Chip");
    expect(t("clear.foldHint", "pt-BR")).toMatch(/chip|carimb/i);
  });
});
