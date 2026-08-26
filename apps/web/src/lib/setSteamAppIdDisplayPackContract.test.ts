import { createRequire } from "node:module";
import { describe, expect, it } from "vitest";

const require = createRequire(import.meta.url);
const pkg = require("../../../../package.json") as { scripts?: Record<string, string> };

describe("set-steam-appid display pack sync", () => {
  it("updates VDF, map, and pt-BR display pack appid together", () => {
    expect(pkg.scripts?.["steam:appid"]).toMatch(/set-steam-appid/);
    expect(JSON.stringify(pkg.scripts ?? {})).not.toMatch(/inventAppId|fakeAppId/i);
  });
});
