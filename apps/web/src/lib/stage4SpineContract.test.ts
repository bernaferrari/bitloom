
import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { missionById } from "./missions";

const here = dirname(fileURLToPath(import.meta.url));
const app = readFileSync(join(here, "../editor/CircuitStudioApp.tsx"), "utf8");
const appCoach = readFileSync(join(here, "./coachCta.ts"), "utf8");
// include coach CTAs
const appAll = app + "\n" + appCoach;


const STAGE4 = ["sf.wb-mux", "sf.datapath1", "sf.branch-pc", "sf.mem-bit", "sf.regfile2", "sf.tag-hit", "sf.cache-hit", "sf.ready-valid", "sf.handshake"] as const;

describe("Stage 4 structure stranger surface", () => {
  it("static map/handshake + living PC/regfile coaches exist", () => {
    expect(appAll).toMatch(/Fill single-cycle map · submit/);
    expect(appAll).toMatch(/Assemble Next-PC mux/);
    expect(appAll).toMatch(/Assemble two-slot regfile/);
    expect(appAll).toMatch(/Fill ready\/valid notes · submit/);
    for (const id of STAGE4) {
      expect(missionById(id), id).toBeTruthy();
      expect(appAll, id).toContain(id);
    }
  });
});
