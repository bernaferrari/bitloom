import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { t } from "./i18n";
import { CURRICULUM_STAGES, labBeatForCapsule, currentStage } from "./curriculumStages";
import { CERTIFICATION_CAPSULE_IDS } from "./campaignPaths";

describe("stage-toast go CTA names MIT lab beat", () => {
  it("exposes toast.stageStartBeat EN/PT with Living Device", () => {
    expect(t("toast.stageStartBeat", "en")).toMatch(/Start beat \{beat\}/i);
    expect(t("toast.stageStartBeat", "en")).toMatch(/Living Device/i);
    expect(t("toast.stageStartBeat", "pt-BR")).toMatch(/batida/i);
    expect(t("toast.stageStartBeat", "pt-BR")).toMatch(/Dispositivo Vivo/i);
  });

  it("wires data-stage-toast-beat on studio stage clear toast", () => {
    const app = readFileSync(join(__dirname, "../editor/CircuitStudioApp.tsx"), "utf8");
    expect(app).toMatch(/data-stage-toast-beat/);
    expect(app).toMatch(/toast\.stageStartBeat/);
    expect(app).toMatch(/labBeatForCapsule\([\s\S]*?stageToastNextId/);
  });

  it("maps first boolean lab step to beat 1 theme after cert", () => {
    const cert = [...CERTIFICATION_CAPSULE_IDS];
    const st = currentStage(cert)!;
    expect(st.id).toBe("boolean");
    const step = st.labPath[0]!;
    const b = labBeatForCapsule(st, step, "en")!;
    expect(b.beat).toBe(1);
    expect(b.theme).toMatch(/select/i);
  });
});
