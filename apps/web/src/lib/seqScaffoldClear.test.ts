
import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { checkMission, missionById, buildScaffoldHint } from "./missions";
import { recommendedPlaceType, scaffoldMissingTaughtGate } from "./firstHour";

const here = dirname(fileURLToPath(import.meta.url));
const seedSrc = readFileSync(join(here, "../editor/starterSeeds.ts"), "utf8");

function block(kind: string) {
  return seedSrc.split(`kind === "${kind}"`)[1]?.split("if (kind ===")[0] ?? "";
}

describe("sequential cert I/O scaffolds", () => {
  it("seeds are I/O only for reg-hold, shift-reg, fsm-toggle", () => {
    for (const k of ["reg-hold", "shift-reg", "fsm-toggle"] as const) {
      const b = block(k);
      expect(b, k).toMatch(/C-INPUT/);
      expect(b, k).not.toMatch(/placeComponent\([^)]*C-REGISTER/);
      expect(b, k).not.toMatch(/addWire/);
    }
    expect(block("fsm-toggle")).not.toMatch(/placeComponent\([^)]*C-XOR/);
  });

  it("structure coaches missing devices", () => {
    const hold = missionById("sf.reg-hold")!;
    expect(buildScaffoldHint(hold)).toMatch(/REGISTER/i);
    expect(recommendedPlaceType(hold, [])).toBe("C-REGISTER");
    const io = [
      { id: "d", typeId: "C-INPUT", x: 0, y: 0, label: "D" },
      { id: "c", typeId: "C-INPUT", x: 0, y: 40, label: "CLK" },
      { id: "q", typeId: "C-OUTPUT", x: 200, y: 20, label: "Q" },
    ] as never[];
    const r = checkMission(hold, io, [] as never[]);
    expect(r.ok).toBe(false);
    expect(r.message || "").toMatch(/REGISTER/i);

    const sh = missionById("sf.shift-reg")!;
    expect(recommendedPlaceType(sh, [{ typeId: "C-REGISTER" }])).toBe("C-REGISTER");
    expect(scaffoldMissingTaughtGate(sh, [{ typeId: "C-REGISTER" }])).toBe(true);
    const r2 = checkMission(sh, io, [] as never[]);
    expect(r2.ok).toBe(false);
    expect(r2.message || "").toMatch(/two REGISTER/i);

    const tog = missionById("sf.fsm-toggle")!;
    expect(recommendedPlaceType(tog, [])).toBe("C-XOR");
    const r3 = checkMission(tog, io, [] as never[]);
    expect(r3.ok).toBe(false);
    expect(r3.message || "").toMatch(/XOR|REGISTER/i);
  });
});
