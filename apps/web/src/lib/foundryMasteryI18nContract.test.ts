
import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { MASTERY_DIMS, DOMAINS } from "./foundryCurriculum";
import {
  masteryDimCopy,
  domainCopy,
  masteryDimCoverageIds,
  domainCoverageIds,
} from "./foundryCopy";

const here = dirname(fileURLToPath(import.meta.url));
const app = readFileSync(join(here, "../editor/CircuitStudioApp.tsx"), "utf8");

describe("foundry mastery dims + domains i18n", () => {
  it("covers MIT mastery dims and Gate-1 domains", () => {
    expect(masteryDimCoverageIds().sort()).toEqual(MASTERY_DIMS.map((d) => d.id).sort());
    for (const d of MASTERY_DIMS) {
      const pt = masteryDimCopy(d.id, "pt-BR", d);
      expect(pt.title).not.toBe(d.title);
      expect(pt.blurb.length).toBeGreaterThan(10);
    }
    const cov = new Set(domainCoverageIds());
    for (const d of DOMAINS.filter((x) => x.gate === 1 || x.gate === 2)) {
      expect(cov.has(d.id), d.id).toBe(true);
      expect(domainCopy(d.id, "pt-BR", d).title.length).toBeGreaterThan(3);
    }
    expect(app).toMatch(/masteryDimCopy\(/);
    expect(masteryDimCopy("predict", "pt-BR", { title: "Predict", blurb: "x" }).title).toMatch(/Prever/);
  });
});
