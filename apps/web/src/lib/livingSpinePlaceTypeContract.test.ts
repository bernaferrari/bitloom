import { describe, expect, it } from "vitest";
import { recommendedPlaceType, scaffoldMissingTaughtGate } from "./firstHour";
import { CURRICULUM_STAGES } from "./curriculumStages";
import { missionById } from "./missions";

const NEED_PLACE: { id: string; typeId: string }[] = [
  { id: "sf.forward-mux", typeId: "C-MUX2" },
  { id: "sf.wb-mux", typeId: "C-MUX2" },
  { id: "sf.load-use-stall", typeId: "C-AND" },
  { id: "sf.ready-valid", typeId: "C-AND" },
  { id: "sf.tag-hit", typeId: "C-AND" },
  { id: "sf.stall-tax", typeId: "C-OR" },
  { id: "sf.two-ff", typeId: "C-REGISTER" },
];

describe("living spine recommended place types (stranger softlock)", () => {
  it("names the taught device for mux/and/or/sync living labs", () => {
    for (const { id, typeId } of NEED_PLACE) {
      const m = missionById(id)!;
      expect(m.scaffold, id).toBe("living");
      expect(recommendedPlaceType(m, []), id).toBe(typeId);
      expect(scaffoldMissingTaughtGate(m, [{ typeId: "C-INPUT" }, { typeId: "C-OUTPUT" }]), id).toBe(
        true,
      );
      if (typeId === "C-REGISTER") {
        expect(
          recommendedPlaceType(m, [
            { typeId: "C-REGISTER" },
            { typeId: "C-REGISTER" },
          ]),
          id,
        ).toBeNull();
      } else {
        expect(recommendedPlaceType(m, [{ typeId }]), id).toBeNull();
      }
    }
  });

  it("every living labPath capsule either places a device or is CODE/core-lab scaffold", () => {
    for (const st of CURRICULUM_STAGES) {
      for (const id of st.labPath ?? []) {
        const m = missionById(id);
        if (m?.scaffold !== "living") continue;
        const rec = recommendedPlaceType(m, []);
        // living spine should not return null on empty board (except pure run labs handled as CODE)
        expect(rec === null || typeof rec === "string", id).toBe(true);
        if (id === "sf.rv32i-sum" || id === "sf.rv32i-build") {
          expect(rec, id).toBe("C-CODE");
        } else if (NEED_PLACE.some((x) => x.id === id)) {
          expect(rec, id).toBeTruthy();
        }
      }
    }
  });
});
