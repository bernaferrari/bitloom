import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const root = join(here, "../../../..");

describe("Deck playtest checklist factory loop", () => {
  it("tracks Living Device / demand / Make Chip software and human rows", () => {
    const deck = readFileSync(join(root, "apps/web/docs/DECK_PLAYTEST_CHECKLIST.md"), "utf8");
    expect(deck).toMatch(/Living Device/);
    expect(deck).toMatch(/Demand Dial|demand nudge/i);
    expect(deck).toMatch(/Lamp.*Computer|tier labels/i);
    expect(deck).toMatch(/Make Chip/);
    expect(deck).toMatch(/auto-arm stamp|stamp/);
    // human rows remain open
    expect(deck).toMatch(/\[ \].*Living Device visible|\[ \].*Demand Dial/i);
    expect(deck).toMatch(/Human Deck still required|still required for 90%/i);
    // automation cannot claim 90%
    expect(deck).not.toMatch(/readyForNinetyPlusClaim.*true/);
  });
});
