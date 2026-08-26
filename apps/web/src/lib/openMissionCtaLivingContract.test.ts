import { describe, expect, it } from "vitest";
import { t } from "./i18n";
import { localizePrimaryNextLabel } from "./primaryNextCopy";
import { ONBOARD_STEPS } from "./onboardingChecklist";
import { primaryNextAction } from "./labCoachPolicy";

describe("product CTAs say Open Mission not Open Quest calque", () => {
  it("EN/pt-BR coach locks + onboard + policy name Mission + Living Device", () => {
    for (const k of [
      "cta.openQuestHint",
      "cta.openQuestLock",
      "fail.openQuestLock",
      "stuck.openQuest",
    ] as const) {
      expect(t(k, "en"), k).toMatch(/Open Mission|Living Device/i);
      expect(t(k, "en"), k).not.toMatch(/Open Quest/i);
      expect(t(k, "pt-BR"), k).toMatch(/Missão|Dispositivo Vivo/i);
      expect(t(k, "pt-BR"), k).not.toMatch(/\bQuest\b/i);
    }
    const openQuest = ONBOARD_STEPS.find((step) => step.id === "open_quest");
    expect(openQuest?.title).toBe("Open Mission");
    expect(openQuest?.blurb).toMatch(/Mission rail|MIT/i);
    expect(openQuest?.title).not.toBe("Open Quest");
    const next = primaryNextAction({ onboardDone: [] });
    expect(next?.label).toBe("Open Mission");
    expect(next?.label).not.toBe("Open Quest");
    expect(localizePrimaryNextLabel("Open Mission", "pt-BR")).toMatch(/Abrir Missão/i);
    expect(localizePrimaryNextLabel("Open Quest", "pt-BR")).toMatch(/Abrir Missão/i);
  });
});
