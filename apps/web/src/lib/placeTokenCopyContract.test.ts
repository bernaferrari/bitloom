import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import {
  placeLabelsCopy,
  placeLabelsCoverage,
  placeWhatCopy,
  placeWhatCoverage,
} from "./placeTokenCopy";

const here = dirname(fileURLToPath(import.meta.url));
const app = readFileSync(join(here, "../editor/CircuitStudioApp.tsx"), "utf8");

describe("place what/labels tokens i18n", () => {
  it("wraps status.placeFirst / needLabels tokens and covers PT", () => {
    expect(app).toMatch(/placeWhatCopy\(/);
    expect(app).toMatch(/placeLabelsCopy\(/);
    expect(app).not.toMatch(/replace\("\{what\}",\s*["']AND["']\)/);
    expect(placeWhatCoverage().length).toBeGreaterThanOrEqual(10);
    expect(placeLabelsCoverage().length).toBeGreaterThanOrEqual(6);
    expect(placeWhatCopy("XNOR (or XOR+NOT)", "pt-BR")).toMatch(/XNOR/);
    expect(placeWhatCopy("XNOR (or XOR+NOT)", "pt-BR")).not.toBe("XNOR (or XOR+NOT)");
    expect(placeLabelsCopy("A/B and Y", "pt-BR")).toMatch(/e Y|A\/B/);
    expect(placeLabelsCopy("A/B and Y", "pt-BR")).not.toBe("A/B and Y");
    // every literal token in app is covered
    const whats = [...app.matchAll(/placeWhatCopy\((["'])([^"']+)\1/g)].map((m) => m[2]);
    const labels = [...app.matchAll(/placeLabelsCopy\((["'])([^"']+)\1/g)].map((m) => m[2]);
    const wc = new Set(placeWhatCoverage());
    const lc = new Set(placeLabelsCoverage());
    for (const w of whats) {
      if (!w) continue;
      expect(wc.has(w), w).toBe(true);
    }
    for (const l of labels) {
      if (!l) continue;
      expect(lc.has(l), l).toBe(true);
    }
  });
});
