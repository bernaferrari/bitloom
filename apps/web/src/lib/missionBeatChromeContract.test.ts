import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { t } from "./i18n";
import { CURRICULUM_STAGES, labBeatForCapsule, currentStage } from "./curriculumStages";
import { CERTIFICATION_CAPSULE_IDS } from "./campaignPaths";

describe("active mission + next CTAs name MIT lab beat", () => {
  it("exposes mission/clear/stuck/next beat chrome EN/PT", () => {
    expect(t("mission.labBeat", "en")).toMatch(/Beat \{beat\}/);
    expect(t("mission.labBeat", "en")).toMatch(/Living Device/i);
    expect(t("mission.labBeat", "pt-BR")).toMatch(/Batida/);
    expect(t("clear.nextLabBeat", "en")).toMatch(/beat \{beat\}/i);
    expect(t("stuck.labPathBeat", "pt-BR")).toMatch(/batida/i);
    expect(t("toast.nextMissionBeat", "en")).toMatch(/Living Device/i);
  });

  it("wires MissionPanel + clear/next/stuck surfaces", () => {
    const panel = readFileSync(join(__dirname, "../editor/MissionPanel.tsx"), "utf8");
    const app = readFileSync(join(__dirname, "../editor/CircuitStudioApp.tsx"), "utf8");
    expect(panel).toMatch(/labBeatForCapsule/);
    expect(panel).toMatch(/data-mission-beat/);
    expect(panel).toMatch(/mission\.labBeat/);
    expect(app).toMatch(/toast\.nextMissionBeat/);
    expect(app).toMatch(/clear\.nextLabBeat/);
    expect(app).toMatch(/stuck\.labPathBeat/);
  });

  it("next path capsule after cert maps to boolean beat 1", () => {
    const cert = [...CERTIFICATION_CAPSULE_IDS];
    const st = currentStage(cert)!;
    expect(st.id).toBe("boolean");
    const step = st.labPath[0]!;
    const b = labBeatForCapsule(st, step, "en")!;
    expect(b.beat).toBe(1);
    expect(b.theme).toMatch(/select/i);
  });
});
