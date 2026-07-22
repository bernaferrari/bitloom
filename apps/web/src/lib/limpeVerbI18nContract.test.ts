import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { t } from "./i18n";
import { onboardStepCopy } from "./onboardCopy";

const here = dirname(fileURLToPath(import.meta.url));

describe("pt-BR avoids gamey Limpe for clear/complete", () => {
  it("uses Conclua/Derrote on spine tip, onboard next, coach surfaces", () => {
    expect(t("spine.tipBlurb", "pt-BR")).toMatch(/Conclua/);
    expect(t("spine.tipBlurb", "pt-BR")).not.toMatch(/Limpe/);
    expect(onboardStepCopy("next_mission", "pt-BR").blurb).toMatch(/Conclua/);
    expect(onboardStepCopy("next_mission", "pt-BR").blurb).not.toMatch(/Limpe/);
    expect(onboardStepCopy("place_or_seed", "pt-BR").blurb.toLowerCase()).not.toMatch(/\bseed\b/);
    const toast = readFileSync(join(here, "coachToastCopy.ts"), "utf8");
    const cta = readFileSync(join(here, "coachCta.ts"), "utf8");
    expect(toast).not.toMatch(/: "Limpe /);
    expect(cta).not.toMatch(/: "Limpe /);
    expect(cta).toMatch(/Derrote o chefe Gate-1/);
  });
});
