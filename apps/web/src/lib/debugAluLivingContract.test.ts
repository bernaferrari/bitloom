import { describe, expect, it } from "vitest";
import { t } from "./i18n";

describe("debugger + ALU coaches name Living Device", () => {
  it("debug tip/why and mux/adder coaches point at Living Device lamps", () => {
    expect(t("debug.title", "en")).toMatch(/Living Device|Debugger/i);
    expect(t("debug.tip", "en")).toMatch(/Living Device|Oscillation|MIT/i);
    expect(t("debug.tip", "pt-BR")).toMatch(/Dispositivo Vivo|Oscila|MIT/i);
    expect(t("debug.oscillation", "en")).toMatch(/Living Device|Oscillation|clock/i);
    expect(t("debug.watchEmpty", "en")).toMatch(/Living Device|Why|Star/i);
    expect(t("debug.whyValue", "en")).toMatch(/Living Device|Why/i);
    expect(t("debug.explainValue", "en")).toMatch(/Living Device|Explain/i);
    expect(t("debug.drivenHigh", "en")).toMatch(/Living Device|high|1/i);
    expect(t("debug.drivenLow", "en")).toMatch(/Living Device|low|0/i);
    expect(t("debug.unknownFloat", "en")).toMatch(/Living Device|float|X/i);
    expect(t("coach.muxDrop", "en")).toMatch(/Living Device|MUX|lane/i);
    expect(t("coach.muxSelect", "en")).toMatch(/Living Device|S=0|S=1/i);
    expect(t("coach.halfAdd", "en")).toMatch(/Living Device|Sum|Carry|XOR/i);
    expect(t("coach.fullAdd", "en")).toMatch(/Living Device|Sum|Cout|majority/i);
    expect(t("fail.row", "en")).toMatch(/Living Device|Row/i);
    expect(t("fail.structureFailed", "en")).toMatch(/Living Device|Structure|miss/i);
  });
});
