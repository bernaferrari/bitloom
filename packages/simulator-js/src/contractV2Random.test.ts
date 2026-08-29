import { execFileSync } from "node:child_process";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { fileURLToPath } from "node:url";
import { afterEach, describe, expect, it } from "vitest";
import { runV2Operator, type V2Operator, type V2OperatorResult } from "./contractV2";

const workspace = fileURLToPath(new URL("../../..", import.meta.url));
let temporaryDirectory: string | undefined;

function nextRandom(seed: { value: number }): number {
  seed.value = (seed.value * 1664525 + 1013904223) >>> 0;
  return seed.value / 0x1_0000_0000;
}

function packed(seed: { value: number }, width: number) {
  const alphabet = ["0", "1", "X", "Z"] as const;
  return {
    width,
    bits: Array.from(
      { length: width },
      () => alphabet[Math.floor(nextRandom(seed) * alphabet.length)],
    ),
  };
}

function randomOperation(
  seed: { value: number },
  index: number,
): { category: string; operation: V2Operator } {
  const width = 1 + Math.floor(nextRandom(seed) * 8);
  const left = packed(seed, width);
  const right = packed(seed, width);
  const kind = index % 7;
  if (kind === 0) return { category: "bitwise", operation: { kind: "and", left, right } };
  if (kind === 1)
    return {
      category: "mux",
      operation: { kind: "mux", whenZero: left, whenOne: right, select: packed(seed, 1) },
    };
  if (kind === 2) {
    const split = 1 + Math.floor(nextRandom(seed) * (width - 1 || 1));
    const safeSplit = Math.min(width - 1, split);
    return width > 1
      ? {
          category: "structural",
          operation: {
            kind: "split",
            value: left,
            widthsHighToLow: [safeSplit, width - safeSplit],
          },
        }
      : { category: "structural", operation: { kind: "not", value: left } };
  }
  if (kind === 3)
    return {
      category: "arithmetic",
      operation: { kind: nextRandom(seed) < 0.5 ? "add" : "sub", left, right },
    };
  if (kind === 4)
    return {
      category: "comparison",
      operation: { kind: nextRandom(seed) < 0.5 ? "equal" : "unsigned-less-than", left, right },
    };
  if (kind === 5) {
    const direction =
      nextRandom(seed) < 0.34 ? "left" : nextRandom(seed) < 0.5 ? "right" : "arithmetic-right";
    return {
      category: "shift",
      operation: {
        kind: "shift",
        value: left,
        amount: packed(seed, Math.min(3, Math.max(1, width))),
        direction,
      },
    };
  }
  return {
    category: "resolution",
    operation: {
      kind: "resolve",
      drivers: [
        { driverId: "driver-a", value: left },
        { driverId: "driver-b", value: right },
      ],
    },
  };
}

afterEach(() => {
  if (temporaryDirectory) rmSync(temporaryDirectory, { recursive: true, force: true });
  temporaryDirectory = undefined;
});

describe("SimulationContractV2 generated differential vectors", () => {
  it("matches Rust for deterministic randomized packed operators", () => {
    const seed = { value: 0x0516_f42d };
    const vectors = Array.from({ length: 70 }, (_, index) => {
      const generated = randomOperation(seed, index);
      return {
        id: `generated-${String(index).padStart(3, "0")}`,
        category: generated.category,
        operation: generated.operation,
        expected: runV2Operator(generated.operation),
        support: { js: "executable", rust: "executable" },
      };
    });
    const document = {
      contract: "SimulationContractV2",
      profile: "packed-operators-v1",
      signalModel: "packed-four-state",
      bitOrder: "msb-first",
      resolutionBitOrder: "lsb-first",
      widthPolicy: "exact",
      maxWidth: 4096,
      vectors,
    };
    temporaryDirectory = mkdtempSync(`${tmpdir()}/signal-foundry-v2-`);
    const vectorPath = `${temporaryDirectory}/generated.json`;
    writeFileSync(vectorPath, JSON.stringify(document));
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
    expect(Object.keys(rust).sort()).toEqual(vectors.map((vector) => vector.id).sort());
    for (const vector of vectors) expect(rust[vector.id], vector.id).toEqual(vector.expected);
  }, 60_000);
});
