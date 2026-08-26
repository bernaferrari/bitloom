import { describe, expect, it } from "vitest";
import { t } from "./i18n";

describe("settings panel i18n", () => {
  it("settings dialog chrome and toggles use t()", () => {
    expect(t("settings.title", "pt-BR")).toMatch(/Ajustes/);
    expect(t("settings.mute", "pt-BR")).toMatch(/Silenciar/);
  });
});
