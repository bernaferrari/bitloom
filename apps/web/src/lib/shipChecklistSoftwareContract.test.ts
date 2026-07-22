import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const root = join(here, "../../../..");
const ship = readFileSync(join(root, "apps/desktop/steam/SHIP_CHECKLIST.md"), "utf8");

describe("SHIP_CHECKLIST software vs human split", () => {
  it("checks off in-app/depot support + store copy; keeps AppID/signing/humans open", () => {
    expect(ship).toMatch(/\[x\].*STORE_PAGE\.md/);
    expect(ship).toMatch(/\[x\].*SUPPORT_FAQ\.md/);
    expect(ship).toMatch(/\[x\].*data-home-support/);
    expect(ship).toMatch(/\[x\].*#support/);
    expect(ship).toMatch(/\[x\].*above.*reset|sits \*\*above\*\*/i);
    // human / partner still open
    expect(ship).toMatch(/\[ \].*AppID|\[ \].*Real AppID/i);
    expect(ship).toMatch(/\[ \].*sign|\[ \].*notar/i);
    expect(ship).toMatch(/\[ \].*Stranger|\[ \].*N≥10|\[ \].*stranger/i);
    expect(ship).toMatch(/\[ \].*Deck 2h|\[ \].*Deck/i);
  });
});
