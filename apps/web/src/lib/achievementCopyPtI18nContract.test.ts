import { describe, expect, it } from "vitest";
import { achievementCopy, achievementCopyCoverageIds } from "./achievementCopy";

describe("achievementCopy pt-BR avoids EN leftovers on stranger blurbs", () => {
  it("localizes half-adder/boss/spine/stalls phrasing", () => {
    const ids = achievementCopyCoverageIds();
    expect(ids.length).toBeGreaterThanOrEqual(30);
    const half = achievementCopy("half_adder", "pt-BR", { title: "x", blurb: "y" });
    expect(half.blurb).toMatch(/meio-somador/i);
    expect(half.blurb).not.toMatch(/half-adder/i);
    const boss = achievementCopy("gate1_clear", "pt-BR", { title: "x", blurb: "y" });
    expect(boss.blurb).toMatch(/chefe/i);
    expect(boss.blurb).not.toMatch(/\bboss\b/i);
    const spine = achievementCopy("rv_explain", "pt-BR", { title: "x", blurb: "y" });
    expect(spine.title + spine.blurb).toMatch(/eixo/i);
    expect(spine.title + spine.blurb).not.toMatch(/spine/i);
    const cpi = achievementCopy("cpi_sense", "pt-BR", { title: "x", blurb: "y" });
    expect(cpi.blurb).toMatch(/pausas|CPI/i);
    expect(cpi.blurb).not.toMatch(/\bstalls\b/i);
    const en = achievementCopy("half_adder", "en", {
      title: "Half",
      blurb: "Clear the half adder.",
    });
    expect(en.blurb).toMatch(/half adder/i);
  });
});
