import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { parseContractDocument, runContractVector } from "./contractSchema";

const vectorPath = fileURLToPath(
  new URL("../../../test-vectors/simulation-contract-v1.json", import.meta.url),
);
const document = parseContractDocument(JSON.parse(readFileSync(vectorPath, "utf8")));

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

  it("rejects unknown support statuses", () => {
    const invalid = structuredClone(document) as unknown as {
      vectors: { support: { rust: string } }[];
    };
    invalid.vectors[0]!.support.rust = "maybe";
    expect(() => parseContractDocument(invalid)).toThrow(/support status/);
  });

  it("matches JS results to executable contract expectations", () => {
    for (const vector of document.vectors.filter((entry) => entry.support.js === "executable")) {
      const result = runContractVector(vector);
      expect(result.oscillation, vector.id).toBe(vector.expected.oscillation);
      if (vector.expected.minimumDeltas)
        expect(result.deltas, vector.id).toBeGreaterThanOrEqual(vector.expected.minimumDeltas);
      if (vector.expected.timePs !== undefined)
        expect(result.timePs, vector.id).toBe(vector.expected.timePs);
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
    ) as Record<string, ReturnType<typeof runContractVector>>;
    for (const vector of document.vectors.filter((entry) => entry.support.rust === "executable")) {
      const js = runContractVector(vector);
      expect(rust[vector.id]?.oscillation, vector.id).toBe(js.oscillation);
      if (vector.expected.timePs !== undefined)
        expect(rust[vector.id]?.timePs, `${vector.id}:timePs`).toBe(js.timePs);
      for (const node of Object.keys(vector.expected.values ?? {}))
        expect(rust[vector.id]?.values[node], `${vector.id}:${node}`).toBe(js.values[node]);
    }
  }, 30_000);
});
