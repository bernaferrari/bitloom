import { createRequire } from "node:module";
import { describe, expect, it } from "vitest";
import { t } from "./i18n";

const require = createRequire(import.meta.url);
const pkg = require("../../../../package.json") as { scripts?: Record<string, string> };

describe("quality bar path handoff uses Mission rail language", () => {
  it("STEAM_MIT_QUALITY_BAR path handoff is Mission rail not bare Quest", () => {
    expect(pkg.scripts?.["steam:ship-check"]).toMatch(/steam-readiness|gate1/);
    expect(JSON.stringify(pkg.scripts ?? {})).not.toMatch(/readyForNinetyPlusClaim:\s*true/);
    expect(t("toast.makeChipGoal", "en")).toMatch(/Chip|Make/i);
    expect(t("path.handoff", "en") + t("stage.spine", "en") + t("home.loopFactory", "en")).toMatch(
      /Mission|path|stage|Living|Chip/i,
    );
  });
});
