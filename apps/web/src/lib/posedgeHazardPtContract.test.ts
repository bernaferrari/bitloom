import { describe, expect, it } from "vitest";
import { t } from "./i18n";
import { coachToastCopy } from "./coachToastCopy";
import { scaffoldHintCopy } from "./missionCopy";
import { blueprintCopy } from "./blueprintCopy";

describe("posedge/hazard PT uses borda de subida and risco", () => {
  it("coach ring3 + regHold", () => {
    expect(t("coach.ring3", "pt-BR")).toMatch(/borda de subida/i);
    expect(t("coach.ring3", "pt-BR")).not.toMatch(/\bposedge\b/i);
    expect(t("coach.regHold", "pt-BR")).toMatch(/subida|0→1/i);
    expect(t("coach.regHold", "pt-BR")).not.toMatch(/\bposedge\b/i);
    expect(t("coach.ring3", "en")).toMatch(/posedge|one-hot/i);
  });

  it("static OR hazard toast + ring hint + path-synth blueprint", () => {
    expect(coachToastCopy("Static OR hazard transfer pass", "pt-BR")).toMatch(/risco/i);
    expect(coachToastCopy("Static OR hazard transfer pass", "pt-BR")).not.toMatch(/\bhazard\b/i);
    const ring = scaffoldHintCopy(
      "sf.ring3",
      "pt-BR",
      "One-hot token: three regs on each posedge.",
    );
    expect(ring.toLowerCase()).toMatch(/borda de subida|one-hot/);
    expect(ring.toLowerCase()).not.toMatch(/\bposedge\b/);
    const bp = blueprintCopy("sf.path-synth", "pt-BR", {
      prompt: "Name a hazard and a fix.",
      hint: "x",
    });
    expect(bp.prompt.toLowerCase()).toMatch(/risco/);
    expect(bp.prompt.toLowerCase()).not.toMatch(/\bhazard\b/);
  });
});
