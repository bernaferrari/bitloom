
import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { CURRICULUM_STAGES, nextLabPathStep } from "./curriculumStages";
import { CERTIFICATION_CAPSULE_IDS } from "./campaignPaths";
import { missionById } from "./missions";

const here = dirname(fileURLToPath(import.meta.url));
const app = readFileSync(join(here, "../editor/CircuitStudioApp.tsx"), "utf8");

describe("post-cert Stage-1 stranger path", () => {
  it("Boolean craft opens on alu-or and pause is discoverable", () => {
    const s1 = CURRICULUM_STAGES.find((s) => s.index === 1)!;
    expect(s1.labPath[0]).toBe("sf.alu-or");
    expect(s1.requiredIds).toContain("sf.alu-or");
    expect(missionById("sf.alu-or")?.title).toMatch(/XOR|OR|ALU/i);
    expect(CERTIFICATION_CAPSULE_IDS).toHaveLength(17);
    expect(app).toMatch(/data-path-continue/);
    expect(app).toMatch(/data-studio-pause/);
    expect(app).toMatch(/data-pause-overlay/);
    expect(app).toMatch(/data-stuck-help/);
    expect(
      nextLabPathStep([...CERTIFICATION_CAPSULE_IDS, "sf.alu-or"], "sf.alu-or"),
    ).toBe("sf.or-cover");
  });
});
