import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { labCoachDockAllowed } from "./labCoachPolicy";

const here = dirname(fileURLToPath(import.meta.url));
const core = readFileSync(join(here, "../editor/CoreLabPanel.tsx"), "utf8");
const cmos = readFileSync(join(here, "../editor/CmosForgePanel.tsx"), "utf8");

describe("core lab + cmos forge tips", () => {
  it("keeps early dock calm and fixes core locale", () => {
    expect(labCoachDockAllowed("sf.blink", 0)).toBe(false);
    expect(core).not.toMatch(/const localeId = \(\) => localeId\(\)/);
    expect(core).toMatch(/configuredLocale/);
  });

  it("teaches RUN honesty and complementary CMOS", () => {
    expect(core).toMatch(/data-core-lab/);
    expect(core).toMatch(/data-core-tip/);
    expect(core).toMatch(/core\.runTip/);
    expect(core).toMatch(/data-core-tip/);
    expect(cmos).toMatch(/data-cmos-forge/);
    expect(cmos).toMatch(/data-cmos-forge-tip/);
    expect(cmos).toMatch(/cmos\.forgeTip/);
    expect(cmos).toMatch(/data-cmos-forge-tip/);
  });
});
