import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";

describe("group move status i18n", () => {
  it("group drag status uses status.groupMove wrapper", () => {
    const root = join(dirname(fileURLToPath(import.meta.url)), "../../");
    const app = readFileSync(join(root, "src/editor/CircuitStudioApp.tsx"), "utf8");
    const i18n = readFileSync(join(root, "src/lib/i18n.ts"), "utf8");
    expect(app).not.toContain("setStatus(ghit.name)");
    expect(app).toContain('t("status.groupMove"');
    expect(i18n.split('"status.groupMove"').length).toBeGreaterThanOrEqual(3);
    expect(i18n).toContain("Grupo ·");
  });
});
