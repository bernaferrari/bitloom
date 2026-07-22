import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
// apps/web/src/lib → repo root is ../../../..
const root = join(here, "../../../..");

describe("deck preflight stamp + quality bar honesty", () => {
  it("stamp script and docs refuse auto 90%+ claims", () => {
    const stamp = readFileSync(join(root, "scripts/deck-preflight-stamp.mjs"), "utf8");
    expect(stamp).toMatch(/readyForNinetyPlusClaim/);
    expect(stamp).toMatch(/never claims 90%/i);
    expect(stamp).toMatch(/lab coaches locale-complete|locale-complete/);
    expect(stamp).toMatch(/Human Deck/);
    expect(stamp).toMatch(/capsule|STRANGER_PANEL|90%/i);
    // stamp script should surface ship one-pager when present
    expect(stamp).toMatch(/SHIP_CHECKLIST|locale-complete/i);

    const bar = readFileSync(join(root, "apps/web/docs/STEAM_MIT_QUALITY_BAR.md"), "utf8");
    expect(bar).toMatch(/lab coaches locale-complete/);
    expect(bar).toMatch(/90%\+ live Steam rating/);
    expect(bar).toMatch(/AppID/);

    const deck = readFileSync(join(root, "apps/web/docs/DECK_PLAYTEST_CHECKLIST.md"), "utf8");
    expect(deck).toMatch(/lab coaches locale-complete/);
    expect(deck).toMatch(/deck-preflight-stamp/);
  });
});
