import { describe, expect, it } from "vitest";
import { onboardStepCopy, onboardStepCoverageIds } from "./onboardCopy";
import { localizePrimaryNextDetail } from "./primaryNextCopy";
import { t } from "./i18n";

describe("onboard + beat PT uses Missão/passo not Quest/batimento", () => {
  it("onboard checklist chrome", () => {
    const open = onboardStepCopy("open_quest", "pt-BR", { title: "Open Quest", blurb: "x" });
    expect(open.title).toMatch(/Abrir Missão/i);
    expect(open.title).not.toMatch(/Quest/i);
    const pred = onboardStepCopy("predict", "pt-BR", { title: "Predict first", blurb: "x" });
    expect(pred.blurb).toMatch(/trave-e-verifique|Trave Y/i);
    expect(pred.blurb).not.toMatch(/commit-then-verify/i);
    const next = onboardStepCopy("next_mission", "pt-BR", { title: "Advance", blurb: "x" });
    expect(next.blurb).toMatch(/passo/i);
    expect(next.blurb).not.toMatch(/\bbeat\b/i);
    expect(onboardStepCoverageIds()).toContain("open_quest");
  });

  it("primaryNext + coach beat labels", () => {
    expect(
      localizePrimaryNextDetail("Clear this beat, then take the next capsule.", "pt-BR"),
    ).toMatch(/passo/i);
    expect(
      localizePrimaryNextDetail("Clear this beat, then take the next capsule.", "pt-BR"),
    ).not.toMatch(/batimento/i);
    expect(t("coach.beat", "pt-BR")).toMatch(/^Passo$/i);
    expect(t("coach.nextBeat", "pt-BR")).toMatch(/passo/i);
    expect(t("coach.beat", "pt-BR")).not.toMatch(/batimento/i);
    expect(t("coach.beat", "en")).toMatch(/Beat/i);
  });
});
