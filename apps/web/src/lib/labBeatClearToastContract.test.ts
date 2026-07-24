import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import {
  CURRICULUM_STAGES,
  labBeatProgress,
  labBeatHint,
  stageClearEvent,
  currentStage,
} from "./curriculumStages";
import { CERTIFICATION_CAPSULE_IDS } from "./campaignPaths";
import { t } from "./i18n";

describe("lab beat clear toast (MIT stranger pacing)", () => {
  it("exposes toast.beatCleared EN/PT with theme + Living Device chrome", () => {
    const en = t("toast.beatCleared", "en");
    const pt = t("toast.beatCleared", "pt-BR");
    expect(en).toMatch(/^Law:/);
    expect(pt).toMatch(/^Lei:/);
    expect(en).toMatch(/Beat \{beat\}\/\{beats\} complete · \{theme\} · Living Device path/);
    expect(pt).toMatch(/Batida \{beat\}\/\{beats\} completa · \{theme\} · caminho do Dispositivo Vivo/);
  });

  it("wires labBeatProgress + labBeatHint theme on beat-boundary toast", () => {
    const app = readFileSync(join(__dirname, "../editor/CircuitStudioApp.tsx"), "utf8");
    expect(app).toMatch(/labBeatProgress/);
    expect(app).toMatch(/labBeatHint/);
    expect(app).toMatch(/toast\.beatCleared/);
    expect(app).toMatch(/afterBeat\.beat > beforeBeat\.beat/);
    expect(app).toMatch(/\{theme\}/);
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
    expect(labBeatHint(bool, 1, "en")).toMatch(/select/i);
    expect(labBeatHint(bool, 1, "pt-BR")).toMatch(/selecionar/i);
    expect(labBeatHint(bool, 2, "en")).toMatch(/encode|decode|memory/i);
  });
});
