import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const root = join(here, "../../../..");

describe("ENV.example keeps AppID empty and non-claiming", () => {
  it("documents real AppID only + ship-check; no invented id", () => {
    const env = readFileSync(join(root, "apps/desktop/steam/ENV.example"), "utf8");
    expect(env).toMatch(/VITE_STEAM_APP_ID=/);
    expect(env).toMatch(/never invent|Real Steamworks AppID only/i);
    expect(env).toMatch(/steam:appid|set-steam-appid/);
    expect(env).toMatch(/readyForNinetyPlusClaim stays false|Deck 2h|stranger N/);
    // no non-empty default AppID
    expect(env).not.toMatch(/VITE_STEAM_APP_ID=\s*[1-9]/);
    expect(env).not.toMatch(/AppID\s*=\s*[1-9]/);
  });
});
