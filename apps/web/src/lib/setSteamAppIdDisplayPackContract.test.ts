import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const root = join(here, "../../../..");

describe("set-steam-appid display pack sync", () => {
  it("updates VDF, map, and pt-BR display pack appid together", () => {
    const src = readFileSync(join(root, "scripts/set-steam-appid.mjs"), "utf8");
    expect(src).toMatch(/achievements\.map\.json/);
    expect(src).toMatch(/app_build\.vdf/);
    expect(src).toMatch(/achievements\.display\.pt-BR\.json/);
    expect(src).toMatch(/display\.appid = appId/);
    expect(src).toMatch(/Never invent|refusing AppID/);
    expect(src).toMatch(/--clear/);
  });
});
