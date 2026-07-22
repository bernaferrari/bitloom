
import { describe, expect, it } from "vitest";
import { nextMissionAfterClear } from "./nextMission";
import { CERTIFICATION_CAPSULE_IDS } from "./campaignPaths";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const app = readFileSync(join(here, "../editor/CircuitStudioApp.tsx"), "utf8");

describe("path choice gate after cert", () => {
  it("blocks Stage-1 auto-next until pathId is set", () => {
    expect(
      nextMissionAfterClear({
        completed: [...CERTIFICATION_CAPSULE_IDS],
        currentId: "sf.rv32i-sum",
        unlockedIds: new Set(["sf.alu-or", ...CERTIFICATION_CAPSULE_IDS]),
        catalogIds: ["sf.rv32i-sum", "sf.alu-or"],
        pathId: null,
      }),
    ).toBeUndefined();
    expect(app).toMatch(/pathId: (?:loadCampaign\(\)|camp)\.pathId/);
    expect(app).toMatch(/data-path-choice-toast/);
    expect(app).toMatch(/data-path-continue/);
    expect(app).toMatch(/setCampaignTick/);
    expect(app).toMatch(/pick an architecture path below|clear\.certPickPath/i);
  });
});
