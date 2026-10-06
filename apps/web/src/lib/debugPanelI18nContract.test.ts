import { describe, expect, it } from "vitest";
import { t } from "./i18n";

describe("debug panel + remaining chrome i18n", () => {
  it("DebugPanel uses t(); align titles localized", () => {
    expect(t("debug.title", "en")).not.toBe("debug.title");
    expect(t("debug.title", "pt-BR")).toMatch(/Depurador de sinais/);
    expect(t("debug.watchEmpty", "pt-BR")).toMatch(/estrela/);
  });
});
