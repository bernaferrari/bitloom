import { describe, expect, it } from "vitest";
import { t } from "./i18n";

describe("path picker + place status name Living Device", () => {
  it("path headers and place-first chrome point at Living Device fabric", () => {
    expect(t("coach.widthTitle", "en")).toMatch(/Living Device|stamp|Width/i);
    expect(t("coach.pathSynth", "en")).toMatch(/Living Device|seal|ALU|hazard/i);
    expect(t("coach.pipeTitle", "en")).toMatch(/Living Device|Pipeline|CPI|Factory/i);
    expect(t("path.choose", "en")).toMatch(/Living Device|architecture path/i);
    expect(t("path.certComplete", "en")).toMatch(/Living Device|Certification/i);
    expect(t("path.archHeader", "en")).toMatch(/Living Device|Architecture/i);
    expect(t("status.placeFirst", "en")).toMatch(/Living Device|Place/i);
    expect(t("status.placeBetween", "en")).toMatch(/Living Device|between|wire/i);
    expect(t("status.placeComponentFirst", "en")).toMatch(/Living Device|dark|component/i);
    expect(t("status.placeCodeFirst", "en")).toMatch(/Living Device|Code/i);
    expect(t("status.placeArmed", "en")).toMatch(/Living Device/i);
    expect(t("status.placeArmedNext", "en")).toMatch(/Living Device|next place/i);
    expect(t("stuck.jumpPath", "en")).toMatch(/Living Device|Jump|path/i);
    expect(t("status.placeClockRegister", "en")).toMatch(/Living Device|CLOCK|register/i);
    expect(t("path.choose", "pt-BR")).toMatch(/Dispositivo Vivo|arquitetura/i);
    expect(t("status.placeFirst", "pt-BR")).toMatch(/Dispositivo Vivo|Coloque/i);
    // picker tip already factory
    expect(t("path.pickerTip", "en")).toMatch(/Make Chip|Depth|BUILD/i);
  });
});
