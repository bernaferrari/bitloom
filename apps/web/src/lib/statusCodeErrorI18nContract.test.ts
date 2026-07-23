import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";

describe("code block status i18n", () => {
  it("code error status uses status.codeError not bare Code:", () => {
    const root = join(dirname(fileURLToPath(import.meta.url)), "../../");
    const app = readFileSync(join(root, "src/editor/CircuitStudioApp.tsx"), "utf8");
    const i18n = readFileSync(join(root, "src/lib/i18n.ts"), "utf8");
    expect(app).not.toMatch(/`Code: \$\{/);
    expect(app).toContain('t("status.codeError"');
    expect(app).toContain('t("status.codeIoSummary"');
    expect(i18n.split('"status.codeError"').length).toBeGreaterThanOrEqual(3);
    expect(i18n).toMatch(/status\.codeError": "Code/);
    expect(i18n).toMatch(/status\.codeError": "C/);
    expect(i18n).toMatch(/Living Device|Dispositivo Vivo/);
    expect(i18n.split('"status.codeIoSummary"').length).toBeGreaterThanOrEqual(3);
    expect(i18n).toContain("ent.");
  });
});
