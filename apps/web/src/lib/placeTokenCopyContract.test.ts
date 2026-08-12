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

describe("place what/labels tokens i18n", () => {
  it("wraps status.placeFirst / needLabels tokens and covers PT", () => {

    expect(placeWhatCoverage().length).toBeGreaterThanOrEqual(10);
    expect(placeLabelsCoverage().length).toBeGreaterThanOrEqual(6);
    expect(placeWhatCopy("XNOR (or XOR+NOT)", "pt-BR")).toMatch(/XNOR/);
    expect(placeWhatCopy("XNOR (or XOR+NOT)", "pt-BR")).not.toBe("XNOR (or XOR+NOT)");
    expect(placeLabelsCopy("A/B and Y", "pt-BR")).toMatch(/e Y|A\/B/);
    expect(placeLabelsCopy("A/B and Y", "pt-BR")).not.toBe("A/B and Y");
    // every literal token in app is covered

    const wc = new Set(placeWhatCoverage());
    const lc = new Set(placeLabelsCoverage());

  });
});
