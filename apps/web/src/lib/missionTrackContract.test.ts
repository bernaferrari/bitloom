import { describe, expect, it } from "vitest";
import { missionTrackOf, missionTrackI18nKey } from "./missionTrack";
import { labCoachDockAllowed } from "./labCoachPolicy";

describe("mission track badge", () => {
  it("classifies BUILD/RUN/EXPLAIN honestly", () => {
    expect(missionTrackOf({ id: "sf.rv32i-build", scaffold: "living" })).toBe("build");
    expect(missionTrackOf({ id: "sf.rv32i-sum", kind: "commission" })).toBe("run");
    expect(missionTrackOf({ id: "sf.rv-explain", scaffold: "blueprint" })).toBe("explain");
    expect(missionTrackOf({ id: "sf.and", scaffold: "living" })).toBe(null);
    expect(missionTrackOf({ id: "sf.rv32i-build", title: "Assemble RV" })).toBe("build");
    expect(missionTrackOf({ id: "sf.kmap2", kind: "static_cert", scaffold: "blueprint" })).toBe(
      "explain",
    );
    expect(missionTrackI18nKey("build")).toBe("track.build");
    expect(labCoachDockAllowed("sf.blink", 0)).toBe(false);
  });
});
