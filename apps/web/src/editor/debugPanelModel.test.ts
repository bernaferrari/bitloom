import { describe, expect, it } from "vitest";
import { uiText as t } from "../lib/i18n";
import {
  debugStatTiles,
  driverInputValues,
  explanationFanouts,
  fanoutLabel,
  formatErcIssueLine,
  isProbeWatched,
  probeValueClass,
  simulationDiagnosticView,
  watchedProbes,
  debugHasErcIssues,
} from "./debugPanelModel";

describe("debug panel model — probe and diagnostic ports", () => {
  it("maps probe values to the existing tone classes", () => {
    expect(probeValueClass("1")).toBe("font-semibold text-primary");
    expect(probeValueClass("X")).toBe("text-warning");
    expect(probeValueClass("Z")).toBe("text-info");
    expect(probeValueClass("10XZ0011")).toBe("text-warning");
    expect(probeValueClass("10ZZ0011")).toBe("text-info");
    expect(probeValueClass("0xFF")).toBe("text-muted-foreground");
    expect(probeValueClass("0")).toBe("text-muted-foreground");
  });

  it("watches by node or name", () => {
    const probes = [
      { node: "n1", name: "Y", val: "1" },
      { node: "n2", name: "A", val: "0" },
    ];
    expect(isProbeWatched(probes[0]!, ["n1"])).toBe(true);
    expect(isProbeWatched(probes[0]!, ["Y"])).toBe(true);
    expect(isProbeWatched(probes[1]!, ["n1"])).toBe(false);
    expect(watchedProbes(probes, ["Y"]).map((p) => p.node)).toEqual(["n1"]);
  });

  it("formats ERC lines and simulation diagnostic bits the panel already shows", () => {
    expect(
      formatErcIssueLine({
        severity: "error",
        code: "floating-input",
        objectId: "out",
        pinId: "a",
      }),
    ).toBe("error · floating-input · out.a");
    expect(formatErcIssueLine({ severity: "warn", code: "undriven" })).toBe("warn · undriven");

    const bits = simulationDiagnosticView({
      backend: "wasm",
      execution: "main",
      limitations: ["explain"],
    });
    expect(bits.backend).toBe("wasm");
    expect(bits.execution).toBe("main");
    expect(bits.reason).toBeNull();
    expect(bits.limitations).toBe("no explain");
    expect(bits.explanationUnavailable).toBe(true);
    expect(simulationDiagnosticView(undefined).backend).toBe("js");
    expect(simulationDiagnosticView(undefined).explanationUnavailable).toBe(false);
  });

  it("builds stat tiles, driver inputs, and fanout copy", () => {
    const tiles = debugStatTiles({ deltas: 4, high: 2, low: 1, unknown: 1, floating: 1 }, "en");
    expect(tiles.map((t) => [t.key, t.value])).toEqual([
      ["Δ", "4"],
      ["1", "2"],
      ["0", "1"],
      ["X/Z", "2"],
    ]);
    expect(tiles[0]?.title).toBe(t("debug.deltaCycles", "en"));
    expect(driverInputValues({ inputs: [{ value: "1" }, { value: "0" }] })).toBe("1, 0");
    expect(explanationFanouts({ fanoutGateIds: ["g1", "g2"] })).toEqual(["g1", "g2"]);
    expect(fanoutLabel(1, "en")).toBe(
      t("debug.fanout", "en").replace("{n}", "1").replace("{gates}", t("debug.gate", "en")),
    );
    expect(fanoutLabel(2, "en")).toBe(
      t("debug.fanout", "en").replace("{n}", "2").replace("{gates}", t("debug.gates", "en")),
    );
    expect(debugHasErcIssues(undefined)).toBe(false);
    expect(debugHasErcIssues([])).toBe(false);
    expect(debugHasErcIssues([{ code: "undriven" }])).toBe(true);
  });
});
