import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { labCoachDockAllowed } from "./labCoachPolicy";
import { t } from "./i18n";

const here = dirname(fileURLToPath(import.meta.url));
const app = readFileSync(join(here, "../editor/CircuitStudioApp.tsx"), "utf8");

describe("glossary + privacy + achievements tips", () => {
  it("keeps early dock calm", () => {
    expect(labCoachDockAllowed("sf.blink", 0)).toBe(false);
  });

  it("teaches glossary use, local privacy, mastery achievements", () => {
    expect(app).toMatch(/data-glossary/);
    expect(app).toMatch(/data-glossary-tip/);
    expect(app).toMatch(/data-privacy-note/);
    expect(app).toMatch(/data-privacy-tip/);
    expect(app).toMatch(/settings\.privacyTip/);
    expect(app).toMatch(/data-achievements-tip/);
    expect(app).toMatch(/settings\.achievementsTip/);
    expect(t("settings.privacyTip", "pt-BR")).not.toEqual(t("settings.privacyTip", "en"));
    expect(t("settings.achievementsTip", "pt-BR")).not.toEqual(t("settings.achievementsTip", "en"));
  });
});
