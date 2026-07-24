import { describe, expect, it } from "vitest";
import { readFileSync, existsSync } from "node:fs";
import { join } from "node:path";

const root = join(__dirname, "../../../..");

describe("deck preflight cert spine pack", () => {
  it("stamp + readiness report cert spine MIT pack", () => {
    const stamp = readFileSync(join(root, "scripts/deck-preflight-stamp.mjs"), "utf8");
    const readiness = readFileSync(join(root, "scripts/steam-readiness.mjs"), "utf8");
    expect(stamp).toMatch(/cert spine MIT pack/);
    expect(stamp).toContain("certSpineEmptyFreepassContract");
    expect(stamp).toContain("certSpineFailCoachContract");
    expect(stamp).toContain("labPathBlueprintRigorContract");
    expect(readiness).toMatch(/cert spine MIT pack/);
  });

  it("pack files exist", () => {
    for (const name of [
      "certSpineEmptyFreepassContract.test.ts",
      "certSpineFailCoachContract.test.ts",
      "labPathBlueprintRigorContract.test.ts",
    ]) {
      expect(existsSync(join(root, "apps/web/src/lib", name)), name).toBe(true);
    }
  });
});
