import { describe, expect, it } from "vitest";
import { existsSync } from "node:fs";
import { join } from "node:path";

const root = join(__dirname, "../../../..");

describe("deck preflight living-spine pack", () => {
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
