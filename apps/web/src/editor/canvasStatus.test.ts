import { describe, expect, it } from "vitest";
import { canvasStatus } from "./canvasStatus";
import type { CanvasMetricsHudProps } from "./CanvasMetricsHud";

const base: CanvasMetricsHudProps = {
  locale: "en",
  cpi: null,
  liveCpi: false,
  empty: false,
  budget: { parts: 3, gates: 1, wires: 2, area: 4, delay: 2 },
  limits: null,
  check: null,
  timedSimulation: false,
  simulationTimePs: 0,
};
describe("canvas status honesty", () => {
  it("does not claim passing vectors finish a required chip build", () => {
    const result = canvasStatus({
      ...base,
      check: { ok: true, passed: 4, total: 4, completionBlocked: "hierarchy" },
    });
    expect(result.tone).toBe("warning");
    expect(result.hint).toContain("reusable chip");
  });
  it("reports a budget violation before a stale passing result", () => {
    expect(
      canvasStatus({ ...base, limits: { maxGates: 0 }, check: { ok: true, passed: 4, total: 4 } })
        .label,
    ).toBe("Over budget");
  });
  it("does not imply untested circuits are valid", () => {
    expect(canvasStatus(base).label).toBe("Not tested");
    expect(canvasStatus({ ...base, check: { ok: false, passed: 2, total: 4 } }).hint).toContain(
      "2 of 4",
    );
  });
  it("offers simulation guidance when a free-build canvas has no lesson to test", () => {
    const result = canvasStatus({ ...base, evaluationAvailable: false });
    expect(result.label).toBe("Free build");
    expect(result.hint).toContain("Toggle an input");
    expect(result.hint).not.toContain("test");
  });
});
