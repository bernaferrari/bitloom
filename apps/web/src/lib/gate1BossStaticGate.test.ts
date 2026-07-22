
import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const app = readFileSync(join(here, "../editor/CircuitStudioApp.tsx"), "utf8");

describe("gate1-boss static finale gate", () => {
  it("runMissionCheck never completes boss on structure alone", () => {
    const start = app.indexOf(
      'if (m.id === "sf.gate1-boss") {\n        if (bossPhase() === "living")',
    );
    expect(start).toBeGreaterThan(0);
    const end = app.indexOf(
      "completeMissionFoundry(m);\n      // completeMissionFoundry already celebrates",
      start,
    );
    expect(end).toBeGreaterThan(start);
    const block = app.slice(start, end);
    expect(block).toMatch(/enterBossStaticFinale/);
    expect(block).toMatch(/return result/);
    expect(block).not.toMatch(/completeMissionFoundry/);
  });

  it("no living-only fallthrough to completeMissionFoundry remains", () => {
    expect(app).not.toMatch(
      /sf\.gate1-boss" && bossPhase\(\) === "living"\) \{\s*enterBossStaticFinale\(\);\s*\} else if/,
    );
  });

  it("blueprint submit remains a completion path for boss", () => {
    const i = app.indexOf('if (m.id === "sf.gate1-boss") setBossPhase("static")');
    expect(i).toBeGreaterThan(0);
    expect(app.slice(i, i + 450)).toMatch(/completeMissionFoundry/);
  });
});
