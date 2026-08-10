import { describe, expect, it } from "vitest";
import { t } from "./i18n";

describe("pause + settings chrome names Living Device", () => {
  it("resume/settings/rails/keymap are not bare stubs", () => {

    expect(t("pause.resume", "en")).toMatch(/Living Device/i);
    expect(t("pause.settings", "en")).toMatch(/Living Device/i);
    expect(t("pause.title", "en")).toMatch(/Living Device/i);
    expect(t("settings.title", "en")).toMatch(/Living Device/i);
    expect(t("settings.close", "en")).toMatch(/Living Device/i);
    expect(t("settings.aria", "en")).toMatch(/Living Device/i);
    expect(t("settings.studio", "en")).toMatch(/Living Device/i);
    expect(t("rail.less", "en")).toMatch(/Living Device/i);
    expect(t("rail.details", "en")).toMatch(/Living Device/i);
    expect(t("rail.shapes", "en")).toBe("Parts");
    expect(t("rail.layers", "en")).toBe("Layers");
    expect(t("rail.history", "en")).toBe("History");
    expect(t("settings.keymap.move", "en")).toMatch(/Living Device/i);
    expect(t("settings.keymap.wire", "en")).toMatch(/Living Device/i);
    expect(t("settings.keymap.undo", "en")).toMatch(/Living Device/i);
    expect(t("settings.achievements", "en")).toMatch(/Living Device/i);
    expect(t("pause.resume", "pt-BR")).toMatch(/Dispositivo Vivo/i);
    expect(t("settings.title", "pt-BR")).toMatch(/Dispositivo Vivo/i);
    expect(t("rail.history", "pt-BR")).toBe("Histórico");
    expect(t("settings.keymap.pan", "pt-BR")).toMatch(/Dispositivo Vivo/i);
  });
});
