import { describe, expect, it } from "vitest";
import { buildEdgeSnap } from "./edgeCoach";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const dock = readFileSync(join(here, "../editor/LabCoachDock.tsx"), "utf8");

describe("edge coach i18n", () => {
  it("pt-BR blurbs teach Mealy rise pulse", () => {
    const rise = buildEdgeSnap({ a: 1, q: 0, locale: "pt-BR" });
    expect(rise.y).toBe(1);
    expect(rise.title).toMatch(/borda|subida|Rising|pulse/i);
    expect(rise.blurb.toLowerCase()).toMatch(/subida|capturada|pulso|q/);
    const held = buildEdgeSnap({ a: 1, q: 1, locale: "pt-BR" });
    expect(held.y).toBe(0);
    expect(held.blurb.toLowerCase()).toMatch(/alto|borda|y=0|novo/);
    const en = buildEdgeSnap({ a: 0, q: 0, locale: "en" });
    expect(en.blurb).toMatch(/Both low|quiet|Raise A/i);
  });

  it("dock passes locale into edge builder", () => {
    expect(dock).toContain(
      "buildEdgeSnap({ a: edgeA(), q: edgeQ(), lastOp: edgeLast(), locale: localeId() })",
    );
  });
});
