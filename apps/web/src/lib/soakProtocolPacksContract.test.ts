import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";

describe("SOAK protocol lists MIT software packs", () => {
  it("names living/cert/post-cert packs and refuses 90% automation claim", () => {
    const root = join(__dirname, "../../../..");
    const soak = readFileSync(join(root, "apps/desktop/steam/SOAK_PROTOCOL.md"), "utf8");
    expect(soak).toMatch(/living-spine MIT softlock pack/);
    expect(soak).toMatch(/cert spine MIT pack/);
    expect(soak).toMatch(/post-cert MIT pack/);
    expect(soak).toMatch(/not.*90%|not a Deck|Only humans/i);
  });
});
