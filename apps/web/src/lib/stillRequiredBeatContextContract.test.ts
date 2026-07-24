import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import {
  CURRICULUM_STAGES,
  remainingRequiredInCurrentStage,
} from "./curriculumStages";
import { CERTIFICATION_CAPSULE_IDS } from "./campaignPaths";
import { t } from "./i18n";

describe("still-required chips carry MIT lab-beat context", () => {
  it("annotates remaining required with beat index + theme", () => {
    const cert = [...CERTIFICATION_CAPSULE_IDS];
    // boolean stage just unlocked — all required still open
    const left = remainingRequiredInCurrentStage(cert, "en");
    expect(left.length).toBeGreaterThan(0);
    const withBeat = left.filter((x) => x.beat != null);
    expect(withBeat.length).toBeGreaterThan(0);
    expect(withBeat[0]!.beat).toBeGreaterThanOrEqual(1);
    expect(withBeat[0]!.beatTheme).toBeTruthy();

    const pt = remainingRequiredInCurrentStage(cert, "pt-BR");
    expect(pt[0]!.beatTheme).toBeTruthy();
    expect(String(pt[0]!.beatTheme)).not.toEqual(String(withBeat[0]!.beatTheme));
  });

  it("exposes rail.requiredBeat and wires home + studio chips", () => {
    expect(t("rail.requiredBeat", "en")).toMatch(/Beat \{beat\}\/\{beats\}/);
    expect(t("rail.requiredBeat", "pt-BR")).toMatch(/Batida/);
    const app = readFileSync(join(__dirname, "../editor/CircuitStudioApp.tsx"), "utf8");
    const home = readFileSync(join(__dirname, "../pages/HomePage.tsx"), "utf8");
    expect(app).toMatch(/data-stage-required-beat/);
    expect(app).toMatch(/rail\.requiredBeat/);
    expect(home).toMatch(/data-home-still-required-beat/);
    expect(home).toMatch(/rail\.requiredBeat/);
  });
});
