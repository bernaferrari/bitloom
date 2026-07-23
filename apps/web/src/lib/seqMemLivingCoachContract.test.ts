import { describe, expect, it } from "vitest";
import { t } from "./i18n";

describe("sequential/memory coaches name Living Device lamps", () => {
  it("counter, shift, gray, UART, ring, FSM, JK, ROM end on Living Device", () => {
    expect(t("coach.counter", "en")).toMatch(/Living Device|Stamp|Q/i);
    expect(t("coach.counter", "en")).not.toMatch(/don$/i);
    expect(t("coach.counter", "pt-BR")).toMatch(/Dispositivo Vivo|Carimb|Q/i);
    expect(t("coach.shiftReg", "en")).toMatch(/Living Device|register|CLK/i);
    expect(t("coach.gray2", "en")).toMatch(/Living Device|Gray|one bit/i);
    expect(t("coach.uartShift", "en")).toMatch(/Living Device|UART|shift/i);
    expect(t("coach.ring3", "en")).toMatch(/Living Device|one-hot|lamp/i);
    expect(t("coach.fsmToggle", "en")).toMatch(/Living Device|XOR|hold/i);
    expect(t("coach.jkFf", "en")).toMatch(/Living Device|JK|toggle|hold/i);
    expect(t("coach.romLut", "en")).toMatch(/Living Device|ROM|address/i);
    expect(t("coach.romLut", "en")).not.toMatch(/don$/i);
    expect(t("coach.shift2", "en")).toMatch(/Living Device|S=0|S=1/i);
    expect(t("coach.fsmDoor", "en")).toMatch(/Living Device|state|sequence/i);
    expect(t("coach.shiftReg", "pt-BR")).toMatch(/Dispositivo Vivo|registr/i);
    expect(t("coach.ring3", "pt-BR")).toMatch(/Dispositivo Vivo|lâmpada|one-hot|token/i);
  });
});
