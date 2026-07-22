import { describe, expect, it } from "vitest";
import { buildKMapSnap, emptyKMap, paintAorB } from "./kmapCoach";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const dock = readFileSync(join(here, "../editor/LabCoachDock.tsx"), "utf8");

describe("kmap coach i18n", () => {
  it("pt-BR blurbs teach grouping → SOP", () => {
    const empty = buildKMapSnap(emptyKMap(), "pt-BR");
    expect(empty.blurb.toLowerCase()).toMatch(/vazio|y = 0|on-set|1s/);
    expect(empty.title).toMatch(/K-map|vars/);
    const ab = buildKMapSnap(paintAorB(), "pt-BR");
    expect(ab.sop.replace(/\s/g, "")).toMatch(/A\+B|B\+A/);
    expect(ab.blurb.toLowerCase()).toMatch(/clássico|classico|a \+ b|agrupar|kmap/);
    const en = buildKMapSnap(emptyKMap(), "en");
    expect(en.blurb).toMatch(/Empty map/i);
  });

  it("dock passes locale into kmap builder", () => {
    expect(dock).toContain("buildKMapSnap(kmapCells(), localeId())");
  });
});
