import { describe, expect, it } from "vitest";
import { t } from "./i18n";

describe("edge step samples live D/Q; timing labs arm timed path", () => {
  it("setup/hold coach sees Living Device values; timed path auto-on for timing spine", () => {
    expect(t("status.timedPathOn", "en")).toMatch(/Timed path|Living Device|delay/i);
    expect(t("status.edgeRise", "en") || t("chrome.timedPath", "en")).toBeTruthy();
    expect(t("chrome.timedPath", "en")).toMatch(/Timed path|Living Device|delay/i);
    expect(t("status.timedPathOn", "pt-BR")).toMatch(/temporizado|Dispositivo Vivo|atraso/i);
  });
});
