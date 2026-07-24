import { describe, expect, it } from "vitest";
import { readFileSync, existsSync } from "node:fs";
import { join } from "node:path";

const root = join(__dirname, "../../../..");

describe("deck preflight living-spine pack", () => {
  it("stamp script reports living-spine MIT softlock pack contracts", () => {
    const src = readFileSync(join(root, "scripts/deck-preflight-stamp.mjs"), "utf8");
    for (const name of [
      "livingSpineCoachCoverageContract",
      "livingSpineFailCoachContract",
      "livingPathEmptyFreepassContract",
      "codeLabBodyFreepassContract",
      "codeCoachFailI18nContract",
      "remainingSpineCoachContract",
      "softlockBeatTipContract",
    ]) {
      expect(src, name).toContain(name);
    }
    expect(src).toMatch(/living-spine MIT softlock pack/);
  });

  it("pack contract files exist", () => {
    for (const name of [
      "livingSpineCoachCoverageContract.test.ts",
      "livingSpineFailCoachContract.test.ts",
      "livingPathEmptyFreepassContract.test.ts",
      "codeLabBodyFreepassContract.test.ts",
    ]) {
      expect(existsSync(join(root, "apps/web/src/lib", name)), name).toBe(true);
    }
  });
});
