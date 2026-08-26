import { createRequire } from "node:module";
import { describe, expect, it } from "vitest";
import { t } from "./i18n";

const require = createRequire(import.meta.url);
const pkg = require("../../../../package.json") as { scripts?: Record<string, string> };

describe("release scorecard honesty", () => {
  it("matches shipping spine and keeps Steam/parity humans honest", () => {
    expect(pkg.scripts?.["gate1:smoke"]).toMatch(/gate1|vitest|contract/i);
    expect(pkg.scripts?.["steam:ship-check"]).toMatch(/steam-readiness|gate1/);
    expect(pkg.scripts?.["steam:appid"]).toMatch(/set-steam-appid/);
    expect(JSON.stringify(pkg.scripts ?? {})).not.toMatch(/readyForNinetyPlusClaim:\s*true/);
    expect(t("settings.support", "en")).toMatch(/Support/i);
  });
});
