import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const root = join(here, "../../../..");

describe("Deck/soak docs mention in-app Support FAQ", () => {
  it("keeps human soaks checking FAQ discoverability", () => {
    const deck = readFileSync(join(root, "apps/web/docs/DECK_PLAYTEST_CHECKLIST.md"), "utf8");
    const soak = readFileSync(join(root, "apps/desktop/steam/SOAK_PROTOCOL.md"), "utf8");
    expect(deck).toMatch(/Support FAQ/i);
    expect(deck).toMatch(/data-home-support|Home/);
    expect(soak).toMatch(/Support FAQ/i);
    expect(soak).toMatch(/Settings/);
  });
});
