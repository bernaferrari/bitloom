import { describe, expect, it } from "vitest";
import { t } from "./i18n";

describe("hierarchy fold action", () => {
  it("default sealed chip name is localized Make Chip chrome", () => {
    expect(t("status.moduleName", "en")).toMatch(/Chip/i);
    expect(t("status.moduleName", "pt-BR")).toMatch(/Chip/i);
    expect(t("menu.foldModule", "en")).toBe("Make Chip");
  });
});
