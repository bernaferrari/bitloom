import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";

const root = join(__dirname, "..");

describe("common save/next i18n", () => {
  it("localizes version Save and mission Next buttons", () => {
    const i18n = readFileSync(join(root, "lib/i18n.ts"), "utf8");
    const app = readFileSync(join(root, "editor/CircuitStudioApp.tsx"), "utf8");
    for (const k of ["common.save", "common.next", "common.close"] as const) {
      expect(i18n).toContain(`"${k}"`);
      expect(i18n).toMatch(new RegExp(`"${k}":\\s*"[^"]+"`));
      expect(i18n.split(`"${k}":`).length).toBeGreaterThanOrEqual(3);
    }
    expect(app).toContain('t("common.save", localeId())');
    expect(app).toContain('t("common.next", localeId())');
    expect(app).not.toMatch(/saveNamedVersion\(\)\}>\s*Save\s*</);
    expect(app).not.toMatch(/goNextMission\(\)\}[\s\S]{0,80}>\s*Next\s*</);
  });
});
