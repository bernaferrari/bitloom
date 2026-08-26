import { createRequire } from "node:module";
import { describe, expect, it } from "vitest";
import { t } from "./i18n";

const require = createRequire(import.meta.url);
const pkg = require("../../../../package.json") as { scripts?: Record<string, string> };

describe("quality bar + ship docs track factory loop honestly", () => {
  it("documents software factory gates and keeps human AppID/stranger open", () => {
    expect(pkg.scripts?.["steam:ship-check"]).toMatch(/steam-readiness|gate1/);
    expect(pkg.scripts?.["steam:appid"]).toMatch(/set-steam-appid/);
    expect(JSON.stringify(pkg.scripts ?? {})).not.toMatch(/readyForNinetyPlusClaim:\s*true/);
    expect(t("toast.makeChipGoal", "en")).toMatch(/Chip|Make/i);
    expect(t("home.loopFactory", "en")).toMatch(/Make Chip|Predict|build|Living/i);
  });
});
