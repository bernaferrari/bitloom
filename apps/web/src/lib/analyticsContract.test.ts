import { beforeEach, describe, expect, it } from "vitest";
import { clearAnalytics, summarize, track } from "./analytics";
import { BACKUP_KEYS } from "./localBackup";

describe("local analytics for Steam QA", () => {
  beforeEach(() => {
    clearAnalytics();
  });

  it("tracks mission_complete and summarizes with byType", () => {
    track({ type: "session_start" });
    track({ type: "mission_complete", missionId: "sf.blink" });
    track({ type: "component_place", typeId: "C-NOT" });
    const s = summarize();
    expect(s.total).toBeGreaterThanOrEqual(3);
    expect(s.byType["mission_complete"]).toBe(1);
    expect(s.places).toBe(1);
    expect(s.topComponents[0]?.typeId).toBe("C-NOT");

    expect(BACKUP_KEYS).toEqual(expect.arrayContaining(["circuit-studio.analytics.v1"]));
  });
});
