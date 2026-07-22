import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const root = join(here, "../../../..");

describe("set-steam-appid.mjs refuses invented / zero AppIDs", () => {
  it("documents --clear and dies on 0 / non-numeric", () => {
    const src = readFileSync(join(root, "scripts/set-steam-appid.mjs"), "utf8");
    expect(src).toMatch(/NEVER invent|never invent/i);
    expect(src).toMatch(/--clear/);
    expect(src).toMatch(/refusing AppID/);
    expect(src).toMatch(/raw === "0"|=== "0"/);
    expect(src).toMatch(/achievements\.map\.json/);
    expect(src).toMatch(/app_build\.vdf/);
    expect(src).toMatch(/VITE_STEAM_APP_ID/);
  });
});
