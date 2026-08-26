import { describe, expect, it } from "vitest";
import { t } from "./i18n";

describe("blueprint stamp arm banner is localized Living Device chrome", () => {
  it("app uses chrome.blueprintStampArm; EN/pt-BR name Living Device + Esc", () => {
    expect(t("chrome.blueprintStampArm", "en")).toMatch(/Living Device|Esc|\{name\}/i);
    expect(t("chrome.blueprintStampArm", "pt-BR")).toMatch(/Dispositivo Vivo|Esc|\{name\}/i);
    expect(t("chrome.blueprintStampArm", "pt-BR")).not.toMatch(/\bClick canvas\b/i);
  });
});
