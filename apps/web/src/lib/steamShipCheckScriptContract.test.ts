import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const root = join(here, "../../../..");

describe("steam:ship-check script composition", () => {
  it("chains gate1 + curriculum spine + deck stamp + readiness without claiming 90%+", () => {
    const pkg = JSON.parse(readFileSync(join(root, "package.json"), "utf8"));
    const sc = String(pkg.scripts?.["steam:ship-check"] || "");
    expect(sc).toMatch(/gate1-smoke/);
    expect(sc).toMatch(/curriculum-spine-smoke/);
    expect(sc).toMatch(/deck-preflight-stamp/);
    expect(sc).toMatch(/steam-readiness/);
    const soak = readFileSync(join(root, "apps/desktop/steam/SOAK_PROTOCOL.md"), "utf8");
    expect(soak).toMatch(/gate1:smoke/);
    expect(soak).toMatch(/steam:readiness/);
    expect(soak).toMatch(/STRANGER_PANEL/);
    expect(soak).toMatch(/N ≥ 10|N≥10/);
    expect(soak).toMatch(/never auto-clears|What never auto-clears/i);
  });
});
