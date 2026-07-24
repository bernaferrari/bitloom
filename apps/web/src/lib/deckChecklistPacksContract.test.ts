import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";

describe("DECK checklist names MIT software packs", () => {
  it("lists living/cert/post-cert packs for human playtests", () => {
    const root = join(__dirname, "../../../..");
    const deck = readFileSync(join(root, "apps/web/docs/DECK_PLAYTEST_CHECKLIST.md"), "utf8");
    expect(deck).toMatch(/living-spine MIT softlock pack/);
    expect(deck).toMatch(/cert spine MIT pack/);
    expect(deck).toMatch(/post-cert MIT pack/);
    expect(deck).toMatch(/1137|1892|gate1/i);
  });
});
