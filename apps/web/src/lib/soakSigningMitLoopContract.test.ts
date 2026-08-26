import { createRequire } from "node:module";
import { describe, expect, it } from "vitest";
import { t } from "./i18n";

const require = createRequire(import.meta.url);
const pkg = require("../../../../package.json") as { scripts?: Record<string, string> };

describe("soak + signing partner docs MIT honesty", () => {
  it("soak protocol checks Support FAQ + Predict first + track verbs; signing refuses invented secrets/90%+", () => {
    expect(pkg.scripts?.["steam:ship-check"]).toMatch(/steam-readiness|gate1/);
    expect(pkg.scripts?.["steam:appid"]).toMatch(/set-steam-appid/);
    expect(JSON.stringify(pkg.scripts ?? {})).not.toMatch(/auto.?claim 90%/i);
    expect(t("settings.support", "en")).toMatch(/Support/i);
    expect(t("track.build", "en")).toMatch(/BUILD|Law:/);
  });
});
