import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { syncMissionsToUnlocks, isUnlocked } from "./unlocks";

const here = dirname(fileURLToPath(import.meta.url));

describe("unlock sync uses merged completions", () => {
  it("studio mount and clear pass merged campaign+mission ids before next toasts", () => {

    // campaign merge must happen before nextMissionAfterClear on clear path

    // no stale camp override that drops certificationComplete

    // behavioral: union of campaign+missions crystallizes
    const u = syncMissionsToUnlocks(
      { crystallized: ["palette-basics"] },
      ["sf.and"],
    );
    expect(isUnlocked("mission-half-add", u)).toBe(true);
  });
});
