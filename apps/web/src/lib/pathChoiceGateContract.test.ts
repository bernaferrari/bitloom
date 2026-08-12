
import { describe, expect, it } from "vitest";
import { nextMissionAfterClear } from "./nextMission";
import { CERTIFICATION_CAPSULE_IDS } from "./campaignPaths";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));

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

  });
});
