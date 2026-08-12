import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import {
  parseContractDocument,
  runContractTrace,
  runContractVector,
  type ContractExpectation,
} from "./contractSchema";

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

  it("rejects multi-bit semantics from the scalar V1 contract", () => {
    const invalid = { ...structuredClone(document), signalModel: "multi-bit-four-state" };
    expect(() => parseContractDocument(invalid)).toThrow(/scalar four-state/);
  });

  it("matches JS results to executable contract expectations", () => {
    for (const vector of document.vectors.filter((entry) => entry.support.js === "executable")) {
      const checkpoints = runContractTrace(vector);
      const expectations = vector.actions
        ?.filter((action) => action.type === "settle" || action.type === "settleTimed")
        .map((action) => action.expect) ?? [vector.expected];
      expect(checkpoints, `${vector.id}:checkpoint count`).toHaveLength(expectations.length);
      expectations.forEach((expected, index) =>
        assertExpectation(checkpoints[index]!, expected, `${vector.id}:checkpoint-${index}`),
      );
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
    ) as Record<
      string,
      ReturnType<typeof runContractVector> & { checkpoints: ReturnType<typeof runContractTrace> }
    >;
    for (const vector of document.vectors.filter((entry) => entry.support.rust === "executable")) {
      const jsTrace = runContractTrace(vector);
      const js = jsTrace.at(-1)!;
      expect(rust[vector.id]?.oscillation, vector.id).toBe(js.oscillation);
      if (vector.expected.timePs !== undefined)
        expect(rust[vector.id]?.timePs, `${vector.id}:timePs`).toBe(js.timePs);
      for (const node of Object.keys(vector.expected.values ?? {}))
        expect(rust[vector.id]?.values[node], `${vector.id}:${node}`).toBe(js.values[node]);
      expect(rust[vector.id]?.checkpoints, `${vector.id}:checkpoint count`).toHaveLength(
        jsTrace.length,
      );
      const settlementActions = vector.actions?.filter(
        (action) => action.type === "settle" || action.type === "settleTimed",
      );
      jsTrace.forEach((checkpoint, index) => {
        expect(rust[vector.id]?.checkpoints[index]?.oscillation).toBe(checkpoint.oscillation);
        for (const node of Object.keys(settlementActions?.[index]?.expect.values ?? {}))
          expect(
            rust[vector.id]?.checkpoints[index]?.values[node],
            `${vector.id}:${index}:${node}`,
          ).toBe(checkpoint.values[node]);
        if (settlementActions?.[index]?.expect.transitions)
          expect(
            rust[vector.id]?.checkpoints[index]?.transitions?.map(({ timePs, node, value }) => ({
              timePs,
              node,
              value,
            })),
            `${vector.id}:${index}:transitions`,
          ).toEqual(
            checkpoint.transitions?.map(({ timePs, node, value }) => ({ timePs, node, value })),
          );
      });
    }
  }, 30_000);
});

function assertExpectation(
  result: ReturnType<typeof runContractVector>,
  expected: ContractExpectation,
  label: string,
): void {
  expect(result.oscillation, label).toBe(expected.oscillation);
  if (expected.minimumDeltas)
    expect(result.deltas, label).toBeGreaterThanOrEqual(expected.minimumDeltas);
  if (expected.timePs !== undefined) expect(result.timePs, label).toBe(expected.timePs);
  if (expected.transitions)
    expect(
      result.transitions?.map(({ timePs, node, value }) => ({ timePs, node, value })),
      `${label}:transitions`,
    ).toEqual(expected.transitions);
  for (const [node, value] of Object.entries(expected.values ?? {}))
    expect(result.values[node], `${label}:${node}`).toBe(value);
}
