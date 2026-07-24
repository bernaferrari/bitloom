import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { CURRICULUM_STAGES } from "./curriculumStages";
import { missionById } from "./missions";
import { hasPrimaryAssembleCoach } from "./firstHour";

/** One-click / CODE / specialized coaches that keep MIT path strangers unstuck. */
const COACH_MARKERS: Record<string, RegExp> = {
  "sf.or-cover": /orCoverTextbookPlan/,
  "sf.load-use-stall": /binarySpineTextbookPlan/,
  "sf.ready-valid": /binarySpineTextbookPlan/,
  "sf.tag-hit": /binarySpineTextbookPlan/,
  "sf.stall-tax": /binarySpineTextbookPlan/,
  "sf.forward-mux": /muxSpineTextbookPlan/,
  "sf.wb-mux": /muxSpineTextbookPlan/,
  "sf.two-ff": /twoFfTextbookPlan/,
  "sf.edge-rise": /edgeRiseTextbookPlan/,
  "sf.sr-nor": /srNorTextbookPlan/,
  "sf.counter2": /counter2TextbookPlan/,
  "sf.cmp-gt": /cmpGtTextbookPlan/,
  "sf.setup-live": /setupLiveTextbookPlan/,
  "sf.reg-hold": /setupLiveTextbookPlan|sf\.reg-hold/,
  "sf.seq-10": /seq10TextbookPlan/,
  "sf.rom-lut": /romLutTextbookPlan/,
  "sf.pri-enc": /priEncTextbookPlan/,
  "sf.dec24": /dec24TextbookPlan/,
  "sf.mem-bit": /memBitTextbookPlan/,
  "sf.alu-bit": /aluBitTextbookPlan/,
  "sf.jk-ff": /jkFfTextbookPlan/,
  "sf.traffic": /trafficTextbookPlan/,
  "sf.add2": /ADD2_SOLUTION|widthCodeSolution/,
  "sf.mutex-light": /MUTEX_LIGHT_SOLUTION|widthCodeSolution/,
  "sf.pla-sop": /PLA_SOP_SOLUTION/,
  "sf.alu-w4": /widthCodeSolution/,
  "sf.add-w4": /widthCodeSolution/,
  "sf.alu-w8": /widthCodeSolution/,
  "sf.alu-or": /aluOrTextbookPlan/,
  "sf.shift2": /shift2TextbookPlan/,
  "sf.counter4": /counter4TextbookPlan/,
  "sf.gray2": /gray2TextbookPlan/,
  "sf.ring3": /ring3TextbookPlan/,
  "sf.uart-shift": /uartShiftTextbookPlan/,
  "sf.reg-w4": /regW4TextbookPlan/,
  "sf.branch-pc": /branchPcTextbookPlan/,
  "sf.regfile2": /regfile2TextbookPlan/,
  "sf.rv-decode": /rvDecodeTextbookPlan/,
  "sf.rv32i-build": /rv32iBuildSpineWires|sf\.rv32i-build/,
  "sf.rv32i-sum": /runProgram|markCoreLabPass|sf\.rv32i-sum/,
};

describe("living MIT spine coach coverage (stranger softlock bar)", () => {
  it("every living labPath capsule has primary assemble coach + studio one-click/CODE path", () => {
    const app = readFileSync(join(__dirname, "../editor/CircuitStudioApp.tsx"), "utf8");
    const fh = readFileSync(join(__dirname, "firstHour.ts"), "utf8");
    const missing: string[] = [];
    for (const st of CURRICULUM_STAGES) {
      for (const id of st.labPath ?? []) {
        const m = missionById(id);
        if (m?.scaffold !== "living") continue;
        if (!hasPrimaryAssembleCoach(id)) missing.push(`${id}:primary`);
        const re = COACH_MARKERS[id];
        if (!re) {
          // allow if app has explicit mid TextbookPlan/SOLUTION block
          const hit =
            app.includes(`mid === "${id}"`) &&
            (app.includes("TextbookPlan") || app.includes("SOLUTION") || app.includes("runProgram"));
          if (!hit) missing.push(`${id}:no-marker`);
          continue;
        }
        if (!re.test(app) && !re.test(fh)) missing.push(`${id}:coach`);
      }
    }
    expect(missing, missing.join(" | ")).toEqual([]);
  });
});
