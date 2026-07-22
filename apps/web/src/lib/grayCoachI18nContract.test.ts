import { describe, expect, it } from "vitest";
import { buildGraySnap } from "./grayCoach";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const dock = readFileSync(join(here, "../editor/LabCoachDock.tsx"), "utf8");

describe("gray coach i18n", () => {
  it("pt-BR walk blurbs teach one-bit transitions", () => {
    const start = buildGraySnap({ width: 2, index: 0, locale: "pt-BR" });
    expect(start.title).toMatch(/Gray|bit/i);
    expect(start.blurb.toLowerCase()).toMatch(/início|inicio|círculo|circulo|flip|start/);
    const step = buildGraySnap({ width: 2, index: 1, locale: "pt-BR" });
    expect(step.singleBit).toBe(true);
    expect(step.blurb.toLowerCase()).toMatch(/passo|bit|virou|flip/);
    const en = buildGraySnap({ width: 2, index: 0, locale: "en" });
    expect(en.blurb).toMatch(/Start|Walk|Gray/i);
  });

  it("dock passes locale into gray builder", () => {
    expect(dock).toContain(
      "buildGraySnap({ width: 2, index: grayIndex(), locale: localeId() })",
    );
  });
});
