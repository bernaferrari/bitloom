import { describe, expect, it } from "vitest";
import { t } from "./i18n";

describe("high-traffic status chrome names Living Device", () => {
  it("ready/select/delete/wires/stamp/focus are not bare stubs", () => {
    expect(t("status.ready", "en")).toMatch(/Living Device/i);
    expect(t("status.ready", "pt-BR")).toMatch(/Dispositivo Vivo/i);
    expect(t("status.selected", "en")).toMatch(/Living Device/i);
    expect(t("status.deleted", "en")).toMatch(/Living Device/i);
    expect(t("status.wiresN", "en")).toMatch(/Living Device/i);
    expect(t("status.stampWidth", "en")).toMatch(/Living Device|Make Chip/i);
    expect(t("status.ghostKicker", "en")).toMatch(/Living Device/i);
    expect(t("status.chainWidth", "en")).toMatch(/Living Device/i);
    expect(t("status.focusOn", "en")).toMatch(/Living Device/i);
    expect(t("status.focusFull", "en")).toMatch(/Living Device/i);
    expect(t("status.focusAuto", "en")).toMatch(/Living Device/i);
    expect(t("status.selected", "pt-BR")).toMatch(/Dispositivo Vivo/i);
    expect(t("status.stampWidth", "pt-BR")).toMatch(/Dispositivo Vivo|Make Chip/i);
    // toolbar chrome still names Living Device
    expect(t("chrome.undo", "en")).toMatch(/Undo.*Living Device|Living Device/i);
    expect(t("chrome.home", "en")).toMatch(/Home.*Living Device|Living Device/i);
  });
});
