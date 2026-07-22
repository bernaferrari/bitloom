
import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { CERTIFICATION_CAPSULE_IDS } from "./campaignPaths";

const here = dirname(fileURLToPath(import.meta.url));
const appSrc = readFileSync(join(here, "../editor/CircuitStudioApp.tsx"), "utf8");
const appSrcCoach = readFileSync(join(here, "./coachCta.ts"), "utf8");
// include coach CTAs
const appSrcAll = appSrc + "\n" + appSrcCoach;


/** Every certification capsule must have a stranger CTA path in the studio coach. */
describe("full Gate-1 cert 17 stranger surface", () => {
  it("lists 17 capsules", () => {
    expect(CERTIFICATION_CAPSULE_IDS).toHaveLength(17);
    expect(CERTIFICATION_CAPSULE_IDS[0]).toBe("sf.blink");
    expect(CERTIFICATION_CAPSULE_IDS[13]).toBe("sf.gate1-boss");
    expect(CERTIFICATION_CAPSULE_IDS[16]).toBe("sf.rv32i-sum");
  });

  it("coach CTAs cover every cert id family", () => {
    const needles = [
      /Build first light/,
      /Build AND/,
      /Build MUX/,
      /Build half-adder/,
      /Build full-adder · lock Sum=0 Cout=0|Assemble textbook full-adder/,
      /Build equality/,
      /Write y = a and b/,
      /Wire NOT · open CMOS|open CMOS depth/,
      /Fill static-OR notes/,
      /Fill voltage notes/,
      /Fill door-state notes/,
      /Build T-FF · lock Q=0|Build T-FF toggle/,
      /Build shift-reg · lock Q0=0 Q1=0|Build shift register/,
      /Clear Gate-1 boss|Submit boss static/,
      /Build register hold · lock Q=0|Wire register hold|Arm REGISTER/,
      /Build timed NOT · lock Y=1|Wire timed NOT|Arm NOT placement/,
      /Run Core lab Sum/,
    ];
    for (const n of needles) {
      expect(appSrcAll, String(n)).toMatch(n);
    }
    for (const id of CERTIFICATION_CAPSULE_IDS) {
      expect(appSrcAll, id).toContain(id);
    }
  });

  it("core lab finale completes mission directly", () => {
    expect(appSrcAll).toMatch(/cert finale|status\.coreLabPassCpi|status\.coreLabPassX5/);
    expect(appSrcAll).toMatch(/markCoreLabPass\("sum3"\)/);
    expect(appSrcAll).toMatch(/completeMissionFoundry\(m\)/);
  });
});
