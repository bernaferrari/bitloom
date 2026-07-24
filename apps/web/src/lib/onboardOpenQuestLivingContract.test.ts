import { describe, expect, it } from "vitest";
import { ONBOARD_STEPS } from "./onboardingChecklist";
import { onboardStepCopy } from "./onboardCopy";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "../../../..");

describe("onboard open_quest teaches MIT beat + Living Device", () => {
  it("EN title is Open Mission; blurb names MIT loop and Living Device", () => {
    const step = ONBOARD_STEPS.find((s) => s.id === "open_quest")!;
    expect(step.title).toBe("Open Mission");
    expect(step.blurb).toMatch(/Mission rail|MIT|Predict|Test/i);
    expect(step.blurb).toMatch(/Living Device/i);
    expect(step.blurb).not.toMatch(/only the right rail/i);
    const pt = onboardStepCopy("open_quest", "pt-BR", step);
    expect(pt.title).toMatch(/Abrir Missão/i);
    expect(pt.blurb).toMatch(/Missão|MIT|Prever|Testar/i);
    expect(pt.blurb).toMatch(/Dispositivo Vivo/i);
  });

  it("store trailer frames Demand Dial as optional", () => {
    const en = readFileSync(join(root, "apps/desktop/steam/STORE_PAGE.md"), "utf8");
    expect(en).toMatch(/Optional Demand Dial/i);
    expect(en).not.toMatch(/Demand Dial climbs/);
    const ptStore = readFileSync(join(root, "apps/desktop/steam/STORE_PAGE.pt-BR.md"), "utf8");
    expect(ptStore).toMatch(/opcional do seletor de demanda|Pressão opcional/i);
    expect(ptStore).not.toMatch(/Seletor de demanda sobe;/);
  });
});
