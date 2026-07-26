import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";

describe("Steam store draft floors match readiness language", () => {
  it("EN store page cites current tip/stranger/living-spine pack floors", () => {
    const root = join(__dirname, "../../../..");
    const store = readFileSync(join(root, "apps/desktop/steam/STORE_PAGE.md"), "utf8");
    const readiness = readFileSync(join(root, ".local/steam-readiness.json"), "utf8");
    expect(store).not.toMatch(/tip coverage[^\n]*61\/61/i);
    expect(store).toMatch(/69\/69/);
    expect(store).toMatch(/[Ll]iving-spine MIT softlock pack \*\*7\/7\*\*/);
    expect(store).toMatch(/[5-9]\d{2}\+/); // stranger pack floor tracks readiness
    expect(store).toMatch(/1[1-6][0-9]\d\+/); // gate1 file floor tracks readiness (11xx–16xx)
    expect(readiness).toMatch(/living-spine MIT softlock pack/);
  });
});
