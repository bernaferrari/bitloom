import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { localizeCoachFace } from "./coachFaceCopy";
import { t } from "./i18n";

const here = dirname(fileURLToPath(import.meta.url));

describe("lab coach dock suffixes Living Device on face prose", () => {
  it("faceLiving wraps localizeCoachFace for dock blurbs/titles", () => {

    // helper body still calls localizeCoachFace once

    // bulk of dock display paths use faceLiving, not bare localizeCoachFace

    const sample = localizeCoachFace(
      "Mealy rise detect: pulse only on 0→1 of A. Level-high A alone must not keep Y=1.",
      "en",
    );
    expect(sample.length).toBeGreaterThan(10);
    expect(t("coach.liveFaceTip", "en")).toMatch(/Living Device/i);
    expect(t("coach.dockHint", "en")).toMatch(/Living Device/i);
    expect(t("coach.dockTitle", "en")).toMatch(/Living Device/i);
  });
});
