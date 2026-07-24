import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import {
  CURRICULUM_STAGES,
  labBeatProgress,
  stageClearEvent,
  currentStage,
} from "./curriculumStages";
import { CERTIFICATION_CAPSULE_IDS } from "./campaignPaths";

describe("lab beat clear toast (MIT stranger pacing)", () => {
  it("exposes toast.beatCleared EN/PT with Living Device chrome", () => {
    const i18n = readFileSync(join(__dirname, "i18n.ts"), "utf8");
    expect(i18n).toMatch(
      /"toast\.beatCleared":\s*"Beat \{beat\}\/\{beats\} complete · Living Device path"/,
    );
    expect(i18n).toMatch(
      /"toast\.beatCleared":\s*"Batida \{beat\}\/\{beats\} concluída · caminho do Dispositivo Vivo"/,
    );
  });

  it("wires labBeatProgress beat-boundary toast after mission clear", () => {
    const app = readFileSync(join(__dirname, "../editor/CircuitStudioApp.tsx"), "utf8");
    expect(app).toMatch(/labBeatProgress/);
    expect(app).toMatch(/toast\.beatCleared/);
    expect(app).toMatch(/afterBeat\.beat > beforeBeat\.beat/);
  });

  it("detects beat advance inside boolean without stage clear", () => {
    const cert = [...CERTIFICATION_CAPSULE_IDS];
    const bool = CURRICULUM_STAGES.find((s) => s.id === "boolean")!;
    // beat sizes [4,3,3] — complete first 4 lab steps => beat 1 done, still boolean stage
    const afterBeat1 = [...cert, ...bool.labPath.slice(0, 4)];
    const before = [...cert, ...bool.labPath.slice(0, 3)];
    expect(stageClearEvent(before, afterBeat1, "en")).toBeNull();
    const b0 = labBeatProgress(currentStage(before), before)!;
    const b1 = labBeatProgress(currentStage(afterBeat1), afterBeat1)!;
    expect(b1.beat).toBeGreaterThan(b0.beat);
    expect(b0.beat).toBe(1);
    expect(b1.beat).toBe(2);
  });
});
