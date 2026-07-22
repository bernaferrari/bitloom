import { describe, expect, it } from "vitest";
import { placeWhatCopy, placeLabelsCopy } from "./placeTokenCopy";

describe("placeToken PT polish", () => {
  it("avoids bare English leftovers on common tokens", () => {
    expect(placeWhatCopy("Ring of three wired", "pt-BR")).toMatch(/Anel de três/i);
    expect(placeWhatCopy("Ring of three wired", "pt-BR")).not.toMatch(/Ring of three/i);
    expect(placeWhatCopy("Shift chain D→r0→r1 wired", "pt-BR")).toMatch(/deslocamento/i);
    expect(placeWhatCopy("Shift chain D→r0→r1 wired", "pt-BR")).not.toMatch(/Shift chain/i);
    expect(placeWhatCopy("Timed inverter wired", "pt-BR")).toMatch(/atraso|inversor/i);
    expect(placeWhatCopy("Timed inverter wired", "pt-BR")).not.toMatch(/Timed inverter/i);
    expect(placeWhatCopy("Textbook full-adder assembled", "pt-BR")).toMatch(/clássico|classico/i);
    expect(placeWhatCopy("Textbook full-adder assembled", "pt-BR")).not.toMatch(/textbook/i);
    expect(placeWhatCopy("REGISTER hold wired", "pt-BR")).toMatch(/retenção|retencao|hold/i);
    expect(placeWhatCopy("Bridge wired A→NOT→Y", "pt-BR")).toMatch(/Ponte ligada/);
    expect(placeLabelsCopy("A/B and Sum/Carry", "pt-BR")).toMatch(/Soma/);
  });
});
