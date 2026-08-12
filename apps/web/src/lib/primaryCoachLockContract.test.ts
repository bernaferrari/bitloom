
import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { missionById } from "./missions";
import { CERTIFICATION_CAPSULE_IDS } from "./campaignPaths";

const here = dirname(fileURLToPath(import.meta.url));

const appCoach = readFileSync(join(here, "./coachCta.ts"), "utf8");
// include coach CTAs

describe("primary coach locks first-row outputs", () => {

  it("cert capsules with requirePrediction have named outputs", () => {
    for (const id of CERTIFICATION_CAPSULE_IDS) {
      const m = missionById(id);
      if (!m?.requirePrediction) continue;
      expect(m.outputs.length, id).toBeGreaterThan(0);
      expect(m.rows?.[0]?.out, id).toBeTruthy();
    }
  });

});
