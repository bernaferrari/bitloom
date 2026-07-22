
import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { hasPrimaryAssembleCoach, needsBuildRescue } from "./firstHour";
import { missionById } from "./missions";

const here = dirname(fileURLToPath(import.meta.url));
const appSrc = readFileSync(join(here, "../editor/CircuitStudioApp.tsx"), "utf8");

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
          { typeId: "C-OUTPUT", label: "Q" },
        ],
        predictionLocked: true,
        wireCount: 0,
      }),
    ).toBe(true);
    expect(appSrc).toMatch(/!hasPrimaryAssembleCoach\(activeMission\(\)\?\.id\)/);
  });
});
