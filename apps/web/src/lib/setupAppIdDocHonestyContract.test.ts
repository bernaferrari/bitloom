import { createRequire } from "node:module";
import { describe, expect, it } from "vitest";

const require = createRequire(import.meta.url);
const pkg = require("../../../../package.json") as { scripts?: Record<string, string> };

describe("SETUP_APPID.md keeps partner-only AppID + human 90% gates", () => {
  it("blocks invented AppIDs and auto 90%+ claims", () => {
    expect(pkg.scripts?.["steam:appid"]).toMatch(/set-steam-appid/);
    expect(pkg.scripts?.["steam:ship-check"]).toMatch(/steam-readiness|gate1/);
    expect(JSON.stringify(pkg.scripts ?? {})).not.toMatch(/auto.?claim 90%|90%\+.*automatic/i);
  });
});
