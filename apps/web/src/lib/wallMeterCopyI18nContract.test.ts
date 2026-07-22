import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { emptyFoundryFloor, wallBudgetMeter } from "./foundryFloor";
import { localizeJobTitle, localizeWallMeter } from "./wallMeterCopy";
import { t } from "./i18n";

const here = dirname(fileURLToPath(import.meta.url));

describe("wall meter copy i18n", () => {
  it("localizes chips stamp blurb and job title for pt-BR", () => {
    const raw = wallBudgetMeter(
      "sf.alu-w4",
      { gates: 20, modules: 0, delay: 1, area: 20 },
      emptyFoundryFloor(),
    )!;
    expect(raw).toBeTruthy();
    const pt = localizeWallMeter(raw, "pt-BR");
    expect(pt.jobTitle).not.toEqual(raw.jobTitle);
    expect(pt.chips.some((c) => c.label.startsWith("plano ") || c.label.startsWith("mód "))).toBe(true);
    expect(pt.stamp?.blurb ?? "").toMatch(/bit-slice|carimbe|inventário|largura/i);
    expect(localizeJobTitle(raw.jobTitle, "en")).toBe(raw.jobTitle);
  });

  it("app localizes wall meter and stamp chrome", () => {
    const app = readFileSync(join(here, "../editor/CircuitStudioApp.tsx"), "utf8");
    expect(app).toMatch(/localizeWallMeter/);
    expect(app).toMatch(/status\.stampWidth/);
    expect(app).toMatch(/data-wall-stamp-blurb|data-wall-job/);
    expect(t("status.stampWidth", "pt-BR")).toMatch(/Carimbar|largura/i);
  });

  it("dock add/seq rules use t()", () => {
    const dock = readFileSync(join(here, "../editor/LabCoachDock.tsx"), "utf8");
    expect(dock).toMatch(/coach\.rule\.seqEdge/);
    expect(dock).toMatch(/coach\.rule\.addStamp/);
    expect(dock).not.toMatch(/Only the rising edge samples/);
  });
});
