import { describe, expect, it } from "vitest";
import { buildFpSnap } from "./fpCoach";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const dock = readFileSync(join(here, "../editor/LabCoachDock.tsx"), "utf8");

describe("fp coach i18n", () => {
  it("pt-BR cases teach IEEE vs bit-order pitfalls", () => {
    const neg = buildFpSnap("neg_vs_pos", "pt-BR");
    expect(neg.title).toMatch(/IEEE|campos|fields/i);
    expect(neg.blurb.toLowerCase()).toMatch(/ieee|negativ|bit|\+1|−1|-1/);
    expect(neg.pitfall.toLowerCase()).toMatch(/armadilha|pitfall|ieee|int/);
    const nan = buildFpSnap("nan", "pt-BR");
    expect(nan.blurb.toLowerCase()).toMatch(/nan|unordered|falso|false/);
    const en = buildFpSnap("inf", "en");
    expect(en.blurb).toMatch(/Inf:|\+∞|finites/i);
  });

  it("dock passes locale into fp builder", () => {
    expect(dock).toContain("buildFpSnap(fpCaseId(), localeId())");
  });
});
