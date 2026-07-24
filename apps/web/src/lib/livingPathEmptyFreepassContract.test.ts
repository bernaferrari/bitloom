import { describe, expect, it } from "vitest";
import { checkMission, missionById } from "./missions";
import { CURRICULUM_STAGES } from "./curriculumStages";

describe("living path empty freepass bar", () => {
  it("empty board never clears living labPath capsules", () => {
    const bad: string[] = [];
    for (const st of CURRICULUM_STAGES) {
      for (const id of st.labPath ?? []) {
        const m = missionById(id);
        if (!m || m.scaffold !== "living") continue;
        const r = checkMission(m, [], []);
        if (r.ok) bad.push(id);
      }
    }
    expect(bad, bad.join(",")).toEqual([]);
  });

  it("I/O-only board never clears living labPath capsules", () => {
    const io = [
      { id: "a", typeId: "C-INPUT", x: 0, y: 0, label: "A" },
      { id: "b", typeId: "C-INPUT", x: 0, y: 40, label: "B" },
      { id: "y", typeId: "C-OUTPUT", x: 200, y: 0, label: "Y" },
    ];
    const bad: string[] = [];
    for (const st of CURRICULUM_STAGES) {
      for (const id of st.labPath ?? []) {
        const m = missionById(id);
        if (!m || m.scaffold !== "living") continue;
        const r = checkMission(m as never, io as never, []);
        if (r.ok) bad.push(id);
      }
    }
    expect(bad, bad.join(",")).toEqual([]);
  });
});
