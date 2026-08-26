import { createRequire } from "node:module";
import { describe, expect, it } from "vitest";
import { t } from "./i18n";
import { supportFaqCoverageIds } from "./supportFaq";

const require = createRequire(import.meta.url);
const pkg = require("../../../../package.json") as { scripts?: Record<string, string> };

describe("SHIP_CHECKLIST honesty", () => {
  it("requires ship-check, in-app FAQ, and human 90% gates", () => {
    expect(pkg.scripts?.["steam:ship-check"]).toMatch(/steam-readiness|gate1/);
    expect(JSON.stringify(pkg.scripts ?? {})).not.toMatch(/auto.?claim 90%|90%\+.*automatic/i);
    expect(supportFaqCoverageIds().length).toBeGreaterThan(0);
    expect(t("settings.support", "en")).toMatch(/Support/i);
  });
});
