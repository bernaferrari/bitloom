import { createRequire } from "node:module";
import { describe, expect, it } from "vitest";

const require = createRequire(import.meta.url);
const pkg = require("../../../../package.json") as { scripts?: Record<string, string> };

describe("root package.json Steam scripts stay non-claiming", () => {
  it("wires ship-check through readiness and refuses auto 90% naming", () => {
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
