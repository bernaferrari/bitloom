import { describe, expect, it } from "vitest";
import { t } from "./i18n";

describe("shared spine + coach model chrome name Living Device", () => {
  it("home spine and model-answer dock point at Living Device organism", () => {
    expect(t("home.sharedSpine", "en")).toMatch(/Living Device/i);
    expect(t("home.sharedSpine", "en").toLowerCase()).toMatch(/boolean spine|cmos|organism|certif/);
    expect(t("home.sharedSpine", "pt-BR")).toMatch(/Dispositivo Vivo/i);
    expect(t("coach.modelAnswer", "en")).toMatch(/Living Device/i);
    expect(t("coach.revealModel", "en")).toMatch(/Living Device/i);
    expect(t("coach.hideModel", "en")).toMatch(/Living Device/i);
    expect(t("settings.supportOpen", "en")).toMatch(/Living Device/i);
    expect(t("coach.capturedQ", "en")).toMatch(/Living Device/i);
    expect(t("coach.rfHold", "en")).toMatch(/Living Device/i);
    expect(t("coach.modelAnswer", "pt-BR")).toMatch(/Dispositivo Vivo/i);
    expect(t("settings.supportOpen", "pt-BR")).toMatch(/Dispositivo Vivo/i);
  });
});
