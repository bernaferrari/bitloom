import { describe, expect, it } from "vitest";
import { t } from "./i18n";

const KEYS = [
  "status.verilogFailed",
  "status.svgFailed",
  "status.svgExportFailed",
  "status.svgExportFailedMsg",
  "status.pngFailed",
  "status.logisimCirc",
  "share.quick",
  "share.export",
  "share.errors",
  "settings.keymap.run",
  "dock.commentOn",
  "settings.keymap.freeze",
  "settings.keymap.undo",
  "settings.keymap.redo",
  "settings.keymap.pan",
] as const;

describe("export/share/comment tips lead with Law/Lei on Living Device", () => {
  it("EN Law: and PT Lei: for export fail local, Logisim classify, R-run", () => {
    for (const key of KEYS) {
      const en = t(key, "en");
      const pt = t(key, "pt-BR");
      expect(en, key).toMatch(/^Law:/);
      expect(pt, key).toMatch(/^Lei:/);
      expect(en + pt, key).toMatch(/Living Device|Dispositivo Vivo/);
    }
    expect(t("status.logisimCirc", "en")).toMatch(/classified|never silent/i);
    expect(t("settings.keymap.run", "en")).toMatch(/\(R\)|Run sim/i);
    expect(t("dock.commentOn", "en")).toMatch(/not the sim|notes ride/i);
    expect(t("share.errors", "pt-BR")).toMatch(/ERROS|classificados/i);
    expect(t("status.verilogFailed", "pt-BR")).toMatch(/inalterado|tecido/i);
    expect(t("settings.keymap.undo", "en")).toMatch(/per-user|Undo/i);
  });
});
