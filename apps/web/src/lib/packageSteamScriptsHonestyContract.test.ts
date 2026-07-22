import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const root = join(here, "../../../..");

describe("root package.json Steam scripts stay non-claiming", () => {
  it("wires ship-check through readiness and refuses auto 90% naming", () => {
    const pkg = JSON.parse(readFileSync(join(root, "package.json"), "utf8"));
    const s = pkg.scripts || {};
    expect(s["steam:ship-check"]).toMatch(/gate1-smoke/);
    expect(s["steam:ship-check"]).toMatch(/curriculum-spine-smoke/);
    expect(s["steam:ship-check"]).toMatch(/deck-preflight-stamp/);
    expect(s["steam:ship-check"]).toMatch(/steam-readiness/);
    expect(s["steam:appid"]).toMatch(/set-steam-appid/);
    expect(s["steam:readiness"]).toMatch(/steam-readiness/);
    expect(s["pack:steam"]).toMatch(/steam-pack-note|pack:desktop/);
    const blob = JSON.stringify(s);
    expect(blob).not.toMatch(/90%\+|ninetyPlus|claimNinety/i);
  });
});
