import { describe, expect, it } from "vitest";
import { coachToastCopy } from "./coachToastCopy";
import { t } from "./i18n";

const KEYS = [
  "Blank board",
  "Spine cleared — sandbox open",
  "Boss living — NAND policy",
  "Boss static finale",
  "Core lab — run the sum",
  "Run Core lab Sum 1..3",
  "Open Mission · boss static finale",
  "Mission rail holds your brief — predict Y before you test.",
  " · predict before run",
  "CPI defense pass — curriculum spine complete",
  "RV spine explained — Core lab next",
  "Single-cycle map pass — Next-PC next",
  "OR playground — place OR from Gates, wire A+B → Y",
] as const;

describe("coachToast high-vis spine/canvas/boss/core localized in pt-BR", () => {
  it("avoids bare Canvas/Espinha/Boss/Core lab/Quest/sandbox leftovers", () => {
    for (const k of KEYS) {
      const pt = coachToastCopy(k, "pt-BR");
      expect(pt, k).not.toMatch(/\bCanvas\b/);
      expect(pt, k).not.toMatch(/Espinha/i);
      expect(pt, k).not.toMatch(/\bBoss\b/);
      expect(pt, k).not.toMatch(/\bCore lab\b/);
      expect(pt, k).not.toMatch(/\bQuest\b/);
      expect(pt, k).not.toMatch(/single-cycle/i);
      expect(pt, k).not.toMatch(/\bfinale\b/i);
      expect(pt, k).not.toMatch(/\bsandbox\b/i);
      expect(pt, k).not.toMatch(/\bPlayground\b/);
      expect(pt, k).not.toMatch(/\bem Gates\b/);
    }
    expect(coachToastCopy("Blank board", "pt-BR")).toMatch(/placa|Dispositivo Vivo|branco/i);
    expect(coachToastCopy("Spine cleared — sandbox open", "pt-BR")).toMatch(
      /Eixo limpo|área livre/i,
    );
    expect(coachToastCopy(" · predict before run", "pt-BR")).toMatch(/preveja/i);
    expect(t("rail.freePlayTip", "pt-BR")).not.toMatch(/\bsandbox\b/i);
    expect(t("studio.sandboxFirstLightHint", "pt-BR")).not.toMatch(/\bSandbox\b/);
    expect(t("share.sandboxMode", "pt-BR")).toMatch(/área livre/i);
    expect(coachToastCopy("Core lab — run the sum", "en")).toMatch(/Core lab/i);
  });
});
