import { describe, expect, it } from "vitest";
import { missionCheckMessageCopy } from "./missionCheckCopy";

describe("missionCheck decoder/GT/code ROM PT labels", () => {
  it("uses Decodificador / Comparador GT / ROM de código", () => {
    const dec = missionCheckMessageCopy(
      "2-to-4 decoder needs 2×NOT + 4×AND (one-hot Y0..Y3)",
      "pt-BR",
    );
    expect(dec).toMatch(/Decodificador/i);
    expect(dec).not.toMatch(/^Decoder /);
    const gt = missionCheckMessageCopy("GT needs NOT+AND: Y = A AND NOT B", "pt-BR");
    expect(gt).toMatch(/Comparador GT/i);
    const rom = missionCheckMessageCopy(
      "Place a Code ROM (or XOR) implementing Y = A ⊕ B",
      "pt-BR",
    );
    expect(rom.toLowerCase()).toMatch(/rom de código/);
    expect(rom).not.toMatch(/Code ROM/);
    const code = missionCheckMessageCopy(
      "Place a Code block and wire A,B → block → Y",
      "pt-BR",
    );
    expect(code.toLowerCase()).toMatch(/bloco de código|bloco code/);
    // EN identity
    expect(
      missionCheckMessageCopy("2-to-4 decoder needs 2×NOT + 4×AND (one-hot Y0..Y3)", "en"),
    ).toMatch(/decoder/i);
  });
});
