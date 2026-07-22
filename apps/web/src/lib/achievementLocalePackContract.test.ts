import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { ACHIEVEMENTS } from "./achievements";
import { achievementCopy, achievementCopyCoverageIds } from "./achievementCopy";

const here = dirname(fileURLToPath(import.meta.url));
const root = join(here, "../../../..");

describe("achievement locale pack", () => {
  it("in-app PT covers every achievement and Steamworks pt-BR pack matches", () => {
    const cov = new Set(achievementCopyCoverageIds());
    expect(cov.size).toBe(ACHIEVEMENTS.length);
    for (const a of ACHIEVEMENTS) {
      expect(cov.has(a.id), a.id).toBe(true);
      const pt = achievementCopy(a.id, "pt-BR", a);
      expect(pt.title.length).toBeGreaterThan(2);
      expect(pt.title).not.toBe(a.title);
    }

    const pack = JSON.parse(
      readFileSync(join(root, "apps/desktop/steam/achievements.display.pt-BR.json"), "utf8"),
    );
    const map = JSON.parse(
      readFileSync(join(root, "apps/desktop/steam/achievements.map.json"), "utf8"),
    );
    expect(pack.achievements.length).toBe(map.achievements.length);
    const byId = new Map(pack.achievements.map((x: { local_id: string }) => [x.local_id, x]));
    for (const a of ACHIEVEMENTS) {
      const row = byId.get(a.id) as {
        display_pt_BR: string;
        display_en: string;
      };
      expect(row, a.id).toBeTruthy();
      expect(row.display_pt_BR).toBe(achievementCopy(a.id, "pt-BR", a).title);
      expect(row.display_pt_BR).not.toBe(row.display_en);
    }

    // App surfaces use achievementCopy
    const app = readFileSync(join(here, "../editor/CircuitStudioApp.tsx"), "utf8");
    expect(app).toMatch(/achievementCopy\(/);
  });
});
