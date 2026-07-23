import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { capsuleLockedReason } from "./curriculumStages";

describe("curriculum lock reason i18n", () => {
  it("returns localized lock copy for pt-BR and EN", () => {
    const root = join(dirname(fileURLToPath(import.meta.url)), "../../");
    const src = readFileSync(join(root, "src/lib/curriculumStages.ts"), "utf8");
    const i18n = readFileSync(join(root, "src/lib/i18n.ts"), "utf8");
    expect(src).not.toContain('"Finish Gate 1 certification first"');
    expect(src).not.toContain("`Locked — clear Stage");
    expect(src).toContain('t("lock.finishGate1"');
    expect(src).toContain('t("lock.clearStageFirst"');
    expect(src).toContain('t("lock.curriculumStage"');
    for (const k of ["lock.finishGate1", "lock.clearStageFirst", "lock.curriculumStage"]) {
      expect(i18n.split(`"${k}"`).length).toBeGreaterThanOrEqual(3);
    }
    const en = capsuleLockedReason("sf.pipe-hazard", [], false, "en");
    expect(en).toMatch(/Finish Gate-?1 certification/i);
    expect(en).toMatch(/Living Device/i);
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
    expect(readFileSync(join(root, "src/lib/curriculumStages.ts"), "utf8")).toContain("stageCopy(");
  });
});
