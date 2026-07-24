import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const app = readFileSync(join(here, "../editor/CircuitStudioApp.tsx"), "utf8");
const dock = readFileSync(join(here, "../editor/LabCoachDock.tsx"), "utf8");
const src = app + "\n" + dock;

describe("coach apply-to-board handoff", () => {
  it("dock exposes apply CTA", () => {
    expect(dock).toMatch(/data-coach-apply/);
    expect(dock).toMatch(/onApplyBoard/);
    expect(dock).toMatch(/coach\.applyLabSeed|Apply lab seed/);
  });

  it("studio seeds mission board from coach", () => {
    expect(app).toMatch(/onApplyBoard/);
    expect(app).toMatch(/seedMissionBoard\(m/);
    expect(src).toMatch(/data-coach-apply/);
  });

  it("single wall meter host", () => {
    const hosts = app.match(/data-wall-meter(?![-a-z])/g) ?? [];
    expect(hosts.length).toBe(1);
  });
});
