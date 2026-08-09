import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { codeToCircuit } from "./codeToCircuit";
import { t } from "./i18n";

describe("code-to-circuit blackbox status i18n", () => {
  it("studio localizes blackbox placement status", () => {
    const root = join(dirname(fileURLToPath(import.meta.url)), "../../");
    const app = readFileSync(join(root, "src/editor/CircuitStudioApp.tsx"), "utf8");
    const i18n = readFileSync(join(root, "src/lib/i18n.ts"), "utf8");
    expect(app).toContain('t("status.codeBlackbox"');
    expect(app).toMatch(/r\.kind === "structure"/);
    expect(app).toMatch(/setStatus\(t\("status\.codeBlackbox"/);
    expect(i18n.split('"status.codeBlackbox"').length).toBeGreaterThanOrEqual(3);
    expect(i18n).toContain("black box C-CODE");
    const r = codeToCircuit("not valid structural code @@@");
    if (r.kind === "blackbox") {
      expect(r.reason.toLowerCase()).toMatch(/black box|elaborate|c-code/);
    }
  });
});
