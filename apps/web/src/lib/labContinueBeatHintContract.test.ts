import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import {
  CURRICULUM_STAGES,
  labBeatForCapsule,
  labPathBeatChunks,
} from "./curriculumStages";
import { CERTIFICATION_CAPSULE_IDS } from "./campaignPaths";
import { t } from "./i18n";

describe("lab continue hint names MIT beat (stranger pacing)", () => {
  it("labBeatForCapsule maps path steps to beat theme", () => {
    const bool = CURRICULUM_STAGES.find((s) => s.id === "boolean")!;
    const first = bool.labPath[0]!;
    const mid = bool.labPath[4]!; // beat 2 starts after 4
    const b1 = labBeatForCapsule(bool, first, "en")!;
    const b2 = labBeatForCapsule(bool, mid, "en")!;
    expect(b1.beat).toBe(1);
    expect(b1.theme).toMatch(/select/i);
    expect(b2.beat).toBe(2);
    expect(b2.theme).toMatch(/encode|decode|memory/i);
    expect(labBeatForCapsule(bool, mid, "pt-BR")!.theme).toMatch(/codificar|memória/i);
    expect(labPathBeatChunks(bool, "en").flatMap((c) => c.ids)).toContain(first);
  });

  it("wires continue-beat chrome on studio lab-hint and home continue", () => {
    expect(t("rail.continueBeat", "en")).toMatch(/Beat \{beat\}/);
    expect(t("rail.continueBeat", "en")).toMatch(/Living Device/i);
    expect(t("home.continueBeat", "pt-BR")).toMatch(/batida/i);
    const app = readFileSync(join(__dirname, "../editor/CircuitStudioApp.tsx"), "utf8");
    const home = readFileSync(join(__dirname, "../pages/HomePage.tsx"), "utf8");
    expect(app).toMatch(/labBeatForCapsule/);
    expect(app).toMatch(/data-lab-hint-beat/);
    expect(app).toMatch(/rail\.continueBeat/);
    expect(home).toMatch(/labBeatForCapsule/);
    expect(home).toMatch(/data-home-continue-beat/);
    expect(home).toMatch(/home\.continueBeat/);
  });
});
