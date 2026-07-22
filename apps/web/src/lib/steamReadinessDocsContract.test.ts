
import { describe, expect, it } from "vitest";
import { readFileSync, existsSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const root = join(here, "../../../..");
const script = readFileSync(join(root, "scripts/steam-readiness.mjs"), "utf8");
const setup = readFileSync(join(root, "apps/desktop/steam/SETUP_APPID.md"), "utf8");
const envEx = readFileSync(join(root, "apps/desktop/steam/ENV.example"), "utf8");
const map = JSON.parse(readFileSync(join(root, "apps/desktop/steam/achievements.map.json"), "utf8"));
const setApp = readFileSync(join(root, "scripts/set-steam-appid.mjs"), "utf8");
const bridge = readFileSync(join(root, "apps/web/src/lib/steamBridge.ts"), "utf8");
const soak = readFileSync(join(root, "scripts/soak-gate1.mjs"), "utf8");

describe("Steam readiness docs + honesty", () => {
  it("script checks AppID 0, ENV.example, bridge parity, and quality docs", () => {
    expect(script).toMatch(/ENV\.example/);
    expect(script).toMatch(/SETUP_APPID/);
    expect(script).toMatch(/appid === 0|AppID is 0/);
    expect(script).toMatch(/readyForNinetyPlusClaim:\s*false/);
    expect(script).toMatch(/steamBridge matches|bridge parity|steamBridge missing/);
    expect(script).toMatch(/set-steam-appid/);
    expect(setup).toMatch(/Do not invent|never invent/i);
    expect(setup).toMatch(/set-steam-appid/);
    expect(envEx).toMatch(/VITE_STEAM_APP_ID=/);
    expect(envEx).not.toMatch(/VITE_STEAM_APP_ID=\d{3,}/);
    expect(setApp).toMatch(/never invent|refusing AppID/i);
    expect(setApp).toMatch(/app_build\.vdf/);
    expect(setApp).toMatch(/achievements\.map\.json/);
    expect(existsSync(join(root, "apps/desktop/steam/SIGNING.md"))).toBe(true);
    expect(existsSync(join(root, "apps/desktop/steam/SOAK_PROTOCOL.md"))).toBe(true);
    expect(soak).toMatch(/steam-readiness/);
    expect(soak).toMatch(/readyForNinetyPlusClaim:\s*false/);
    // map may be 0 in dev; count + api hygiene always
    expect(Array.isArray(map.achievements)).toBe(true);
    expect(map.achievements.length).toBeGreaterThanOrEqual(30);
    expect(typeof map.appid).toBe("number");
  });

  it("steamBridge API table covers every achievements.map local_id", () => {
    const br = new Map(
      [...bridge.matchAll(/(\w+):\s*"(ACH_[^"]+)"/g)].map((m) => [m[1], m[2]]),
    );
    for (const a of map.achievements) {
      expect(br.has(a.local_id)).toBe(true);
      expect(br.get(a.local_id)).toBe(a.steam_api);
    }
  });
});
