import { describe, expect, it } from "vitest";
import { readFileSync, existsSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const root = join(here, "../../../..");

describe("deck preflight stamp present", () => {
  it("checklist carries a non-claiming software stamp and ship checklist links it", () => {
    const deck = readFileSync(join(root, "apps/web/docs/DECK_PLAYTEST_CHECKLIST.md"), "utf8");
    const ship = readFileSync(join(root, "apps/desktop/steam/SHIP_CHECKLIST.md"), "utf8");
    expect(deck).toMatch(/Latest software preflight stamp/);
    expect(deck).toMatch(/readyForNinetyPlusClaim: false/);
    expect(deck).toMatch(/AppID: 0/);
    expect(deck).toMatch(/stranger-quality contracts/);
    expect(deck).toMatch(/Human still required|still required/i);
    expect(ship).toMatch(/deck:preflight|deck-preflight-stamp/);
    expect(ship).toMatch(/\[x\].*deck-preflight stamp|\[x\].*Paste deck-preflight/i);
    // live stamp file may exist after pnpm deck:preflight
    if (existsSync(join(root, ".local/deck-preflight-stamp.md"))) {
      const stamp = readFileSync(join(root, ".local/deck-preflight-stamp.md"), "utf8");
      expect(stamp).toMatch(/readyForNinetyPlusClaim: false/);
    }
  });
});
