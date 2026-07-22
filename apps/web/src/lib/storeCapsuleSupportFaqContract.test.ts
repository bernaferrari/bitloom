import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const root = join(here, "../../../..");

describe("store capsule checklist Support FAQ shot", () => {
  it("asks for a Support FAQ screenshot candidate", () => {
    const doc = readFileSync(join(root, "apps/desktop/steam/STORE_CAPSULE_CHECKLIST.md"), "utf8");
    expect(doc).toMatch(/Support FAQ/i);
    expect(doc).toMatch(/Home|Settings/);
  });
});
