import { describe, expect, it } from "vitest";
import { t } from "./i18n";

describe("group move status i18n", () => {
  it("group drag status uses status.groupMove wrapper", () => {
    expect(t("status.groupMove", "en")).not.toBe("status.groupMove");
    expect(t("status.groupMove", "pt-BR")).toContain("Grupo ·");
  });
});
