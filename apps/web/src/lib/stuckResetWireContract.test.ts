import { describe, expect, it } from "vitest";
import { t } from "./i18n";

describe("stuck panel softlock reset", () => {
  it("offers certification reset copy in EN and pt-BR", () => {
    expect(t("stuck.resetProgress", "en")).not.toBe("stuck.resetProgress");
    expect(t("stuck.resetProgress", "pt-BR")).toContain("Recomeçar certificação");
  });
});
