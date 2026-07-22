import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { missionCopy } from "./missionCopy";
import { missionById } from "./missions";

const here = dirname(fileURLToPath(import.meta.url));
const app = readFileSync(join(here, "../editor/CircuitStudioApp.tsx"), "utf8");

describe("cleared toast i18n", () => {
  it("localizes title, nextTitle, and takeaway via missionCopy", () => {
    expect(app).toMatch(/setClearedToast\(\{[\s\S]*missionCopy\(\s*m\.id/);
    expect(app).toMatch(/nextTitle:\s*next \? \(missionCopy\(\s*next\.id/);
    expect(app).toMatch(/const copy = missionCopy\(\s*m\.id/);
    expect(app).toMatch(/copy\.goal|copy\.desire/);
    // must not assign raw m.title into cleared toast object
    expect(app).not.toMatch(/setClearedToast\(\{\s*title:\s*m\.title/);
    const m = missionById("sf.cmp-eq")!;
    const pt = missionCopy(m.id, "pt-BR", m);
    expect(pt.title).not.toBe(m.title);
    expect((pt.desire || pt.goal || pt.blurb).length).toBeGreaterThan(3);
  });
});
