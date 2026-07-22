import { describe, expect, it } from "vitest";
import { blueprintCopy } from "./blueprintCopy";
import { notTipForMission } from "./notTip";

describe("mispredict / hold-set PT", () => {
  it("branch-pc prompt avoids bare mispredict loanword", () => {
    const bp = blueprintCopy("sf.branch-pc", "pt-BR", {
      prompt: "Name sources and a reason mispredict hurts CPI.",
      hint: "x",
    });
    expect(bp.prompt.toLowerCase()).toMatch(/predi[cç]|cpi|taken|tgt|pc\+4/);
    expect(bp.prompt.toLowerCase()).not.toMatch(/\bmispredict\b/);
  });

  it("jk prompt keeps technical hold/set with PT gloss", () => {
    const bp = blueprintCopy("sf.jk-ff", "pt-BR", {
      prompt: "Map J/K to hold/set/reset/toggle.",
      hint: "00 hold",
    });
    expect(bp.prompt.toLowerCase()).toMatch(/hold|set|reset|toggle|manter|setar|zerar|alternar/);
    // gloss present
    expect(bp.prompt.toLowerCase()).toMatch(/manter|setar|zerar|alternar/);
  });

  it("cpi notTip place avoids bare mispredict", () => {
    const tip = notTipForMission("sf.cpi-reflect", "pt-BR");
    if (tip?.place) {
      expect(tip.place.toLowerCase()).not.toMatch(/\bmispredict\b/);
      expect(tip.place.toLowerCase()).toMatch(/bolha|load-use|predi|cpi|pausa/);
    }
  });
});
