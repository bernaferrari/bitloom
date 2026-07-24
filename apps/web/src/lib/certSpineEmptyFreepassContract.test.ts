import { describe, expect, it } from "vitest";
import { checkMission, missionById } from "./missions";
import { CERTIFICATION_CAPSULE_IDS } from "./campaignPaths";

describe("cert spine empty freepass bar", () => {
  it("empty board never clears certification capsules", () => {
    const bad: string[] = [];
    for (const id of CERTIFICATION_CAPSULE_IDS) {
      const m = missionById(id);
      if (!m) {
        bad.push(`${id}:missing`);
        continue;
      }
      if (m.scaffold === "blueprint" || m.kind === "static_cert") continue; // oral desks
      const r = checkMission(m, [], []);
      if (r.ok) bad.push(id);
    }
    expect(bad, bad.join(",")).toEqual([]);
  });

  it("I/O-only board never clears living/predict cert capsules", () => {
    const io = [
      { id: "a", typeId: "C-INPUT", x: 0, y: 0, label: "A" },
      { id: "b", typeId: "C-INPUT", x: 0, y: 40, label: "B" },
      { id: "y", typeId: "C-OUTPUT", x: 200, y: 0, label: "Y" },
    ];
    const bad: string[] = [];
    for (const id of CERTIFICATION_CAPSULE_IDS) {
      const m = missionById(id);
      if (!m) continue;
      if (m.scaffold === "blueprint" || m.kind === "static_cert") continue;
      const r = checkMission(m as never, io as never, []);
      if (r.ok) bad.push(`${id}:${r.message}`);
    }
    expect(bad, bad.join(" | ")).toEqual([]);
  });
});
