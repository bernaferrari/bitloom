import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { buildSetupHoldSnap, type ShPhase } from "./setupHoldCoach";
import { localizeCoachFace } from "./coachFaceCopy";

const here = dirname(fileURLToPath(import.meta.url));
const dock = readFileSync(join(here, "../editor/LabCoachDock.tsx"), "utf8");

const PHASES: ShPhase[] = [
  "idle",
  "d_early",
  "at_edge",
  "d_late_hold",
  "hold_fail",
  "setup_fail",
];

describe("setup/hold status titles PT", () => {
  it("dock localizes buildSetupHoldSnap titles in status()", () => {
    expect(dock).toMatch(/status\(localizeCoachFace\(buildSetupHoldSnap/);
    expect(dock).not.toMatch(/status\(buildSetupHoldSnap\(/);
  });

  it("every phase title has calm pt-BR face", () => {
    for (const ph of PHASES) {
      const snap = buildSetupHoldSnap(ph, "pt-BR");
      const pt = localizeCoachFace(snap.title, "pt-BR");
      expect(pt.length, ph).toBeGreaterThan(3);
      expect(pt.toLowerCase(), ph).not.toMatch(
        /^(quiet before arm|hold violation|setup violation|d arrives with margin)$/,
      );
      if (ph === "hold_fail") expect(pt.toLowerCase()).toMatch(/hold|violação|violacao/);
      if (ph === "setup_fail") expect(pt.toLowerCase()).toMatch(/setup|violação|violacao/);
      if (ph === "idle") expect(pt.toLowerCase()).toMatch(/quieto|armar|antes/);
    }
    expect(localizeCoachFace("Hold violation", "en")).toBe("Hold violation");
  });
});
