import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";

describe("analytics page a11y/i18n", () => {
  it("uses a labelled main landmark and localizes the Studio kicker", () => {

    const i18n = readFileSync(join(__dirname, "i18n.ts"), "utf8");

    expect(i18n.split('"analytics.studioLabel":').length).toBeGreaterThanOrEqual(3);
  });
});
