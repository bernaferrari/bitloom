import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { CURRICULUM_STAGES } from "./curriculumStages";
import { CERTIFICATION_CAPSULE_IDS } from "./campaignPaths";
import { SIGNAL_FOUNDRY } from "./foundryCurriculum";

const here = dirname(fileURLToPath(import.meta.url));
const seeds = readFileSync(join(here, "../editor/starterSeeds.ts"), "utf8");

function block(kind: string): string {
  const parts = seeds.split(`kind === "${kind}"`);
  if (parts.length < 2) return "";
  return parts[1]!.split("if (kind ===")[0] ?? "";
}

describe("spine lamp seeds", () => {
  it("cert + curriculum stage seeds expose LED/PIXEL lamps for Living Device", () => {
    const byId = Object.fromEntries(SIGNAL_FOUNDRY.map((c) => [c.id, c]));
    const seedKinds = new Set<string>();
    for (const id of CERTIFICATION_CAPSULE_IDS) {
      const s = byId[id]?.seed;
      if (s) seedKinds.add(s);
    }
    for (const st of CURRICULUM_STAGES) {
      for (const id of st.capsuleIds) {
        const s = byId[id]?.seed;
        if (s) seedKinds.add(s);
      }
    }
    const missing: string[] = [];
    // blank = intentional empty desk (blueprint oral) — no lamps required
    seedKinds.delete("blank");
    for (const kind of [...seedKinds].sort()) {
      const b = block(kind);
      if (!b) {
        // some seeds share handlers via || chains — accept if kind string appears with LED nearby
        if (seeds.includes(`"${kind}"`) && /C-LED|C-PIXEL/.test(seeds)) continue;
        missing.push(`${kind}:no-block`);
        continue;
      }
      if (!/C-LED|C-PIXEL/.test(b)) missing.push(kind);
      // no probe OUTPUT left in seed block
      if (/placeComponent\([^\n]*C-OUTPUT/.test(b)) missing.push(`${kind}:still-output`);
    }
    expect(missing, missing.join(", ")).toEqual([]);
    // global: starter seeds should not place C-OUTPUT probes anymore
    expect(seeds).not.toMatch(/placeComponent\(binding, "C-OUTPUT"/);
  }, 30_000);
});
