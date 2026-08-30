import { describe, expect, it } from "vitest";
import { t } from "./i18n";

const KEYS = [
  "coach.nextBeat",
  "coach.nextDemo",
  "coach.nextPhase",
  "coach.nextCase",
  "coach.nextInst",
  "coach.nextPrompt",
  "coach.nextSel",
  "coach.nextOp",
  "coach.seed100",
  "coach.force11",
  "coach.demoRise",
  "coach.demoShift",
  "coach.proveS0",
  "coach.legalWalk",
  "coach.accessNext",
  "coach.forceTaken",
  "coach.forceMulti",
] as const;

describe("coach demo/next CTAs anchor Living Device (Steam stranger chrome)", () => {
  it("next/demo/seed/force dock buttons name the Living Device EN+pt-BR", () => {
    for (const key of KEYS) {
      expect(t(key, "en"), key).toMatch(/Living Device/i);
      expect(t(key, "pt-BR"), key).toMatch(/Dispositivo Vivo/i);
    }
    // existing honesty contracts still hold
    expect(t("coach.nextDemo", "en")).toMatch(/demo/i);
    expect(t("coach.nextDemo", "pt-BR")).toMatch(/exemplo/i);
    expect(t("coach.nextDemo", "pt-BR")).not.toMatch(/\bDemo\b|\bdemo\b/);
    expect(t("coach.nextBeat", "pt-BR")).toMatch(/passo/i);
    expect(t("coach.nextBeat", "pt-BR")).not.toMatch(/batimento/i);
    expect(t("coach.beat", "en")).toMatch(/Beat/i);
    expect(t("coach.proveS0", "pt-BR")).toMatch(/Prove S=0/);
    expect(t("coach.forceTaken", "pt-BR")).toMatch(/tomado/i);
    expect(t("coach.forceTaken", "pt-BR")).not.toMatch(/\btaken\b/i);
    expect(t("coach.nextBeat", "en").length).toBeLessThan(40);
  });
});
