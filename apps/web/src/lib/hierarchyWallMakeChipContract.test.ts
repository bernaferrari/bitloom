import { describe, expect, it } from "vitest";
import { HIERARCHY_WALLS, hierarchyReliefLabel, hierarchyReliefHint } from "./foundryFloor";
import {
  localizeHierarchyMessage,
  localizeHierarchyReliefHint,
  localizeHierarchyReliefLabel,
} from "./hierarchyWallCopy";
import { t } from "./i18n";

describe("hierarchy walls speak Make Chip", () => {
  it("wall blurbs and relief chrome use seal/stamp vocabulary", () => {
    for (const w of HIERARCHY_WALLS) {
      expect(w.wallBlurb, w.missionId).not.toMatch(/\bFold a\b|\bfolded module\b|fold the /i);
    }
    const factory = HIERARCHY_WALLS.filter((w) =>
      /add|alu|counter|mux|reg|datapath|cache|shift|fsm|jk|uart|handshake|core/i.test(w.missionId),
    );
    for (const w of factory) {
      expect(/Make Chip|sealed|stamp|chip/i.test(w.wallBlurb), w.wallBlurb).toBe(true);
    }
    expect(hierarchyReliefLabel({ ok: false, relief: "fold" } as never)).toMatch(/Make Chip/i);
    expect(hierarchyReliefHint({ ok: false, relief: "fold" } as never)).toMatch(/Make Chip|stamp/i);
    expect(HIERARCHY_WALLS.some((w) => /Make Chip/i.test(w.wallBlurb))).toBe(true);
    expect(localizeHierarchyReliefLabel("Make Chip", "en")).toMatch(/Make Chip/i);
    expect(localizeHierarchyReliefHint("Make Chip stamp", "en")).toMatch(/Make Chip/i);
    expect(localizeHierarchyMessage).toBeTypeOf("function");
    expect(t("status.openModule", "en")).toMatch(/chip/i);
    expect(t("home.feat2b", "en")).toMatch(/Make Chip/i);
  });
});
