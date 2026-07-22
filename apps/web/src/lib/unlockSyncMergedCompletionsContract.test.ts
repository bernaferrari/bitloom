import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { syncMissionsToUnlocks, isUnlocked } from "./unlocks";

const here = dirname(fileURLToPath(import.meta.url));
const app = readFileSync(join(here, "../editor/CircuitStudioApp.tsx"), "utf8");

describe("unlock sync uses merged completions", () => {
  it("studio mount and clear pass merged campaign+mission ids before next toasts", () => {
    expect(app).toMatch(/syncMissionsToUnlocks\(unlockProg\(\),\s*merged\)/);
    expect(app).toMatch(/syncMissionsToResearch\(researchProg\(\),\s*merged\)/);
    expect(app).toMatch(/completedForSync/);
    expect(app).toMatch(/syncMissionsToUnlocks\(unlockProg\(\),\s*completedForSync\)/);
    // campaign merge must happen before nextMissionAfterClear on clear path
    const clearIdx = app.indexOf("Merge campaign+mission clears BEFORE next-mission");
    const nextIdx = app.indexOf("nextMissionAfterClear({", clearIdx);
    const toastIdx = app.indexOf("setNextUnlockToast(", nextIdx);
    expect(clearIdx).toBeGreaterThan(0);
    expect(nextIdx).toBeGreaterThan(clearIdx);
    expect(toastIdx).toBeGreaterThan(nextIdx);
    expect(app.slice(nextIdx, nextIdx + 280)).toMatch(/completed:\s*completedForSync/);
    // no stale camp override that drops certificationComplete
    expect(app).not.toMatch(/const camp = \{ \.\.\.loadCampaign\(\), completed: prog\.completed \}/);
    // behavioral: union of campaign+missions crystallizes
    const u = syncMissionsToUnlocks(
      { crystallized: ["palette-basics"] },
      ["sf.and"],
    );
    expect(isUnlocked("mission-half-add", u)).toBe(true);
  });
});
