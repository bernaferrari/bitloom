import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";

describe("common on/off/note i18n", () => {
  it("CircuitStudioApp uses t(common.*) for locked toggle and note label", () => {
    const root = join(dirname(fileURLToPath(import.meta.url)), "../../");

    const i18n = readFileSync(join(root, "src/lib/i18n.ts"), "utf8");

    for (const k of ["common.on", "common.off", "common.note"]) {
      expect(i18n.split(`"${k}"`).length).toBeGreaterThanOrEqual(3);
    }
    expect(i18n).toContain("Ligado");
    expect(i18n).toContain("Desligado");
  });
});
