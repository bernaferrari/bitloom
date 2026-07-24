import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { t } from "./i18n";
import { CURRICULUM_STAGES, labPathBeatChunks, stageProgressSummary } from "./curriculumStages";
import { CERTIFICATION_CAPSULE_IDS } from "./campaignPaths";

describe("home spine map lab-beat pacing (MIT stranger)", () => {
  it("exposes home beat chrome EN/PT with Living Device", () => {
    expect(t("home.beatsComplete", "en")).toMatch(/beats complete/i);
    expect(t("home.beatsComplete", "en")).toMatch(/Living Device/i);
    expect(t("home.beatsAhead", "en")).toMatch(/MIT beats/i);
    expect(t("home.beatsComplete", "pt-BR")).toMatch(/batidas/i);
    expect(t("home.beatsAhead", "pt-BR")).toMatch(/Dispositivo Vivo/i);
  });

  it("wires home spine map to labPathBeatChunks + stage beat label", () => {
    const home = readFileSync(join(__dirname, "../pages/HomePage.tsx"), "utf8");
    expect(home).toMatch(/labPathBeatChunks/);
    expect(home).toMatch(/stageProgressSummary/);
    expect(home).toMatch(/data-home-spine-beat/);
    expect(home).toMatch(/data-spine-current/);
    expect(home).toMatch(/home\.beatsComplete/);
    expect(home).toMatch(/home\.beatsAhead/);
  });

  it("current boolean stage label includes beat theme for home card", () => {
    const cert = [...CERTIFICATION_CAPSULE_IDS];
    const bool = CURRICULUM_STAGES.find((s) => s.id === "boolean")!;
    const merged = [...cert, ...bool.labPath.slice(0, 2)];
    const label = stageProgressSummary(merged, "en").label;
    expect(label).toMatch(/beat 1\/3/i);
    expect(label).toMatch(/select/i);
    expect(labPathBeatChunks(bool, "en")).toHaveLength(3);
  });
});
