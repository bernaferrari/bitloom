import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { JsEngine, type Logic, type Netlist } from "./engine";

type Vector = {
  id: string;
  category: string;
  netlist?: Netlist;
  expected: { values?: Record<string, Logic>; oscillation: boolean; minimumDeltas?: number };
  support: { js: string; rust: string };
};

const vectorPath = fileURLToPath(
  new URL("../../../test-vectors/simulation-contract-v1.json", import.meta.url),
);
const document = JSON.parse(readFileSync(vectorPath, "utf8")) as {
  contract: string;
  vectors: Vector[];
};

function runJs(vector: Vector) {
  const engine = new JsEngine(vector.netlist!);
  return engine.settle();
}

describe("SimulationContractV1 differential vectors", () => {
  it("keeps every required semantic category explicit", () => {
    expect(new Set(document.vectors.map((vector) => vector.category))).toEqual(
      new Set([
        "combinational",
        "delta_cycles",
        "contention",
        "four_state_resolution",
        "sequential",
        "memory",
        "hierarchy",
        "oscillation",
        "timing",
      ]),
    );
  });

  it("matches JS results to executable contract expectations", () => {
    for (const vector of document.vectors.filter((entry) => entry.support.js === "executable")) {
      const result = runJs(vector);
      expect(result.oscillation, vector.id).toBe(vector.expected.oscillation);
      if (vector.expected.minimumDeltas)
        expect(result.deltas, vector.id).toBeGreaterThanOrEqual(vector.expected.minimumDeltas);
      for (const [node, value] of Object.entries(vector.expected.values ?? {}))
        expect(result.values[node], `${vector.id}:${node}`).toBe(value);
    }
  });

  it("matches Rust and JS on the declared shared subset", () => {
    const workspace = fileURLToPath(new URL("../../..", import.meta.url));
    const rust = JSON.parse(
      execFileSync(
        "cargo",
        [
          "run",
          "--quiet",
          "-p",
          "simulator-core",
          "--example",
          "contract_runner",
          "--",
          vectorPath,
        ],
        { cwd: workspace, encoding: "utf8" },
      ),
    ) as Record<string, ReturnType<typeof runJs>>;
    for (const vector of document.vectors.filter((entry) => entry.support.rust === "executable")) {
      const js = runJs(vector);
      expect(rust[vector.id]?.oscillation, vector.id).toBe(js.oscillation);
      for (const node of Object.keys(vector.expected.values ?? {}))
        expect(rust[vector.id]?.values[node], `${vector.id}:${node}`).toBe(js.values[node]);
    }
  }, 30_000);
});
