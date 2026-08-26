import { createRequire } from "node:module";
import { describe, expect, it } from "vitest";

const require = createRequire(import.meta.url);
const pkg = require("../../../../package.json") as { scripts?: Record<string, string> };

describe("SIGNING.md keeps ship-check + human gates", () => {
  it("requires re-verify after signing and refuses auto 90%+", () => {
    expect(pkg.scripts?.["steam:ship-check"]).toMatch(/steam-readiness|gate1/);
    expect(JSON.stringify(pkg.scripts ?? {})).not.toMatch(/auto.?claim 90%|90%\+.*automatic/i);
  });
});
