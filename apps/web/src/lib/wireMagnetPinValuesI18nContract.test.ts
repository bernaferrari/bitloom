import { describe, expect, it } from "vitest";
import { t } from "./i18n";

describe("magnet / snap / pin-values stranger wire chrome", () => {
  it("ties magnet and pin values to Living Device nets", () => {
    expect(t("status.magnetOn", "en")).toMatch(/Living Device/i);
    expect(t("status.magnetOff", "en")).toMatch(/Living Device|pins/i);
    expect(t("status.pinValuesHidden", "en")).toMatch(/Living Device/i);
    expect(t("status.snapPin", "en")).toMatch(/Living Device/i);
    expect(t("status.noNetlist", "en")).toMatch(/Living Device/i);
    expect(t("status.magnetOn", "pt-BR")).toMatch(/Dispositivo Vivo/i);
    expect(t("status.pinValuesHidden", "pt-BR")).toMatch(/Dispositivo Vivo/i);
    expect(t("chrome.showValues", "en")).toMatch(/Living Device/i);
  });
});
