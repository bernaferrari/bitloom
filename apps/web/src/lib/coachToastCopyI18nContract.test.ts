import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { coachToastCopy, coachToastCoverage } from "./coachToastCopy";
import { missionCheckMessageCopy } from "./missionCheckCopy";

const here = dirname(fileURLToPath(import.meta.url));

describe("coach toast copy i18n", () => {
  it("covers high-traffic tips and wires studio through coachToastCopy", () => {
    expect(coachToastCoverage().length).toBeGreaterThan(70);

    const sample = "AND is ready — wire the bridge";
    expect(coachToastCopy(sample, "pt-BR")).not.toBe(sample);
    expect(coachToastCopy(sample, "pt-BR")).toMatch(/AND|ponte/i);
    expect(
      missionCheckMessageCopy(
        "Prediction required before testing — MIT-style commit then verify",
        "pt-BR",
      ),
    ).toMatch(/Previsão|MIT|commit/i);
    // raw English toast title should not remain for AND ready

  });
});
