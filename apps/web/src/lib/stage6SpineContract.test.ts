
import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { missionById } from "./missions";
import { nextMissionAfterClear } from "./nextMission";
import { teachingSpineComplete } from "./curriculumStages";
import { CERTIFICATION_CAPSULE_IDS } from "./campaignPaths";

const here = dirname(fileURLToPath(import.meta.url));
const app = readFileSync(join(here, "../editor/CircuitStudioApp.tsx"), "utf8");
const appCoach = readFileSync(join(here, "./coachCta.ts"), "utf8");
// include coach CTAs
const appAll = app + "\n" + appCoach;


const STAGE6 = ["sf.forward-mux", "sf.load-use-stall", "sf.pipe-hazard", "sf.stall-tax", "sf.cpi-reflect", "sf.path-synth"] as const;

const throughS6 = [
  ...CERTIFICATION_CAPSULE_IDS,
  "sf.alu-or",
  "sf.or-cover",
  "sf.kmap2",
  "sf.pla-sop",
  "sf.pri-enc",
  "sf.dec24",
  "sf.rom-lut",
  "sf.cmp-gt",
  "sf.fp-order",
  "sf.shift2",
  "sf.counter2",
  "sf.counter4",
  "sf.gray2",
  "sf.ring3",
  "sf.edge-rise",
  "sf.traffic",
  "sf.mutex-light",
  "sf.seq-10",
  "sf.sr-nor",
  "sf.jk-ff",
  "sf.setup-live",
  "sf.setup-hold",
  "sf.two-ff",
  "sf.meta-sync",
  "sf.uart-shift",
  "sf.alu-bit",
  "sf.alu-w4",
  "sf.add2",
  "sf.add-w4",
  "sf.cla-idea",
  "sf.reg-w4",
  "sf.alu-w8",
  "sf.wb-mux",
  "sf.datapath1",
  "sf.branch-pc",
  "sf.mem-bit",
  "sf.regfile2", "sf.tag-hit", "sf.cache-hit", "sf.ready-valid", "sf.handshake",
  "sf.rv-decode",
  "sf.rv32i-build",
  "sf.rv-explain",
  "sf.x86-micro",
  "sf.rv32i-sum",
  "sf.forward-mux", "sf.load-use-stall", "sf.pipe-hazard", "sf.stall-tax", "sf.cpi-reflect",
  "sf.path-synth",
];

describe("Stage 6 pipeline stranger surface", () => {
  it("hazard/CPI/path coaches exist", () => {
    expect(appAll).toMatch(/Fill hazard notes · submit/);
    expect(appAll).toMatch(/Fill CPI defense · submit/);
    expect(appAll).toMatch(/Fill path synthesis · submit/);
    expect(appAll).toMatch(/data-spine-complete/);
    for (const id of STAGE6) {
      expect(missionById(id), id).toBeTruthy();
      expect(appAll, id).toContain(id);
    }
  });

  it("after path-synth does not auto-chain electives", () => {
    expect(teachingSpineComplete(throughS6)).toBe(true);
    const next = nextMissionAfterClear({
      completed: throughS6,
      currentId: "sf.path-synth",
      unlockedIds: new Set([...throughS6, "sf.ring3"]),
      catalogIds: ["sf.path-synth", "sf.ring3"],
    });
    expect(next).toBeUndefined();
  });
});
