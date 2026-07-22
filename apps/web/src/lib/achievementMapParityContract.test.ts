import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { ACHIEVEMENTS } from "./achievements";

const here = dirname(fileURLToPath(import.meta.url));
const root = join(here, "../../../..");

describe("achievement map / bridge / CSV parity", () => {
  it("keeps TS, map, bridge, pt-BR pack, and Steamworks CSV aligned", () => {
    const map = JSON.parse(
      readFileSync(join(root, "apps/desktop/steam/achievements.map.json"), "utf8"),
    );
    const pack = JSON.parse(
      readFileSync(join(root, "apps/desktop/steam/achievements.display.pt-BR.json"), "utf8"),
    );
    const csv = readFileSync(
      join(root, "apps/desktop/steam/achievements.steamworks_import.csv"),
      "utf8",
    );
    const bridge = readFileSync(join(root, "apps/web/src/lib/steamBridge.ts"), "utf8");

    const tsIds = ACHIEVEMENTS.map((a) => a.id).sort();
    const mapIds = map.achievements.map((a: { local_id: string }) => a.local_id).sort();
    const packIds = pack.achievements.map((a: { local_id: string }) => a.local_id).sort();
    expect(mapIds).toEqual(tsIds);
    expect(packIds).toEqual(tsIds);

    for (const a of map.achievements) {
      expect(a.steam_api).toMatch(/^ACH_/);
      expect(bridge).toContain(a.steam_api);
      expect(bridge).toContain(a.local_id);
    }

    const csvLines = csv.trim().split(/\n/);
    expect(csvLines[0]).toMatch(/api_name/);
    expect(csvLines.length - 1).toBe(tsIds.length);
    for (const a of map.achievements) {
      expect(csv).toContain(a.steam_api);
      expect(csv).toContain(a.local_id);
    }

    // no invented AppID
    expect(map.appid).toBe(0);
    expect(pack.appid).toBe(0);
  });
});
