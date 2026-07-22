import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { missionCopy } from "./missionCopy";
import { missionById } from "./missions";

const here = dirname(fileURLToPath(import.meta.url));
const app = readFileSync(join(here, "../editor/CircuitStudioApp.tsx"), "utf8");

describe("mission cleared toast title i18n", () => {
  it("uses missionCopy for cleared title, not raw EN m.title", () => {
    expect(app).toMatch(/status\.missionCleared/);
    expect(app).toMatch(/missionCopy\(\s*m\.id/);
    expect(app).not.toMatch(/status\.missionCleared"[^\n]{0,40}m\.title\)/);
    const m = missionById("sf.cmp-eq");
    expect(m).toBeTruthy();
    const pt = missionCopy(m!.id, "pt-BR", m!);
    expect(pt.title).toBeTruthy();
    expect(pt.title).not.toBe(m!.title);
  });
});
