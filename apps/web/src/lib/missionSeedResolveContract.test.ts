import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { seedForMissionId } from "./missionSeed";

const here = dirname(fileURLToPath(import.meta.url));
const app = readFileSync(join(here, "../editor/CircuitStudioApp.tsx"), "utf8");
const home = readFileSync(join(here, "../pages/HomePage.tsx"), "utf8");
const lib = readFileSync(join(here, "missionSeed.ts"), "utf8");

describe("mission seed resolve", () => {
  it("maps common lab ids and is used by studio + home", () => {
    expect(seedForMissionId("sf.blink")).toBe("inverter");
    expect(seedForMissionId("sf.and")).toBe("and");
    expect(seedForMissionId("sf.alu-or")).toBe("alu-or");
    expect(seedForMissionId("sf.full-add")).toBe("full-add");
    expect(seedForMissionId("sf.mux21")).toBe("mux21");
    expect(seedForMissionId("sf.half-add", "half-add")).toBe("half-add");
    expect(seedForMissionId("sf.nope")).toBeUndefined();
    expect(lib).toMatch(/export function seedForMissionId/);
    expect(app).toMatch(/seedForMissionId\(m\.id, m\.seed\)/);
    expect(app).toMatch(/seedForMissionId\(active\.id, active\.seed\)/);
    expect(home).toMatch(/from "\.\.\/lib\/missionSeed"/);
    expect(home).toMatch(/seedForMissionId\(x\.id\) \?\? "blank"/);
    expect(home).not.toMatch(/function seedForMissionId/);
  });

  it("spine blueprint seeds prefer related living desk or empty board", () => {
    // explicit blank → no starter
    expect(seedForMissionId("sf.kmap2", "blank")).toBeUndefined();
    expect(seedForMissionId("sf.path-synth", "blank")).toBeUndefined();
    expect(seedForMissionId("sf.rv-explain", "blank")).toBeUndefined();
    // related living desk
    expect(seedForMissionId("sf.setup-hold", "setup-live")).toBe("setup-live");
    expect(seedForMissionId("sf.meta-sync", "two-ff")).toBe("two-ff");
    expect(seedForMissionId("sf.handshake", "ready-valid")).toBe("ready-valid");
    expect(seedForMissionId("sf.cache-hit", "tag-hit")).toBe("tag-hit");
    expect(seedForMissionId("sf.pipe-hazard", "load-use-stall")).toBe("load-use-stall");
    expect(seedForMissionId("sf.cla-idea", "add-w4")).toBe("add-w4");
    expect(seedForMissionId("sf.datapath1", "wb-mux")).toBe("wb-mux");
    expect(seedForMissionId("sf.cpi-reflect", "stall-tax")).toBe("stall-tax");
    // alias fallback when catalog omits
    expect(seedForMissionId("sf.setup-hold")).toBe("setup-live");
    expect(seedForMissionId("sf.rv32i-sum")).toBe("rv32i-core");
    expect(seedForMissionId("sf.sipo2")).toBe("sipo");
  });
});
