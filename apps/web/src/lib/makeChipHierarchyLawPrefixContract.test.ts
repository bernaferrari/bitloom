import { describe, expect, it } from "vitest";
import { t } from "./i18n";

const KEYS = [
  "status.hierarchyFoldHint",
  "status.foldRelief",
  "status.foldedOpen",
  "status.foldedPorts",
  "status.makeChipArmedStamp",
  "canvas.clickInputToggle",
  "chrome.stampModeBlurb",
  "chrome.blueprintStampArm",
  "chrome.steamInputMap",
  "status.codeBlackbox",
] as const;

describe("Make Chip/hierarchy tips lead with Law/Lei on Living Device", () => {
  it("EN Law: and PT Lei: for seal/stamp/width and input toggle", () => {
    for (const key of KEYS) {
      const en = t(key, "en");
      const pt = t(key, "pt-BR");
      expect(en, key).toMatch(/^Law:/);
      expect(pt, key).toMatch(/^Lei:/);
      expect(en + pt, key).toMatch(/Living Device|Dispositivo Vivo/);
    }
    expect(t("status.hierarchyFoldHint", "en")).toMatch(/Make Chip|width|stamp/i);
    expect(t("canvas.clickInputToggle", "en")).toMatch(/toggle|Run|Living Device/i);
    expect(t("status.codeBlackbox", "en")).toMatch(/black box|outer pins/i);
    expect(t("chrome.steamInputMap", "pt-BR")).toMatch(/Steam Input|Make Chip|Dispositivo Vivo/i);
  });
});
