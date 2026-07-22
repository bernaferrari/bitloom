import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { MODULE_STATES, POCKET_MODULES } from "./ownership";
import {
  moduleStateCopy,
  pocketModuleCopy,
  ownershipStateCoverageIds,
  pocketModuleCoverageIds,
} from "./ownershipCopy";

const here = dirname(fileURLToPath(import.meta.url));
const app = readFileSync(join(here, "../editor/CircuitStudioApp.tsx"), "utf8");

describe("ownership ladder i18n", () => {
  it("covers all states/modules and wires pocket list through copy helpers", () => {
    expect(new Set(ownershipStateCoverageIds())).toEqual(new Set(MODULE_STATES.map((s) => s.id)));
    expect(new Set(pocketModuleCoverageIds())).toEqual(new Set(POCKET_MODULES.map((m) => m.id)));
    for (const s of MODULE_STATES) {
      const pt = moduleStateCopy(s.id, "pt-BR", s);
      expect(pt.title, s.id).not.toBe(s.title);
    }
    for (const m of POCKET_MODULES) {
      const pt = pocketModuleCopy(m.id, "pt-BR", m);
      expect(pt.title.length, m.id).toBeGreaterThan(2);
      expect(pt.blurb.length, m.id).toBeGreaterThan(8);
    }
    expect(app).toMatch(/pocketModuleCopy\(/);
    expect(app).toMatch(/moduleStateCopy\(/);
    expect(app).not.toMatch(/<span class="font-600">\{m\.title\}<\/span>/);
  });
});
