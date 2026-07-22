
import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { coachCtaLabel } from "./coachCta";

const here = dirname(fileURLToPath(import.meta.url));
const app = readFileSync(join(here, "../editor/CircuitStudioApp.tsx"), "utf8");
const coach = readFileSync(join(here, "./coachCta.ts"), "utf8");
const panel = readFileSync(join(here, "../editor/MissionPanel.tsx"), "utf8");

describe("coach CTA + mission chrome i18n", () => {
  it("uses coachCtaLabel helper instead of nested English ternary", () => {
    expect(app).toMatch(/coachCtaLabel\(activeMission\(\)!\.id, localeId\(\)\)/);
    expect(app).not.toMatch(/Build first light · lock Y=1/);
    expect(coach).toMatch(/Build first light · lock Y=1/);
    expect(coachCtaLabel("sf.blink", "en")).toMatch(/first light/i);
    expect(coachCtaLabel("sf.blink", "pt-BR")).toMatch(/primeira luz|Monte/i);
    expect(coachCtaLabel("sf.and", "pt-BR")).toMatch(/AND/i);
    expect(panel).toMatch(/mission\.ownership/);
    expect(panel).toMatch(/mission\.lockPredict/);
  });
});
