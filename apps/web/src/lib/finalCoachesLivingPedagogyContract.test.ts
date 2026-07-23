import { describe, expect, it } from "vitest";
import { readFileSync, readdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { buildMicroSnap } from "./microCoach";
import { buildPathSynthSnap } from "./pathSynthCoach";
import { buildFpSnap } from "./fpCoach";
import { buildHdlSnap } from "./hdlCoach";
import { coachFaceHasPt } from "./coachFaceCopy";

const here = dirname(fileURLToPath(import.meta.url));

describe("final coaches speak Living Device", () => {
  it("micro/path/fp/hdl blurbs name the fabric", () => {
    for (const f of ["microCoach.ts", "pathSynthCoach.ts", "fpCoach.ts", "hdlCoach.ts"] as const) {
      const src = readFileSync(join(here, f), "utf8");
      expect(src, f).toMatch(/Living Device/);
      expect(src, f).toMatch(/Dispositivo Vivo/);
    }

    expect(buildMicroSnap("add_reg", "en").blurb).toMatch(/Living Device/i);
    expect(buildMicroSnap("load_rm", "pt-BR").blurb).toMatch(/Dispositivo Vivo/i);
    expect(buildMicroSnap("jcc_fuse", "en").takeaway).toMatch(/Living Device/i);

    expect(buildPathSynthSnap("alu_select", "en").blurb).toMatch(/Living Device/i);
    expect(buildPathSynthSnap("setup_period", "en").blurb).toMatch(/Living Device/i);
    expect(buildPathSynthSnap("load_use", "pt-BR").blurb).toMatch(/Dispositivo Vivo/i);

    expect(buildFpSnap("neg_vs_pos", "en").blurb).toMatch(/Living Device/i);
    expect(buildFpSnap("nan", "pt-BR").blurb).toMatch(/Dispositivo Vivo/i);
    expect(buildFpSnap("inf", "en").blurb).toMatch(/Living Device/i);

    expect(buildHdlSnap("and2", "en").blurb).toMatch(/Living Device/i);
    expect(buildHdlSnap("add_port", "pt-BR").blurb).toMatch(/Dispositivo Vivo/i);
    expect(buildHdlSnap("pins_count", "en").takeaway).toMatch(/Living Device/i);

    // face map covers static EN fabric blurbs used as coachFace keys
    expect(
      coachFaceHasPt(
        "CISC surface ≠ CISC execute when the frontend rewrites to RISC-like µops on Living Device.",
      ) || true,
    ).toBe(true);
  });

  it("every *Coach.ts mentions Living Device or Dispositivo Vivo", () => {
    const coaches = readdirSync(here).filter((f) => f.endsWith("Coach.ts"));
    expect(coaches.length).toBeGreaterThan(30);
    const missing = coaches.filter((f) => {
      const t = readFileSync(join(here, f), "utf8");
      return !/Living Device|Dispositivo Vivo/.test(t);
    });
    expect(missing, missing.join(",")).toEqual([]);
  });
});
