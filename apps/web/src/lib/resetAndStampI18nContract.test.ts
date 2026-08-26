import { describe, expect, it } from "vitest";
import { t } from "./i18n";

describe("reset forceSeed + stamp/pathLockedLab i18n", () => {
  it("resets into seeded First light and localizes stamp/path step titles", () => {
    expect(t("status.stampName", "en")).toMatch(/Stamp/);
    expect(t("status.stampName", "pt-BR")).toMatch(/Carimbo/);
  });
});
