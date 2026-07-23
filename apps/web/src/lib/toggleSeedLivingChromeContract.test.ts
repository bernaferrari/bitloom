import { describe, expect, it } from "vitest";
import { t } from "./i18n";

describe("toggle step, desire, seed, and palette name Living Device", () => {
  it("middle coach step and seed restore point strangers at Living Device lamps", () => {
    expect(t("coach.stepToggle", "en")).toMatch(/Living Device|Toggle/i);
    expect(t("coach.stepToggle", "pt-BR")).toMatch(/Dispositivo Vivo|Altern/i);
    expect(t("coach.stepVin", "en")).toMatch(/Living Device|Vin/i);
    expect(t("mission.desireLabel", "en")).toMatch(/Living Device|Desire/i);
    expect(t("mission.desireLabel", "pt-BR")).toMatch(/Dispositivo Vivo|Desejo/i);
    expect(t("status.seedRestored", "en")).toMatch(/Living Device|seed|wire/i);
    expect(t("status.seedApplied", "en")).toMatch(/Living Device|lamp|seed/i);
    expect(t("status.seedRestored", "pt-BR")).toMatch(/Dispositivo Vivo|placa|fio/i);
    expect(t("status.connectedMsg", "en")).toMatch(/Living Device|Connected/i);
    expect(t("home.continue", "en")).toMatch(/Living Device|Continue/i);
    expect(t("mission.fillFirstRow", "en")).toMatch(/Living Device|bits|fail/i);
    expect(t("mission.fillNotes", "en")).toMatch(/Living Device|notes/i);
    expect(t("palette.search", "en")).toMatch(/Living Device|gates|chips/i);
    expect(t("palette.search", "pt-BR")).toMatch(/Dispositivo Vivo|portas|chips/i);
    // full MIT loop still coherent
    expect(t("coach.stepPredict", "en")).toMatch(/Living Device/i);
    expect(t("coach.stepTest", "en")).toMatch(/Living Device/i);
  });
});
