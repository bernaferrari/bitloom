import { describe, expect, it } from "vitest";
import { coachToastCopy, coachToastCoverage } from "./coachToastCopy";
import { missionCheckMessageCopy } from "./missionCheckCopy";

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
  });
});
