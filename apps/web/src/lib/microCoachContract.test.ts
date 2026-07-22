import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import {
  buildMicroSnap,
  isMicroCoachMission,
  nextMicroCase,
} from "./microCoach";

const here = dirname(fileURLToPath(import.meta.url));
const dock = readFileSync(join(here, "../editor/LabCoachDock.tsx"), "utf8");
const pol = readFileSync(join(here, "./labCoachPolicy.ts"), "utf8");

describe("micro-op ISA coach", () => {
  it("load form splits into load+add µops", () => {
    const s = buildMicroSnap("load_rm");
    expect(s.microOps.length).toBeGreaterThanOrEqual(2);
    expect(s.decodeCost).toBe("mid");
    expect(s.rvAnalog.toLowerCase()).toMatch(/ld|add/);
  });

  it("cycles cases and matches missions", () => {
    expect(nextMicroCase("jcc_fuse")).toBe("add_reg");
    expect(isMicroCoachMission("sf.x86-micro")).toBe(true);
    expect(isMicroCoachMission("sf.blink")).toBe(false);
  });

  it("dock + policy wire ISA tab", () => {
    expect(dock).toMatch(/data-isa-coach/);
    expect(dock).toMatch(/data-isa-uops/);
    expect(dock).toMatch(/labCoachTab\(\) === "isa"/);
    expect(pol).toMatch(/"isa"/);
    expect(pol).toMatch(/x86-micro/);
  });
});
