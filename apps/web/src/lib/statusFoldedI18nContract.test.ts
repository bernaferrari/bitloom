import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";

describe("folded module status i18n", () => {
  it("fold promote status uses status.foldedPorts", () => {
    const root = join(dirname(fileURLToPath(import.meta.url)), "../../");
    const app = readFileSync(join(root, "src/editor/CircuitStudioApp.tsx"), "utf8");
    const i18n = readFileSync(join(root, "src/lib/i18n.ts"), "utf8");
    expect(app).not.toContain("Folded ·");
    expect(app).toContain('t("status.foldedPorts"');
    expect(app).toContain('t("status.foldedOpen"');
    expect(i18n.split('"status.foldedPorts"').length).toBeGreaterThanOrEqual(3);
    expect(i18n).toContain("Dobrado ·");
    expect(i18n).toContain("portas promovidas");
    expect(i18n.split('"status.foldedOpen"').length).toBeGreaterThanOrEqual(3);
  });
});
