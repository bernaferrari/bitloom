
import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { SCALE_LADDER } from "./scaleLadder";
import {
  scaleRungCopy,
  scaleMaturityCopy,
  scaleProgressLabelCopy,
  scaleRungCoverageIds,
} from "./scaleCopy";

const here = dirname(fileURLToPath(import.meta.url));
const home = readFileSync(join(here, "../pages/HomePage.tsx"), "utf8");
const mp = readFileSync(join(here, "../editor/MissionPanel.tsx"), "utf8");

describe("scale ladder i18n", () => {
  it("covers Device→Cluster rungs and wires home/mission chips", () => {
    const cov = new Set(scaleRungCoverageIds());
    expect(SCALE_LADDER.map((r) => r.id).sort()).toEqual([...cov].sort());
    for (const r of SCALE_LADDER) {
      const pt = scaleRungCopy(r.id, "pt-BR", r);
      expect(pt.title.length).toBeGreaterThan(2);
      expect(pt.fantasy.length).toBeGreaterThan(10);
      expect(scaleProgressLabelCopy(r, "pt-BR")).toMatch(new RegExp(String(r.order)));
      expect(scaleRungCopy(r.id, "pt-BR", r).fantasy).not.toBe(r.fantasy);
    }
    expect(scaleMaturityCopy("playable", "pt-BR")).toMatch(/jogável/);
    expect(home).toMatch(/scaleRungCopy|scaleProgressLabelCopy/);
    expect(home).toMatch(/scaleMaturityCopy/);
    expect(mp).toMatch(/scaleProgressLabelCopy/);
  });
});
