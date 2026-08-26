import { describe, expect, it } from "vitest";
import { checkMission, missionById, buildScaffoldHint } from "./missions";
import { recommendedPlaceType } from "./firstHour";
import { seedForMissionId } from "./missionSeed";

describe("sf.pri-enc I/O scaffold", () => {
  it("seed is I/O only", () => {
    expect(seedForMissionId("sf.pri-enc")).toBe("pri-enc");
    const m = missionById("sf.pri-enc")!;
    expect(recommendedPlaceType(m, [])).toBe("C-NOT");
  });

  it("sequences NOT→AND→OR", () => {
    const m = missionById("sf.pri-enc")!;
    expect(buildScaffoldHint(m)).toMatch(/Y1=A|beats/i);
    expect(recommendedPlaceType(m, [])).toBe("C-NOT");
    expect(recommendedPlaceType(m, [{ typeId: "C-NOT" }])).toBe("C-AND");
    expect(recommendedPlaceType(m, [{ typeId: "C-NOT" }, { typeId: "C-AND" }])).toBe("C-OR");
    const io = [
      { id: "a", typeId: "C-INPUT", x: 0, y: 0, label: "A" },
      { id: "b", typeId: "C-INPUT", x: 0, y: 40, label: "B" },
      { id: "y1", typeId: "C-LED", x: 200, y: 0, label: "Y1" },
      { id: "y0", typeId: "C-LED", x: 200, y: 40, label: "Y0" },
      { id: "v", typeId: "C-OUTPUT", x: 200, y: 80, label: "V" },
    ] as never[];
    const r = checkMission(m, io, [] as never[]);
    expect(r.ok).toBe(false);
    expect(r.message || "").toMatch(/Priority|NOT/i);
  });
});
