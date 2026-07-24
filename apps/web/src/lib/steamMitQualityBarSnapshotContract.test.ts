import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const root = join(here, "../../../..");

describe("STEAM_MIT quality bar snapshot honesty", () => {
  it("tracks automated spine with stable floors and keeps 90%+ human-only", () => {
    const doc = readFileSync(join(root, "apps/web/docs/STEAM_MIT_QUALITY_BAR.md"), "utf8");
    expect(doc).toMatch(/Remaining ship blockers/);
    expect(doc).toMatch(/readyForNinetyPlusClaim/);
    expect(doc).toMatch(/false/);
    expect(doc).toMatch(/9[0-9]\d\+|1[0-9]{3}\+/);
    expect(doc).toMatch(/1[6-9][0-9]\d\+|20\d{2}\+/);
    expect(doc).toMatch(/[4-9]\d{2}\+/); // stranger-quality pack floor
    expect(doc).toMatch(/38\/38/);
    expect(doc).toMatch(/69\/69|61\/61/); // foundry tip coverage floor
    expect(doc).toMatch(/supportFaqInAppContract|In-app support FAQ/);
    expect(doc).toMatch(/spine:smoke/);
    expect(doc).toMatch(/STRANGER_PANEL/);
    expect(doc).toMatch(/Do \*\*not\*\* claim Steam 90%\+|Do not claim Steam 90%\+/i);
    expect(doc).toMatch(/lab coaches locale-complete/);
    expect(doc).not.toMatch(
      /stranger-quality contract pack reported by `steam-readiness\.mjs` \(11\/11\)/,
    );
    expect(doc).not.toMatch(/\*\*57[0-9]\*\* contract files \/ \*\*12[0-9]{2}\*\* tests/);
  });
});
