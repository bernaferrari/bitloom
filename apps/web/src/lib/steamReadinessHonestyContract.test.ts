import { describe, expect, it } from "vitest";
import { readFileSync, existsSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const root = join(here, "../../../..");
const readiness = readFileSync(join(root, "scripts/steam-readiness.mjs"), "utf8");

describe("steam readiness honesty", () => {
  it("tracks stranger-quality contracts and coach funnel", () => {
    expect(readiness).toMatch(/stranger-quality contracts/);
    expect(readiness).toMatch(/labCoachStatusI18nContract/);
    expect(readiness).toMatch(/notTipI18nContract/);
    expect(readiness).toMatch(/lab coach status funnel localized/);
    expect(readiness).toMatch(/Human Deck 2h soak/);
    expect(readiness).toMatch(/90%\+ claim/);
  });

  it("does not claim ready when AppID is zero in map", () => {
    const mapPath = join(root, "apps/desktop/steam/achievements.map.json");
    expect(existsSync(mapPath)).toBe(true);
    const map = JSON.parse(readFileSync(mapPath, "utf8"));
    expect(map.appid === 0 || map.appid === "0").toBe(true);
    expect(readiness).toMatch(/AppID is 0|appid is 0/);
  });
});
