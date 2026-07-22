import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const root = join(here, "../../../..");

describe("SETUP_APPID.md keeps partner-only AppID + human 90% gates", () => {
  it("blocks invented AppIDs and auto 90%+ claims", () => {
    const doc = readFileSync(join(root, "apps/desktop/steam/SETUP_APPID.md"), "utf8");
    expect(doc).toMatch(/Do not invent|Never invent/i);
    expect(doc).toMatch(/set-steam-appid|steam:appid/);
    expect(doc).toMatch(/readyForNinetyPlusClaim/);
    expect(doc).toMatch(/Deck 2h|stranger/i);
    expect(doc).toMatch(/SIGNING\.md/);
    expect(doc).not.toMatch(/auto.?claim 90%|90%\+.*automatic/i);
  });
});
