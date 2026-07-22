import { describe, expect, it } from "vitest";
import { t } from "./i18n";

describe("chrome verb i18n (no bare EN product words in pt-BR)", () => {
  it("localizes Next/Settings/Home/Share on high-traffic tips", () => {
    const keys = [
      "dock.clearedTip",
      "dock.centerToastNext",
      "status.connectedHolds",
      "quit.tipBlurb",
      "status.progressResetHome",
      "status.seeShareReport",
      "rail.hdlExport",
      "rail.openShareExports",
      "status.importBlocked",
      "status.importClassified",
      "banner.controllerHint",
    ] as const;
    for (const key of keys) {
      const pt = t(key, "pt-BR");
      expect(pt, key).not.toMatch(/\bNext\b/);
      expect(pt, key).not.toMatch(/\bSettings\b/);
      expect(pt, key).not.toMatch(/\bHome\b/);
      expect(pt, key).not.toMatch(/\bShare\b/);
      expect(pt, key).not.toMatch(/\bImport\b/);
      expect(pt, key).not.toMatch(/\bExport\b/);
      expect(t(key, "en").length, key).toBeGreaterThan(3);
    }
    expect(t("dock.centerToastNext", "pt-BR")).toMatch(/Avançar/);
    expect(t("quit.tipBlurb", "pt-BR")).toMatch(/Ajustes/);
  });
});
