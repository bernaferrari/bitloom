import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { HIERARCHY_WALLS, hierarchyReliefLabel, hierarchyReliefHint } from "./foundryFloor";
import { t } from "./i18n";

const here = dirname(fileURLToPath(import.meta.url));
const floor = readFileSync(join(here, "foundryFloor.ts"), "utf8");
const copy = readFileSync(join(here, "hierarchyWallCopy.ts"), "utf8");

describe("hierarchy walls speak Make Chip", () => {
  it("wall blurbs and relief chrome use seal/stamp vocabulary", () => {
    for (const w of HIERARCHY_WALLS) {
      expect(w.wallBlurb, w.missionId).not.toMatch(/\bFold a\b|\bfolded module\b|fold the /i);
    }
    // Factory walls should mention Make Chip / seal / stamp / chip (timing walls may teach edges)
    const factory = HIERARCHY_WALLS.filter((w) =>
      /add|alu|counter|mux|reg|datapath|cache|shift|fsm|jk|uart|handshake|core/i.test(w.missionId),
    );
    for (const w of factory) {
      expect(
        /Make Chip|sealed|stamp|chip/i.test(w.wallBlurb),
        w.wallBlurb,
      ).toBe(true);
    }
    expect(hierarchyReliefLabel({ ok: false, relief: "fold" } as never)).toMatch(/Make Chip/i);
    expect(hierarchyReliefHint({ ok: false, relief: "fold" } as never)).toMatch(/Make Chip|stamp/i);
    expect(floor).toMatch(/Make Chip/);
    expect(copy).toMatch(/Make Chip/);
    expect(copy).not.toMatch(/"Fold module"/);
    expect(t("status.openModule", "en")).toMatch(/chip/i);
    expect(t("home.feat2b", "en")).toMatch(/Make Chip/i);
  });
});
