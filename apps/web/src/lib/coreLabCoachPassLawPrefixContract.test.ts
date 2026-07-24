import { describe, expect, it } from "vitest";
import { t } from "./i18n";

const KEYS = [
  "status.runCoreLabSum",
  "status.coreLabPassX5",
  "status.coreLabPassCpi",
  "status.coreLabHint",
  "status.coreLabPassPid",
  "status.pathChallengeTip",
  "status.contractFrameClearSuffix",
  "status.coachTabOpen",
  "status.clockTree",
  "status.clickPinStart",
  "status.checkFailingRow",
] as const;

describe("Core lab pass/hint and coach-tab tips lead with Law/Lei on Living Device", () => {
  it("EN Law: and PT Lei: for x5 program hold, coach instrument, and failing row", () => {
    for (const key of KEYS) {
      const en = t(key, "en");
      const pt = t(key, "pt-BR");
      expect(en, key).toMatch(/^Law:/);
      expect(pt, key).toMatch(/^Lei:/);
      expect(en + pt, key).toMatch(/Living Device|Dispositivo Vivo/);
    }
    expect(t("status.runCoreLabSum", "en")).toMatch(/x5=6|Core lab/i);
    expect(t("status.coreLabPassX5", "en")).toMatch(/held the program/i);
    expect(t("status.coachTabOpen", "en")).toMatch(/name the law, then Test/i);
    expect(t("status.pathChallengeTip", "en")).toMatch(/honesty check|demand/i);
    expect(t("status.coreLabHint", "pt-BR")).toMatch(/Lab central|Dispositivo Vivo|Soma/i);
    expect(t("status.checkFailingRow", "pt-BR")).toMatch(/Verifique|linha falhando/i);
    expect(t("status.coreLabPassX5", "pt-BR")).toMatch(/Lab central OK/i);
    expect(t("status.coreLabPassX5", "pt-BR")).not.toMatch(/\bPASS\b/);
    expect(t("status.clockTree", "pt-BR")).toMatch(/Árvore de clock|bordas/i);
  });
});
