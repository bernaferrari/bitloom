import { describe, expect, it } from "vitest";
import { hierarchyReliefHint, hierarchyReliefLabel, floorBayStatusLine } from "./foundryFloor";
import { localizeWallMeter } from "./wallMeterCopy";
import { t } from "./i18n";
import type { HierarchyGateResult, WallBudgetMeter } from "./foundryFloor";

describe("hierarchy relief + syllabus pace name Living Device", () => {
  it("Make Chip relief, floor bay, stamp meter, and syllabus weeks point at Living Device", () => {
    const fail: HierarchyGateResult = {
      ok: false,
      code: "need_modules",
      message: "need modules",
      wall: {
        missionId: "sf.add-w4",
        jobTitle: "Nibble adder contract",
        wallBlurb: "Make Chip a bit-slice on Living Device.",
        requireModules: 1,
      } as HierarchyGateResult extends { ok: false } ? HierarchyGateResult["wall"] : never,
      relief: "fold",
    } as HierarchyGateResult;
    expect(hierarchyReliefLabel(fail)).toMatch(/Make Chip|Living Device/i);
    expect(hierarchyReliefHint(fail)).toMatch(/Living Device|Make Chip/i);
    expect(floorBayStatusLine("Job", "right", 2)).toMatch(/Living Device/i);

    const meter = {
      missionId: "sf.add-w4",
      jobTitle: "Nibble adder contract",
      chips: [],
      stamp: {
        need: 2,
        canStamp: false,
        blurb: "Make Chip a bit-slice first, then stamp ×2 for width.",
      },
    } as unknown as WallBudgetMeter;
    expect(localizeWallMeter(meter, "en").stamp?.blurb).toMatch(/Living Device/i);
    expect(localizeWallMeter(meter, "pt-BR").stamp?.blurb).toMatch(/Dispositivo Vivo|Make Chip/i);

    expect(t("syllabus.week1Focus", "en")).toMatch(/Living Device/i);
    expect(t("syllabus.week3Focus", "en")).toMatch(/Living Device/i);
    expect(t("syllabus.week4Focus", "pt-BR")).toMatch(/Dispositivo Vivo/i);
    expect(t("syllabus.thisBeat", "en")).toMatch(/Living Device/i);
  });
});
