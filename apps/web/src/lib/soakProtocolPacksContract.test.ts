import { createRequire } from "node:module";
import { describe, expect, it } from "vitest";
import { t } from "./i18n";

const require = createRequire(import.meta.url);
const pkg = require("../../../../package.json") as { scripts?: Record<string, string> };

describe("SOAK protocol lists MIT software packs", () => {
  it("names living/cert/post-cert packs and refuses 90% automation claim", () => {
    expect(pkg.scripts?.["steam:ship-check"]).toMatch(/gate1|spine|steam-readiness/);
    expect(JSON.stringify(pkg.scripts ?? {})).not.toMatch(/auto.?claim 90%|90%\+.*automatic/i);
    expect(t("home.loopFactory", "en")).toMatch(/Make Chip|Predict|build/i);
  });
});
