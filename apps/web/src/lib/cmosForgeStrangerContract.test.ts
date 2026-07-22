
import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { missionById } from "./missions";
import { cmosInvInspectSatisfied } from "./firstHour";

const here = dirname(fileURLToPath(import.meta.url));
const forge = readFileSync(join(here, "../editor/CmosForgePanel.tsx"), "utf8");
const app = readFileSync(join(here, "../editor/CircuitStudioApp.tsx"), "utf8");

describe("CMOS forge stranger surface", () => {
  it("exposes depth levels, network, and stim hooks", () => {
    expect(forge).toMatch(/data-cmos-forge/);
    expect(forge).toMatch(/data-cmos-level=/);
    expect(forge).toMatch(/data-cmos-network/);
    expect(forge).toMatch(/data-cmos-stim-a/);
    expect(app).toMatch(/CmosForgePanel/);
    expect(app).toMatch(/sf\.cmos-inv/);
    expect(app).not.toMatch(/setInspectorTab\("design"\)/);
    expect(app).toMatch(/prefer\.includes\(x\.typeId\)/);
    expect(missionById("sf.cmos-inv")?.title).toBeTruthy();
  });

  it("inspect satisfied when forge opened or cmos level", () => {
    expect(cmosInvInspectSatisfied({ structureOk: true, forgeOpened: true })).toBe(true);
    expect(cmosInvInspectSatisfied({ structureOk: true, forgeOpened: false, implLevel: "cmos" })).toBe(true);
    expect(cmosInvInspectSatisfied({ structureOk: true, forgeOpened: false, implLevel: "gate" })).toBe(false);
  });
});
