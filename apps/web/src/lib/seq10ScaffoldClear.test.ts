import { describe, expect, it } from "vitest";
import { checkMission, missionById, buildScaffoldHint } from "./missions";
import { recommendedPlaceType } from "./firstHour";

describe("sf.seq-10 I/O scaffold", () => {
  it("seed is I/O only", () => {
    const m = missionById("sf.seq-10")!;
    expect(m).toBeTruthy();
    expect(recommendedPlaceType(m, [])).toBe("C-REGISTER");
  });

  it("sequences REG→NOT→AND", () => {
    const m = missionById("sf.seq-10")!;
    expect(buildScaffoldHint(m)).toMatch(/10|REGISTER|prev/i);
    expect(recommendedPlaceType(m, [])).toBe("C-REGISTER");
    expect(recommendedPlaceType(m, [{ typeId: "C-REGISTER" }])).toBe("C-NOT");
    expect(recommendedPlaceType(m, [{ typeId: "C-REGISTER" }, { typeId: "C-NOT" }])).toBe("C-AND");
    const io = [
      { id: "a", typeId: "C-INPUT", x: 0, y: 0, label: "A" },
      { id: "c", typeId: "C-INPUT", x: 0, y: 40, label: "CLK" },
      { id: "y", typeId: "C-LED", x: 200, y: 20, label: "Y" },
    ] as never[];
    const r = checkMission(m, io, [] as never[]);
    expect(r.ok).toBe(false);
    expect(r.message || "").toMatch(/Seq-10|REGISTER/i);
  });
});
