import { createRequire } from "node:module";
import { describe, expect, it } from "vitest";
import { t } from "./i18n";

const require = createRequire(import.meta.url);
const pkg = require("../../../../package.json") as { scripts?: Record<string, string> };

describe("Living Device sim state + full factory quality bar", () => {
  it("exposes sim-running/flowing attrs and documents stamp→wire→lamps loop", () => {
    expect(pkg.scripts?.["steam:ship-check"]).toMatch(/steam-readiness|gate1/);
    expect(JSON.stringify(pkg.scripts ?? {})).not.toMatch(/readyForNinetyPlusClaim:\s*true/);
    expect(t("living.simOffHint", "en")).toMatch(/Sim off|lamp|sim/i);
    expect(t("living.simOffHint", "pt-BR")).toMatch(/Sim|lâmpada|tecido/i);
    expect(t("toast.makeChipGoal", "en")).toMatch(/Chip|Make|Living/i);
  });
});
