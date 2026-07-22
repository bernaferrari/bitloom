import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const root = join(here, "../../../..");

describe("SHIP_CHECKLIST honesty", () => {
  it("requires ship-check, in-app FAQ, and human 90% gates", () => {
    const doc = readFileSync(join(root, "apps/desktop/steam/SHIP_CHECKLIST.md"), "utf8");
    expect(doc).toMatch(/steam:ship-check/);
    expect(doc).toMatch(/readyForNinetyPlusClaim/);
    expect(doc).toMatch(/false/);
    expect(doc).toMatch(/data-home-support/);
    expect(doc).toMatch(/data-settings-support/);
    expect(doc).toMatch(/collapsed|Show answers/i);
    expect(doc).toMatch(/SUPPORT_FAQ/);
    expect(doc).toMatch(/STRANGER_PANEL/);
    expect(doc).toMatch(/Deck 2h/);
    expect(doc).toMatch(/Do not claim|Never auto-green/i);
    expect(doc).toMatch(/MIT official/i);
  });
});
