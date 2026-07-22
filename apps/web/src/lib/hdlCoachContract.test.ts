import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import {
  buildHdlSnap,
  isHdlCoachMission,
  nextHdlCase,
} from "./hdlCoach";
import { labCoachDockAllowed, preferredLabCoachTab } from "./labCoachPolicy";

const here = dirname(fileURLToPath(import.meta.url));
const dock = readFileSync(join(here, "../editor/LabCoachDock.tsx"), "utf8");

describe("HDL code-block coach", () => {
  it("ports follow the def", () => {
    const s = buildHdlSnap("pins_count");
    expect(s.inputs).toEqual(["a", "b", "c"]);
    expect(s.outputs).toEqual(["y", "z"]);
    expect(s.pinLine).toMatch(/3 in/);
    expect(nextHdlCase("add_port")).toBe("and2");
  });

  it("mission + policy", () => {
    expect(isHdlCoachMission("sf.code-and")).toBe(true);
    expect(preferredLabCoachTab("sf.code-and")).toBe("hdl");
    expect(labCoachDockAllowed("sf.code-and", 0)).toBe(true);
  });

  it("dock mounts HDL face", () => {
    expect(dock).toMatch(/data-hdl-coach/);
    expect(dock).toMatch(/data-hdl-source/);
    expect(dock).toMatch(/data-hdl-pins/);
    expect(dock).toMatch(/labCoachTab\(\) === "hdl"/);
  });
});
