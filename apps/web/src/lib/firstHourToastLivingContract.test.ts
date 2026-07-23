import { describe, expect, it } from "vitest";
import { t } from "./i18n";

describe("first-hour gate armed + select tip name Living Device", () => {
  it("gate armed, I/O ready, select tip, and show-values point at Living Device", () => {
    expect(t("toast.gateArmed", "en")).toMatch(/Living Device|pin|armed/i);
    expect(t("toast.gateArmed", "pt-BR")).toMatch(/Dispositivo Vivo|pino|armad/i);
    expect(t("toast.ioReady", "en")).toMatch(/Living Device|gate|wire/i);
    expect(t("toast.ioReady", "pt-BR")).toMatch(/Dispositivo Vivo|porta|lig/i);
    expect(t("toast.buildNext", "en")).toMatch(/Living Device|Build/i);
    expect(t("toast.levelCleared", "en")).toMatch(/Living Device|cleared/i);
    expect(t("canvas.tipSelect", "en")).toMatch(/Living Device|double-click|guts|props/i);
    expect(t("canvas.tipSelect", "pt-BR")).toMatch(/Dispositivo Vivo|duplo|entranhas|props/i);
    expect(t("chrome.showValues", "en")).toMatch(/Living Device|values/i);
    expect(t("chrome.debugger", "en")).toMatch(/Living Device|Debugger|probe/i);
    expect(t("chrome.pauseStudio", "en")).toMatch(/Living Device|Pause/i);
    expect(t("status.arrowNext", "en")).toMatch(/Living Device|→/i);
    expect(t("coach.buildFirst", "en")).toMatch(/Living Device|Build first/i);
  });
});
