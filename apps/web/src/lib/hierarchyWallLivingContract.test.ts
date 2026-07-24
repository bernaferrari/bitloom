import { describe, expect, it } from "vitest";
import { t } from "./i18n";
import { checkHierarchyWall, type FoundryFloorState } from "./foundryFloor";
import { localizeHierarchyMessage } from "./hierarchyWallCopy";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

describe("hierarchy wall pressure names Living Device", () => {
  it("tip + wall blurbs + fold hint point at Living Device / Make Chip", () => {
    expect(t("hierarchy.tipBlurb", "en")).toMatch(/Living Device/i);
    expect(t("hierarchy.tipBlurb", "pt-BR")).toMatch(/Dispositivo Vivo/i);
    expect(t("status.hierarchyFoldHint", "en")).toMatch(/Living Device|Make Chip/i);
    expect(t("status.foldedPorts", "en")).toMatch(/Living Device/i);

    const emptyFloor = {
      modules: [],
      stats: { folds: 0, stamps: 0 },
    } as unknown as FoundryFloorState;
    // half-add hierarchy wall if any
    const r = checkHierarchyWall("sf.add-w4", { gates: 20, modules: 0 }, emptyFloor);
    if (!r.ok) {
      expect(r.wall.wallBlurb).toMatch(/Living Device/i);
      const pt = localizeHierarchyMessage(r, "pt-BR");
      expect(pt).toMatch(/Dispositivo Vivo|Make Chip/i);
      const en = localizeHierarchyMessage(r, "en");
      expect(en).toMatch(/Living Device|Make Chip/i);
    }

    const root = join(dirname(fileURLToPath(import.meta.url)), "../editor/CircuitStudioApp.tsx");
    const app = readFileSync(root, "utf8");
    expect(app).toMatch(/hierarchy\.tipBlurb/);
    expect(app).toMatch(/checkHierarchyWall/);
    expect(app).toMatch(/data-hierarchy-tip-blurb/);
  });
});
