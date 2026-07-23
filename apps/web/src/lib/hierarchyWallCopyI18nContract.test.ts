import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { checkHierarchyWall, emptyFoundryFloor, hierarchyReliefHint, hierarchyReliefLabel } from "./foundryFloor";
import {
  localizeHierarchyMessage,
  localizeHierarchyReliefHint,
  localizeHierarchyReliefLabel,
} from "./hierarchyWallCopy";
import { t } from "./i18n";

const here = dirname(fileURLToPath(import.meta.url));

describe("hierarchy wall copy i18n", () => {
  it("localizes flat_cap and delay_cap for pt-BR", () => {
    const flat = checkHierarchyWall("sf.alu-w4", { gates: 20, modules: 0 }, emptyFoundryFloor());
    expect(flat.ok).toBe(false);
    if (flat.ok) return;
    const pt = localizeHierarchyMessage(flat, "pt-BR");
    expect(pt).toMatch(/portas|chip|Make Chip/i);
    expect(pt).not.toEqual(flat.message);
    expect(localizeHierarchyMessage(flat, "en")).toBe(flat.message);

    const delay = checkHierarchyWall(
      "sf.alu-w4",
      { gates: 4, modules: 1, delay: 99, area: 10 },
      emptyFoundryFloor(),
    );
    expect(delay.ok).toBe(false);
    if (!delay.ok) {
      expect(localizeHierarchyMessage(delay, "pt-BR")).toMatch(/caminho crítico|orçamento/i);
    }
  });

  it("localizes relief chrome", () => {
    const blocked = checkHierarchyWall("sf.alu-w4", { gates: 20, modules: 0 }, emptyFoundryFloor());
    const label = hierarchyReliefLabel(blocked);
    const hint = hierarchyReliefHint(blocked);
    expect(label).toMatch(/Make Chip|Stamp/i);
    expect(localizeHierarchyReliefLabel(label, "pt-BR")).not.toEqual(label);
    expect(localizeHierarchyReliefHint(hint, "pt-BR")).not.toEqual(hint);
  });

  it("app routes hierarchy status through localizeHierarchyMessage", () => {
    const app = readFileSync(join(here, "../editor/CircuitStudioApp.tsx"), "utf8");
    expect(app).toMatch(/localizeHierarchyMessage/);
    expect(app).not.toMatch(/setStatus\(hier\.message\)/);
    expect(app).toMatch(/status\.simIdle|status\.simFrozenNote/);
    expect(app).toMatch(/status\.clockTree/);
    expect(app).toMatch(/data-hierarchy-wall-msg/);
    expect(app).toMatch(/localizeHierarchyReliefLabel/);
    expect(t("status.simFrozenNote", "pt-BR")).toMatch(/congelada/i);
  });
});
