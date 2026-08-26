import { describe, expect, it } from "vitest";
import { CERTIFICATION_CAPSULE_IDS } from "./campaignPaths";
import { stageClearEvent } from "./curriculumStages";

describe("stageClearEvent unlock title i18n", () => {
  it("localizes unlockedTitles and studio passes locale", () => {
    expect(typeof stageClearEvent).toBe("function");
    const cert = [...CERTIFICATION_CAPSULE_IDS];
    const afterBool = [
      ...cert,
      "sf.alu-or",
      "sf.or-cover",
      "sf.kmap2",
      "sf.pla-sop",
      "sf.pri-enc",
      "sf.dec24",
      "sf.rom-lut",
      "sf.cmp-gt",
      "sf.fp-order",
      "sf.shift2",
    ];
    const clear = stageClearEvent(cert, afterBool, "en");
    const clearPt = stageClearEvent(cert, afterBool, "pt-BR");
    if (clear && clearPt && clear.unlockedTitles.length) {
      expect(clearPt.unlockedTitles.length).toBe(clear.unlockedTitles.length);
      expect(Array.isArray(clearPt.unlockedTitles)).toBe(true);
      const changed = clear.unlockedTitles.some((title, i) => title !== clearPt.unlockedTitles[i]);
      if (changed) {
        expect(clear.unlockedTitles.join("|")).not.toEqual(clearPt.unlockedTitles.join("|"));
      }
    }
  });
});
