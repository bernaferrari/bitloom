import { describe, expect, it } from "vitest";
import { notTipForMission } from "./notTip";
import { coachToastCopy } from "./coachToastCopy";

describe("notTip decoder out + SR spark PT", () => {
  it("pri-enc tip avoids bare one-hot out", () => {
    const tip = notTipForMission("sf.pri-enc", "pt-BR")!;
    expect(tip.place.toLowerCase()).toMatch(/decodificador/);
    expect(tip.place.toLowerCase()).toMatch(/saída|one-hot/);
    expect(tip.place.toLowerCase()).not.toMatch(/one-hot out/);
    expect(tip.place).not.toMatch(/Decoder is one-hot out/i);
  });

  it("SR spark toast ports stay localized", () => {
    const sr = coachToastCopy(
      "SR spark — place two NORs cross-coupled (S/R in, Q/Qb out)",
      "pt-BR",
    );
    expect(sr).toMatch(/entrada/);
    expect(sr).toMatch(/saída/);
    expect(sr).not.toMatch(/S\/R in/);
    expect(coachToastCopy("Decoder lab — place 2×NOT + 4×AND for Y0..Y3 one-hot", "pt-BR")).toMatch(
      /decodificador/i,
    );
  });
});
