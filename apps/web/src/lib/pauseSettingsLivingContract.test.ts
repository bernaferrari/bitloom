import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { t } from "./i18n";

const here = dirname(fileURLToPath(import.meta.url));
const app = readFileSync(join(here, "../editor/CircuitStudioApp.tsx"), "utf8");

describe("pause + settings chrome names Living Device", () => {
  it("resume/settings/rails/keymap are not bare stubs", () => {
    expect(app).toMatch(/pause\.resume|data-pause/);
    expect(t("pause.resume", "en")).toMatch(/Living Device/i);
    expect(t("pause.settings", "en")).toMatch(/Living Device/i);
    expect(t("pause.title", "en")).toMatch(/Living Device/i);
    expect(t("settings.title", "en")).toMatch(/Living Device/i);
    expect(t("settings.close", "en")).toMatch(/Living Device/i);
    expect(t("settings.aria", "en")).toMatch(/Living Device/i);
    expect(t("settings.studio", "en")).toMatch(/Living Device/i);
    expect(t("rail.less", "en")).toMatch(/Living Device/i);
    expect(t("rail.details", "en")).toMatch(/Living Device/i);
    expect(t("rail.shapes", "en")).toMatch(/Living Device/i);
    expect(t("rail.layers", "en")).toMatch(/Living Device/i);
    expect(t("rail.history", "en")).toMatch(/Living Device/i);
    expect(t("settings.keymap.move", "en")).toMatch(/Living Device/i);
    expect(t("settings.keymap.wire", "en")).toMatch(/Living Device/i);
    expect(t("settings.keymap.undo", "en")).toMatch(/Living Device/i);
    expect(t("settings.achievements", "en")).toMatch(/Living Device/i);
    expect(t("pause.resume", "pt-BR")).toMatch(/Dispositivo Vivo/i);
    expect(t("settings.title", "pt-BR")).toMatch(/Dispositivo Vivo/i);
    expect(t("rail.history", "pt-BR")).toMatch(/Dispositivo Vivo/i);
    expect(t("settings.keymap.pan", "pt-BR")).toMatch(/Dispositivo Vivo/i);
  });
});
