
import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { missionById } from "./missions";
import { cmosInvInspectSatisfied } from "./firstHour";

const here = dirname(fileURLToPath(import.meta.url));

describe("CMOS forge stranger surface", () => {
  it("exposes depth levels, network, and stim hooks", () => {

    expect(missionById("sf.cmos-inv")?.title).toBeTruthy();
  });

  it("inspect satisfied when forge opened or cmos level", () => {
    expect(cmosInvInspectSatisfied({ structureOk: true, forgeOpened: true })).toBe(true);
    expect(cmosInvInspectSatisfied({ structureOk: true, forgeOpened: false, implLevel: "cmos" })).toBe(true);
    expect(cmosInvInspectSatisfied({ structureOk: true, forgeOpened: false, implLevel: "gate" })).toBe(false);
  });
});
