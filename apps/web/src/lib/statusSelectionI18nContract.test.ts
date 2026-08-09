import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";

describe("selection/factory status i18n", () => {
  it("parts/wires and factory status use t() keys", () => {
    const root = join(dirname(fileURLToPath(import.meta.url)), "../../");

    const i18n = readFileSync(join(root, "src/lib/i18n.ts"), "utf8");

    for (const k of [
      "status.partsWires",
      "status.partsWiresPlus",
      "status.crystallizedNamed",
      "status.factoryCpi",
      "status.factoryIsa",
    ]) {
      expect(i18n.split(`"${k}"`).length).toBeGreaterThanOrEqual(3);
    }
    expect(i18n).toContain("parte(s)");
    expect(i18n).toContain("Fábrica ·");
  });
});
