import { describe, expect, it } from "vitest";
import { levelsAvailableForType } from "./implementationDepth";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const ms = readFileSync(join(here, "minispec.ts"), "utf8");

describe("XNOR implementation depth levels", () => {
  it("offers boolean/gate/cmos depth for C-XNOR and clean minispec op type", () => {
    const levels = levelsAvailableForType("C-XNOR");
    expect(levels).toContain("boolean");
    expect(levels).toContain("gate");
    expect(levels).toContain("cmos");
    expect(ms).toMatch(/"xnor"/);
    expect(ms).not.toMatch(/"xnor" \| "xnor"/);
  });
});
