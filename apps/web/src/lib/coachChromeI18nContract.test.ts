
import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { coachTitleLabel, coachCtaLabel } from "./coachCta";
import { t, setLocale } from "./i18n";

const here = dirname(fileURLToPath(import.meta.url));
const app = readFileSync(join(here, "../editor/CircuitStudioApp.tsx"), "utf8");
const coach = readFileSync(join(here, "./coachCta.ts"), "utf8");

describe("first-hour coach chrome i18n", () => {
  it("titles and steps are localized helpers", () => {
    expect(app).toMatch(/coachTitleLabel\(activeMission\(\)!\.id, localeId\(\)\)/);
    expect(app).toMatch(/t\("coach\.stepPredict", localeId\(\)\)/);
    expect(app).toMatch(/t\("coach\.clickToPlace", localeId\(\)\)/);
    expect(app).not.toMatch(/Place NOT and light the LED/);
    expect(coach).toMatch(/Place NOT and light the LED/);
    expect(coachTitleLabel("sf.blink", "pt-BR")).toMatch(/NOT|LED|Coloque/i);
    expect(coachCtaLabel("sf.blink", "pt-BR")).toMatch(/Monte|luz/i);
    setLocale("pt-BR");
    expect(t("coach.stepTest")).toMatch(/Testar|estrutura/i);
  });
});
