import { describe, expect, it } from "vitest";
import { t } from "./i18n";
import { capsuleLockedReason } from "./curriculumStages";

describe("curriculum lock reason i18n", () => {
  it("returns localized lock copy for pt-BR and EN", () => {
    for (const k of ["lock.finishGate1", "lock.clearStageFirst", "lock.curriculumStage"] as const) {
      expect(t(k, "en").length, k).toBeGreaterThan(8);
      expect(t(k, "pt-BR").length, k).toBeGreaterThan(8);
      expect(t(k, "pt-BR"), k).not.toBe(t(k, "en"));
    }
    expect(t("lock.finishGate1", "en")).not.toBe("Finish Gate 1 certification first");
    expect(t("lock.clearStageFirst", "en")).not.toMatch(/^Locked — clear Stage/);

    const en = capsuleLockedReason("sf.pipe-hazard", [], false, "en");
    expect(en).toMatch(/Finish Gate-?1 certification/i);
    expect(en).toMatch(/pipeline|certification/i);
    const pt = capsuleLockedReason("sf.pipe-hazard", [], false, "pt-BR");
    expect(pt).toMatch(/certifica/i);
    expect(pt).not.toBe(en);
    // stage lock path — embedded stage title must localize
    const stageEn = capsuleLockedReason("sf.pipe-hazard", ["sf.first-light"], true, "en");
    if (stageEn) {
      expect(stageEn.toLowerCase()).toMatch(/lock|stage|clear/);
      const stagePt = capsuleLockedReason("sf.pipe-hazard", ["sf.first-light"], true, "pt-BR");
      expect(stagePt).toBeTruthy();
      expect(stagePt).not.toEqual(stageEn);
      // EN stage titles should not leak into pt-BR lock chip when stageCopy covers them
      if (stageEn.includes("Boolean craft")) {
        expect(stagePt).toContain("Oficina booleana");
        expect(stagePt).not.toContain("Boolean craft");
      }
    }
  });
});
