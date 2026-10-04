import { describe, expect, it } from "vitest";
import {
  STUDIO_KEYMAP_ROWS,
  STUDIO_PREFERENCE_PORTS,
  STUDIO_TIP_CARDS,
  STUDIO_UI_SCALES,
  applyBackupText,
  backupDownloadStatusKey,
  backupRestoreStatusKey,
  parseUiScale,
  preferencePort,
  studioVersionLine,
} from "./studioSettingsModel";

describe("studioSettingsModel", () => {
  it("formats the version line for web and desktop", () => {
    expect(studioVersionLine(null, " · web")).toBe("Signal Foundry v0.1.0 · web");
    expect(
      studioVersionLine({ name: "Steam", version: "1.2.3", platform: "darwin" }, " · web"),
    ).toBe("Signal Foundry v0.1.0 · Steam 1.2.3 (darwin)");
    expect(studioVersionLine({}, " · web")).toBe("Signal Foundry v0.1.0 · desktop  ()");
  });

  it("exposes preference, keymap, tip, and scale catalogs", () => {
    expect(STUDIO_PREFERENCE_PORTS.map((p) => p.dataAttribute)).toEqual([
      "data-settings-clean",
      "data-settings-perf",
      "data-settings-stay-clear",
      "data-settings-reduce-motion",
      "data-settings-mute",
      "data-settings-deck",
    ]);
    expect(preferencePort("performanceMode")?.dataAttribute).toBe("data-settings-perf");
    expect(STUDIO_KEYMAP_ROWS).toHaveLength(6);
    expect(STUDIO_KEYMAP_ROWS.find((row) => row.id === "flip")?.parts).toEqual([
      { key: "⇧H", labelKey: "arrange.flipH" },
      { key: "⇧V", labelKey: "arrange.flipV" },
    ]);
    expect(STUDIO_KEYMAP_ROWS.at(-1)?.noteKey).toBe("settings.keymap.controller");
    expect(STUDIO_TIP_CARDS.map((c) => c.topic)).toEqual(["deck", "deck", "crash"]);
    expect(STUDIO_UI_SCALES.map((s) => s.value)).toEqual(["100", "115", "130", "150"]);
    expect(parseUiScale("130")).toBe("130");
    expect(parseUiScale("nope")).toBeNull();
  });

  it("resolves backup status keys and rejects bad restore text", () => {
    expect(backupDownloadStatusKey(true)).toBe("settings.backupOk");
    expect(backupDownloadStatusKey(false)).toBe("settings.backupFail");
    expect(backupRestoreStatusKey(true)).toBe("status.backupRestored");
    expect(backupRestoreStatusKey(false)).toBe("status.restoreFailed");
    expect(applyBackupText("not-json").ok).toBe(false);
  });
});
