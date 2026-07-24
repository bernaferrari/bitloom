import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import {
  CURRICULUM_STAGES,
  labPathBeatChunks,
  labBeatProgress,
} from "./curriculumStages";
import { CERTIFICATION_CAPSULE_IDS } from "./campaignPaths";
import { t } from "./i18n";

describe("lab path beat groups (MIT stranger pacing)", () => {
  it("chunks every post-cert labPath into themed beats that cover the path", () => {
    for (const st of CURRICULUM_STAGES.filter((s) => s.labPath?.length)) {
      const chunks = labPathBeatChunks(st, "en");
      expect(chunks.length, st.id).toBeGreaterThan(0);
      const flat = chunks.flatMap((c) => c.ids);
      expect(flat, st.id).toEqual([...st.labPath]);
      expect(chunks[0]!.theme, st.id).toBeTruthy();
      const pt = labPathBeatChunks(st, "pt-BR");
      expect(pt[0]!.theme, st.id).toBeTruthy();
      expect(String(pt[0]!.theme).toLowerCase(), st.id).not.toEqual(String(chunks[0]!.theme).toLowerCase());
    }
  });

  it("exposes rail.labBeat EN/PT and wires beat groups in studio rail", () => {
    expect(t("rail.labBeat", "en")).toMatch(/Beat \{beat\}\/\{beats\}/);
    expect(t("rail.labBeat", "en")).toMatch(/Living Device/i);
    expect(t("rail.labBeat", "pt-BR")).toMatch(/Batida/);
    expect(t("rail.labBeat", "pt-BR")).toMatch(/Dispositivo Vivo/i);

    const app = readFileSync(join(__dirname, "../editor/CircuitStudioApp.tsx"), "utf8");
    expect(app).toMatch(/labPathBeatChunks/);
    expect(app).toMatch(/data-stage-lab-beats/);
    expect(app).toMatch(/data-lab-beat=/);
    expect(app).toMatch(/data-stage-beat-label/);
    expect(app).toMatch(/rail\.labBeat/);
  });

  it("boolean beat-2 chunk starts after first 4 lab steps", () => {
    const bool = CURRICULUM_STAGES.find((s) => s.id === "boolean")!;
    const chunks = labPathBeatChunks(bool, "en");
    expect(chunks).toHaveLength(3);
    expect(chunks[0]!.ids).toHaveLength(4);
    expect(chunks[1]!.theme).toMatch(/encode|decode|memory/i);
    const cert = [...CERTIFICATION_CAPSULE_IDS];
    const mid = labBeatProgress(bool, [...cert, ...bool.labPath.slice(0, 4)])!;
    expect(mid.beat).toBe(2);
  });
});
