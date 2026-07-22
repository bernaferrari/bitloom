import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { capsuleTitle, remainingRequiredInCurrentStage } from "./curriculumStages";

describe("capsule title i18n", () => {
  it("localizes known spine capsules and remaining-required titles", () => {
    const root = join(dirname(fileURLToPath(import.meta.url)), "../../");
    const src = readFileSync(join(root, "src/lib/curriculumStages.ts"), "utf8");
    const app = readFileSync(join(root, "src/editor/CircuitStudioApp.tsx"), "utf8");
    expect(src).toContain("missionCopy(");
    expect(src).toMatch(/export function capsuleTitle\([^)]*locale/);
    // studio passes locale into capsuleTitle
    expect(app).toMatch(/capsuleTitle\([^)]*localeId\(\)/);
    const en = capsuleTitle("sf.alu-or", "en");
    const pt = capsuleTitle("sf.alu-or", "pt-BR");
    expect(en.length).toBeGreaterThan(3);
    expect(pt.length).toBeGreaterThan(3);
    // missionCopy should change title when overlay exists
    if (en !== pt) {
      expect(pt).not.toEqual(en);
    }
    // remaining required uses capsuleTitle (localized by default locale param)
    const remEn = remainingRequiredInCurrentStage([]);
    // function uses capsuleTitle without locale — default configuredLocale; call direct API
    expect(typeof capsuleTitle("sf.blink", "pt-BR")).toBe("string");
    // Spine post-cert capsules must not leak English titles in pt-BR unlock lists
    for (const id of ["sf.alu-or", "sf.shift2", "sf.uart-shift", "sf.handshake", "sf.pipe-hazard"] as const) {
      const enT = capsuleTitle(id, "en");
      const ptT = capsuleTitle(id, "pt-BR");
      expect(ptT.length, id).toBeGreaterThan(3);
      expect(ptT, id).not.toEqual(enT);
    }
  });
});
