import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const root = join(here, "../../../..");

describe("Steam VDF AppID honesty", () => {
  it("keeps AppID 0 until partner setup and points at set-steam-appid", () => {
    const vdf = readFileSync(join(root, "apps/desktop/steam/app_build.vdf"), "utf8");
    const setup = readFileSync(join(root, "apps/desktop/steam/SETUP_APPID.md"), "utf8");
    const map = JSON.parse(
      readFileSync(join(root, "apps/desktop/steam/achievements.map.json"), "utf8"),
    );
    expect(vdf).toMatch(/"AppID"\s*"0"/);
    expect(vdf).toMatch(/set AppID after Steamworks|Steamworks partner/i);
    expect(map.appid).toBe(0);
    expect(setup).toMatch(/Do not invent|do not invent/i);
    expect(setup).toMatch(/set-steam-appid|steam:appid/);
    expect(setup).toMatch(/--clear/);
  });
});
