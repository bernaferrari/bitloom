import { createRequire } from "node:module";
import { describe, expect, it } from "vitest";
import { t } from "./i18n";
import { supportFaqCoverageIds } from "./supportFaq";

const require = createRequire(import.meta.url);
const pkg = require("../../../../package.json") as { scripts?: Record<string, string> };

describe("SHIP_CHECKLIST software vs human split", () => {
  it("checks off in-app/depot support + store copy; keeps AppID/signing/humans open", () => {
    expect(pkg.scripts?.["steam:ship-check"]).toMatch(/steam-readiness|gate1/);
    expect(pkg.scripts?.["steam:appid"]).toMatch(/set-steam-appid/);
    expect(supportFaqCoverageIds()).toContain("softlock");
    expect(t("settings.support", "en")).toMatch(/Support/i);
  });
});
