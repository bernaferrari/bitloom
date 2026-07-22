import { describe, expect, it } from "vitest";
import { blueprintCopy } from "./blueprintCopy";

describe("branch-pc predicao PT prose", () => {
  it("uses natural PT for prediction pain and pause", () => {
    const bp = blueprintCopy("sf.branch-pc", "pt-BR", {
      prompt: "Name sources and why mispredict hurts CPI.",
      hint: "TAKEN; flush/stall raises CPI.",
    });
    expect(bp.prompt.toLowerCase()).toMatch(/predi[cç]|d[oó]i no cpi|cpi/);
    expect(bp.prompt.toLowerCase()).not.toMatch(/\bmispredict\b|\bdoer\b/);
    expect(bp.hint?.toLowerCase() ?? "").toMatch(/pausa|flush|cpi|tomado/);
    expect(bp.hint?.toLowerCase() ?? "").not.toMatch(/flush\/stall/);
  });
});
