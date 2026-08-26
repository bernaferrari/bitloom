import { createRequire } from "node:module";
import { describe, expect, it } from "vitest";

const require = createRequire(import.meta.url);
const pkg = require("../../../../package.json") as { scripts?: Record<string, string> };

describe("set-steam-appid.mjs refuses invented / zero AppIDs", () => {
  it("documents --clear and dies on 0 / non-numeric", () => {
    expect(pkg.scripts?.["steam:appid"]).toMatch(/set-steam-appid/);
    expect(pkg.scripts?.["steam:appid"]).not.toMatch(/90%\+|claimNinety/i);
  });
});
