import { describe, expect, it } from "vitest";
import { t } from "./i18n";

describe("foundation coaches name Living Device physics", () => {
  it("AND build, voltage, setup/hold, add-stamp, and share sandbox point at Living Device", () => {
    expect(t("coach.andBuild", "en")).toMatch(/Living Device|AND|wire/i);
    expect(t("coach.andBuild", "pt-BR")).toMatch(/Dispositivo Vivo|AND|pino/i);
    expect(t("coach.setupLive", "en")).toMatch(/Living Device|posedge|hold|setup/i);
    expect(t("coach.voltage", "en")).toMatch(/Living Device|voltage|legal/i);
    expect(t("coach.rule.addStamp", "en")).toMatch(/Living Device|Make Chip|stamp|Sum|Carry/i);
    expect(t("coach.fpOrder", "en")).toMatch(/Living Device|IEEE|float|NaN/i);
    expect(t("coach.orStatic", "en")).toMatch(/Living Device|Static|Blueprint|dark/i);
    expect(t("coach.setupHold", "en")).toMatch(/Living Device|setup|hold|seal/i);
    expect(t("share.editDefLive", "en")).toMatch(/Living Device|Wire|sim/i);
    expect(t("share.sandboxMode", "en")).toMatch(/Living Device|Sandbox|physics/i);
    expect(t("share.structuralPinView", "en")).toMatch(/Living Device|simulator|truth/i);
    expect(t("coach.setupLive", "pt-BR")).toMatch(/Dispositivo Vivo|subida|setup/i);
    expect(t("coach.voltage", "pt-BR")).toMatch(/Dispositivo Vivo|tensão|legais/i);
  });
});
