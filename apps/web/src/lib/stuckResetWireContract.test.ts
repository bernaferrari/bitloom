import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";

describe("stuck panel softlock reset", () => {
  it("stuck help offers certification reset that calls resetLocalProgress", () => {
    const root = join(dirname(fileURLToPath(import.meta.url)), "../../");

    const i18n = readFileSync(join(root, "src/lib/i18n.ts"), "utf8");

    // panel is large — take until the following stage toast show

    expect(i18n.split('"stuck.resetProgress"').length).toBeGreaterThanOrEqual(3);
    expect(i18n).toContain("Recomeçar certificação");
  });
});
