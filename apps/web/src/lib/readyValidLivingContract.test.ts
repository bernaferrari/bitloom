import { describe, expect, it } from "vitest";
import { SIGNAL_FOUNDRY } from "./foundryCurriculum";
import { CURRICULUM_STAGES } from "./curriculumStages";
import { seedForMissionId } from "./missionSeed";
import { notTipForMission } from "./notTip";
import { isHandshakeCoachMission } from "./handshakeCoach";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

describe("living ready/valid fire lab (handshake pedagogy)", () => {
  it("wires FIRE = VALID ∧ READY into structure spine on Living Device", () => {
    const cap = SIGNAL_FOUNDRY.find((c) => c.id === "sf.ready-valid");
    expect(cap).toBeTruthy();
    expect(cap!.scaffold).toBe("living");
    expect(cap!.domainId).toBe("interconnect");
    expect(cap!.goal).toMatch(/VALID|READY|FIRE/);
    expect(`${cap!.desire} ${cap!.blurb}`).toMatch(/Living Device/i);
    expect(cap!.rows.some((r) => r.out.FIRE === "1")).toBe(true);
    expect(seedForMissionId("sf.ready-valid")).toBe("ready-valid");
    expect(isHandshakeCoachMission("sf.ready-valid")).toBe(true);

    const st = CURRICULUM_STAGES.find((s) => s.id === "structure")!;
    expect(st.labPath).toContain("sf.ready-valid");
    expect(st.requiredIds).toContain("sf.ready-valid");
    expect(st.capsuleIds).toContain("sf.ready-valid");
    // living fire before static handshake boss
    const iLive = st.labPath.indexOf("sf.ready-valid");
    const iBoss = st.labPath.indexOf("sf.handshake");
    expect(iLive).toBeGreaterThanOrEqual(0);
    expect(iBoss).toBeGreaterThan(iLive);

    expect(notTipForMission("sf.ready-valid", "en")?.blurb).toMatch(/Living Device/i);
    expect(notTipForMission("sf.ready-valid", "pt-BR")?.blurb).toMatch(/Dispositivo Vivo/i);

    const seeds = readFileSync(
      join(dirname(fileURLToPath(import.meta.url)), "../editor/starterSeeds.ts"),
      "utf8",
    );
    expect(seeds).toMatch(/ready-valid/);
    expect(seeds).toMatch(/FIRE = VALID/);
    expect(seeds).toMatch(/Living Device/);
  });
});
