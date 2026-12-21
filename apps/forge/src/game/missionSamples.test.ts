import { it, expect } from "vitest";
import { LEVELS, levelById } from "./levels";
import { missionSamples } from "./missionSamples";
import { missionCode } from "./machineCampaign";
import { targetOf, imageOf } from "./pixelImage";
it("uses the same mission number in every chapter, including CPU and GPU", () => {
  expect(missionCode("alu8")).toBe("09.02");
  expect(missionCode("circle")).toBe("13.03");
  expect(missionCode("render")).toBe("13.06");
  expect(new Set(LEVELS.map((l) => missionCode(l.id))).size).toBe(LEVELS.length);
});
it("builds a preview for every mission with the real test cases", () => {
  for (const l of LEVELS) {
    if (l.picture || l.frame) {
      expect(targetOf(l)).toHaveLength(256);
      continue;
    }
    const rows = missionSamples(l);
    expect(rows.length, l.id).toBeGreaterThan(0);
    for (const sample of rows) expect(sample.output, l.id).not.toMatch(/undefined|NaN/);
  }
  expect(missionSamples(levelById("alu8")!)[1]).toEqual({ input: "A=5 B=3 FN=0", output: "Y=8" });
});
it("places measured pixels at the matching coordinates even in non-raster order", () => {
  const img = imageOf(
    [{ inputs: { X: 2, Y: 6 }, got: { C: 4 }, expected: { C: 7 }, pass: false }],
    "C",
    "got",
  );
  expect(img[98]).toBe(4);
  expect(img[38]).toBeNull();
});
