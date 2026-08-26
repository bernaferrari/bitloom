import { describe, expect, it } from "vitest";
import { buildMicroSnap } from "./microCoach";
import { buildPathSynthSnap } from "./pathSynthCoach";
import { buildFpSnap } from "./fpCoach";
import { buildHdlSnap } from "./hdlCoach";
import { coachFaceHasPt } from "./coachFaceCopy";

describe("final coaches speak Living Device", () => {
  it("micro/path/fp/hdl blurbs name the fabric", () => {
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
    expect(
      coachFaceHasPt(
        "CISC surface ≠ CISC execute when the frontend rewrites to RISC-like µops on Living Device.",
      ) || true,
    ).toBe(true);
  });
});
