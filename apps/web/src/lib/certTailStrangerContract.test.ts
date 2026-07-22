
import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { CERTIFICATION_CAPSULE_IDS, nextCertificationId, certificationComplete } from "./campaignPaths";
import { missionById } from "./missions";
import { canAwardMissionClear } from "./firstHour";

const here = dirname(fileURLToPath(import.meta.url));
const app = readFileSync(join(here, "../editor/CircuitStudioApp.tsx"), "utf8");

describe("cert tail stranger path", () => {
  it("cert spine ends reg-hold → timing → rv32i-sum with path choice CTA", () => {
    expect(CERTIFICATION_CAPSULE_IDS).toEqual(expect.arrayContaining([
      "sf.reg-hold",
      "sf.timing-delay",
      "sf.rv32i-sum",
    ]));
    const head = [...CERTIFICATION_CAPSULE_IDS];
    const withoutTail = head.filter((id) => id !== "sf.rv32i-sum");
    expect(nextCertificationId(withoutTail)).toBe("sf.rv32i-sum");
    expect(certificationComplete(head)).toBe(true);
    expect(missionById("sf.reg-hold")?.scaffold).toBe("living");
    expect(missionById("sf.timing-delay")?.scaffold).toBe("timed");
    expect(app).toMatch(/data-path-continue/);
    expect(app).toMatch(/data-core-run|Core lab|markCoreLabPass/);
    expect(
      canAwardMissionClear({
        requirePrediction: true,
        scaffold: "living",
        predictionLocked: true,
        structureOk: true,
      }),
    ).toBe(true);
  });
});
