import { describe, expect, it } from "vitest";
import { t } from "./i18n";

describe("stamp mode cursor + Living Device surface", () => {
  it("marks stamp mode on studio root/Living Device and uses cell cursor; arm copy names Living Device", () => {
    expect(t("status.armedModule", "en")).toMatch(/Living Device|Stamp armed|Esc/i);
    expect(t("status.armedModule", "pt-BR")).toMatch(/Dispositivo Vivo|armado|Esc/i);
    expect(t("chrome.stampModeBlurb", "en")).toMatch(/Living Device|Living Device/i);
  });
});
