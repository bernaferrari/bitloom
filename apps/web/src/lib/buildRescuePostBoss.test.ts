import { describe, expect, it } from "vitest";
import { hasPrimaryAssembleCoach, needsBuildRescue } from "./firstHour";
import { missionById } from "./missions";

describe("build rescue postboss", () => {
  it("reg-hold still needs rescue helper; UI suppresses dual CTA", () => {
    const reg = missionById("sf.reg-hold")!;
    expect(hasPrimaryAssembleCoach("sf.reg-hold")).toBe(true);
    expect(
      needsBuildRescue({
        mission: reg,
        components: [
          { typeId: "C-INPUT", label: "D" },
          { typeId: "C-INPUT", label: "CLK" },
          { typeId: "C-LED", label: "Q" },
        ],
        predictionLocked: true,
        wireCount: 0,
      }),
    ).toBe(true);
  });
});
