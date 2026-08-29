import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import {
  parseSimulationContractV2Operators,
  runV2Operator,
  V2_OPERATOR_CATEGORIES,
  type V2OperatorResult,
} from "./contractV2";

const vectorPath = fileURLToPath(
  new URL("../../../test-vectors/simulation-contract-v2-operators.json", import.meta.url),
);
const rawDocument = JSON.parse(readFileSync(vectorPath, "utf8")) as unknown;
const document = parseSimulationContractV2Operators(rawDocument);

describe("SimulationContractV2 packed operator vectors", () => {
  it("covers every foundational operator category", () => {
    expect(new Set(document.vectors.map((vector) => vector.category))).toEqual(
      new Set(V2_OPERATOR_CATEGORIES),
    );
  });

  it("executes every JavaScript vector at its declared checkpoint", () => {
    for (const vector of document.vectors) {
      expect(runV2Operator(vector.operation), vector.id).toEqual(vector.expected);
    }
  });

  it("matches the independent Rust implementation exactly", () => {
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
          "contract_v2_runner",
          "--",
          vectorPath,
        ],
        { cwd: workspace, encoding: "utf8" },
      ),
    ) as Record<string, V2OperatorResult>;
    expect(Object.keys(rust).sort()).toEqual(document.vectors.map((vector) => vector.id).sort());
    for (const vector of document.vectors) {
      expect(rust[vector.id], vector.id).toEqual(runV2Operator(vector.operation));
    }
  }, 30_000);

  it("rejects unknown fields, duplicate vector IDs, and duplicate driver IDs", () => {
    const unknownField = structuredClone(rawDocument) as { surprise?: boolean };
    unknownField.surprise = true;
    expect(() => parseSimulationContractV2Operators(unknownField)).toThrow(/unknown field/);

    const duplicateVector = structuredClone(rawDocument) as { vectors: { id: string }[] };
    duplicateVector.vectors[1]!.id = duplicateVector.vectors[0]!.id;
    expect(() => parseSimulationContractV2Operators(duplicateVector)).toThrow(/duplicate/);

    const duplicateDriver = structuredClone(rawDocument) as {
      vectors: { operation: { kind: string; drivers?: { driverId: string }[] } }[];
    };
    const resolution = duplicateDriver.vectors.find(
      (vector) => vector.operation.kind === "resolve",
    )!;
    resolution.operation.drivers![1]!.driverId = resolution.operation.drivers![0]!.driverId;
    expect(() => parseSimulationContractV2Operators(duplicateDriver)).toThrow(/duplicate driver/);
  });
});
