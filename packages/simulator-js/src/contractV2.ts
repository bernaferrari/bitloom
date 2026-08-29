import { parsePackedLogicValue, type PackedLogicValue } from "@signal-foundry/core";
import {
  packedAdd,
  packedAnd,
  packedConcat,
  packedDecoder,
  packedEqual,
  packedMux,
  packedNot,
  packedOr,
  packedShift,
  packedSlice,
  packedSplit,
  packedSub,
  packedUnsignedLessThan,
  packedXor,
  resolvePackedDrivers,
  type PackedBitResolution,
  type PackedDriver,
} from "./packedLogic";

export const V2_OPERATOR_CATEGORIES = [
  "bitwise",
  "mux",
  "structural",
  "arithmetic",
  "comparison",
  "shift",
  "resolution",
] as const;

type BinaryKind = "and" | "or" | "xor" | "add" | "sub" | "equal" | "unsigned-less-than";
export type V2Operator =
  | { kind: "not"; value: PackedLogicValue }
  | { kind: "decoder"; value: PackedLogicValue }
  | { kind: BinaryKind; left: PackedLogicValue; right: PackedLogicValue }
  | { kind: "mux"; whenZero: PackedLogicValue; whenOne: PackedLogicValue; select: PackedLogicValue }
  | { kind: "concat"; values: readonly PackedLogicValue[] }
  | { kind: "slice"; value: PackedLogicValue; msb: number; lsb: number }
  | { kind: "split"; value: PackedLogicValue; widthsHighToLow: readonly number[] }
  | {
      kind: "shift";
      value: PackedLogicValue;
      amount: PackedLogicValue;
      direction: "left" | "right" | "arithmetic-right";
    }
  | { kind: "resolve"; drivers: readonly PackedDriver[] };

export type V2OperatorResult = Readonly<{
  value?: PackedLogicValue;
  values?: readonly PackedLogicValue[];
  /** Resolution checkpoints are ascending numeric bit index (LSB first). */
  resolutionBits?: readonly PackedBitResolution[];
}>;

export type V2OperatorVector = Readonly<{
  id: string;
  category: (typeof V2_OPERATOR_CATEGORIES)[number];
  operation: V2Operator;
  expected: V2OperatorResult;
  support: Readonly<{ js: "executable"; rust: "executable" }>;
}>;

export type SimulationContractV2Operators = Readonly<{
  contract: "SimulationContractV2";
  profile: "packed-operators-v1";
  signalModel: "packed-four-state";
  bitOrder: "msb-first";
  resolutionBitOrder: "lsb-first";
  widthPolicy: "exact";
  maxWidth: 4096;
  vectors: readonly V2OperatorVector[];
}>;

type JsonRecord = Record<string, unknown>;

function record(input: unknown, label: string): JsonRecord {
  if (!input || typeof input !== "object" || Array.isArray(input))
    throw new Error(`${label} must be an object`);
  return input as JsonRecord;
}

function exactKeys(input: JsonRecord, allowed: readonly string[], label: string): void {
  const unexpected = Object.keys(input).filter((key) => !allowed.includes(key));
  if (unexpected.length) throw new Error(`${label} has unknown field: ${unexpected[0]}`);
}

function integer(input: unknown, label: string): number {
  if (!Number.isSafeInteger(input) || (input as number) < 0)
    throw new Error(`${label} must be a non-negative integer`);
  return input as number;
}

function packed(input: unknown, label: string): PackedLogicValue {
  const value = record(input, label);
  exactKeys(value, ["width", "bits"], label);
  return parsePackedLogicValue(value);
}

function parseOperation(input: unknown, label: string): V2Operator {
  const operation = record(input, label);
  if (typeof operation.kind !== "string") throw new Error(`${label}.kind is required`);
  if (operation.kind === "not" || operation.kind === "decoder") {
    exactKeys(operation, ["kind", "value"], label);
    return { kind: operation.kind, value: packed(operation.value, `${label}.value`) };
  }
  if (["and", "or", "xor", "add", "sub", "equal", "unsigned-less-than"].includes(operation.kind)) {
    exactKeys(operation, ["kind", "left", "right"], label);
    return {
      kind: operation.kind as BinaryKind,
      left: packed(operation.left, `${label}.left`),
      right: packed(operation.right, `${label}.right`),
    };
  }
  if (operation.kind === "mux") {
    exactKeys(operation, ["kind", "whenZero", "whenOne", "select"], label);
    return {
      kind: "mux",
      whenZero: packed(operation.whenZero, `${label}.whenZero`),
      whenOne: packed(operation.whenOne, `${label}.whenOne`),
      select: packed(operation.select, `${label}.select`),
    };
  }
  if (operation.kind === "concat") {
    exactKeys(operation, ["kind", "values"], label);
    if (!Array.isArray(operation.values) || operation.values.length === 0)
      throw new Error(`${label}.values are required`);
    return {
      kind: "concat",
      values: operation.values.map((value, index) => packed(value, `${label}.values[${index}]`)),
    };
  }
  if (operation.kind === "slice") {
    exactKeys(operation, ["kind", "value", "msb", "lsb"], label);
    return {
      kind: "slice",
      value: packed(operation.value, `${label}.value`),
      msb: integer(operation.msb, `${label}.msb`),
      lsb: integer(operation.lsb, `${label}.lsb`),
    };
  }
  if (operation.kind === "split") {
    exactKeys(operation, ["kind", "value", "widthsHighToLow"], label);
    if (!Array.isArray(operation.widthsHighToLow) || operation.widthsHighToLow.length === 0)
      throw new Error(`${label}.widthsHighToLow are required`);
    return {
      kind: "split",
      value: packed(operation.value, `${label}.value`),
      widthsHighToLow: operation.widthsHighToLow.map((width, index) =>
        integer(width, `${label}.widthsHighToLow[${index}]`),
      ),
    };
  }
  if (operation.kind === "shift") {
    exactKeys(operation, ["kind", "value", "amount", "direction"], label);
    if (!(["left", "right", "arithmetic-right"] as unknown[]).includes(operation.direction))
      throw new Error(`${label}.direction is invalid`);
    return {
      kind: "shift",
      value: packed(operation.value, `${label}.value`),
      amount: packed(operation.amount, `${label}.amount`),
      direction: operation.direction as "left" | "right" | "arithmetic-right",
    };
  }
  if (operation.kind === "resolve") {
    exactKeys(operation, ["kind", "drivers"], label);
    if (!Array.isArray(operation.drivers) || operation.drivers.length === 0)
      throw new Error(`${label}.drivers are required`);
    const drivers = operation.drivers.map((input, index) => {
      const driver = record(input, `${label}.drivers[${index}]`);
      exactKeys(driver, ["driverId", "value"], `${label}.drivers[${index}]`);
      if (typeof driver.driverId !== "string" || !driver.driverId)
        throw new Error(`${label}.driverId is required`);
      return {
        driverId: driver.driverId,
        value: packed(driver.value, `${label}.drivers[${index}].value`),
      };
    });
    if (new Set(drivers.map((driver) => driver.driverId)).size !== drivers.length)
      throw new Error(`${label} has duplicate driver ids`);
    return { kind: "resolve", drivers };
  }
  throw new Error(`${label}.kind is unsupported`);
}

function parseExpected(input: unknown, label: string): V2OperatorResult {
  const expected = record(input, label);
  exactKeys(expected, ["value", "values", "resolutionBits"], label);
  let resolutionBits: PackedBitResolution[] | undefined;
  if (expected.resolutionBits !== undefined) {
    if (!Array.isArray(expected.resolutionBits))
      throw new Error(`${label}.resolutionBits must be an array`);
    resolutionBits = expected.resolutionBits.map((input, index) => {
      const bit = record(input, `${label}.resolutionBits[${index}]`);
      exactKeys(
        bit,
        ["bitIndex", "value", "classification", "contributingDriverIds"],
        `${label}.resolutionBits[${index}]`,
      );
      if (
        !(["0", "1", "X", "Z"] as unknown[]).includes(bit.value) ||
        !(["undriven", "resolved", "indeterminate", "contention"] as unknown[]).includes(
          bit.classification,
        ) ||
        !Array.isArray(bit.contributingDriverIds) ||
        bit.contributingDriverIds.some((id) => typeof id !== "string")
      )
        throw new Error(`${label}.resolutionBits[${index}] is invalid`);
      return {
        bitIndex: integer(bit.bitIndex, `${label}.resolutionBits[${index}].bitIndex`),
        value: bit.value as "0" | "1" | "X" | "Z",
        classification: bit.classification as PackedBitResolution["classification"],
        contributingDriverIds: bit.contributingDriverIds as string[],
      };
    });
  }
  const value = expected.value === undefined ? undefined : packed(expected.value, `${label}.value`);
  const values =
    expected.values === undefined
      ? undefined
      : (() => {
          if (!Array.isArray(expected.values) || expected.values.length === 0)
            throw new Error(`${label}.values must be a non-empty array`);
          return expected.values.map((entry, index) => packed(entry, `${label}.values[${index}]`));
        })();
  if ((value ? 1 : 0) + (values ? 1 : 0) !== 1)
    throw new Error(`${label} requires exactly one value or values result`);
  return {
    ...(value ? { value } : {}),
    ...(values ? { values } : {}),
    ...(resolutionBits ? { resolutionBits } : {}),
  };
}

export function parseSimulationContractV2Operators(input: unknown): SimulationContractV2Operators {
  const document = record(input, "contract document");
  exactKeys(
    document,
    [
      "contract",
      "profile",
      "signalModel",
      "bitOrder",
      "resolutionBitOrder",
      "widthPolicy",
      "maxWidth",
      "vectors",
    ],
    "contract document",
  );
  if (
    document.contract !== "SimulationContractV2" ||
    document.profile !== "packed-operators-v1" ||
    document.signalModel !== "packed-four-state" ||
    document.bitOrder !== "msb-first" ||
    document.resolutionBitOrder !== "lsb-first" ||
    document.widthPolicy !== "exact" ||
    document.maxWidth !== 4096 ||
    !Array.isArray(document.vectors) ||
    document.vectors.length === 0
  ) {
    throw new Error("invalid SimulationContractV2 operator header");
  }
  const ids = new Set<string>();
  const vectors = document.vectors.map((input, index) => {
    const vector = record(input, `vectors[${index}]`);
    exactKeys(vector, ["id", "category", "operation", "expected", "support"], `vectors[${index}]`);
    if (typeof vector.id !== "string" || !vector.id || ids.has(vector.id))
      throw new Error(`duplicate or empty vector id: ${String(vector.id)}`);
    ids.add(vector.id);
    if (!(V2_OPERATOR_CATEGORIES as readonly unknown[]).includes(vector.category))
      throw new Error(`invalid V2 category: ${String(vector.category)}`);
    const support = record(vector.support, `vectors[${index}].support`);
    exactKeys(support, ["js", "rust"], `vectors[${index}].support`);
    if (support.js !== "executable" || support.rust !== "executable")
      throw new Error(`invalid V2 support: ${vector.id}`);
    return {
      id: vector.id,
      category: vector.category as V2OperatorVector["category"],
      operation: parseOperation(vector.operation, `vectors[${index}].operation`),
      expected: parseExpected(vector.expected, `vectors[${index}].expected`),
      support: { js: "executable" as const, rust: "executable" as const },
    };
  });
  return {
    contract: "SimulationContractV2",
    profile: "packed-operators-v1",
    signalModel: "packed-four-state",
    bitOrder: "msb-first",
    resolutionBitOrder: "lsb-first",
    widthPolicy: "exact",
    maxWidth: 4096,
    vectors,
  };
}

export function runV2Operator(operation: V2Operator): V2OperatorResult {
  switch (operation.kind) {
    case "not":
      return { value: packedNot(operation.value) };
    case "decoder":
      return { value: packedDecoder(operation.value) };
    case "and":
      return { value: packedAnd(operation.left, operation.right) };
    case "or":
      return { value: packedOr(operation.left, operation.right) };
    case "xor":
      return { value: packedXor(operation.left, operation.right) };
    case "add":
      return { value: packedAdd(operation.left, operation.right) };
    case "sub":
      return { value: packedSub(operation.left, operation.right) };
    case "equal":
      return { value: packedEqual(operation.left, operation.right) };
    case "unsigned-less-than":
      return { value: packedUnsignedLessThan(operation.left, operation.right) };
    case "mux":
      return { value: packedMux(operation.whenZero, operation.whenOne, operation.select) };
    case "concat":
      return { value: packedConcat(operation.values) };
    case "slice":
      return { value: packedSlice(operation.value, operation.msb, operation.lsb) };
    case "split":
      return { values: packedSplit(operation.value, operation.widthsHighToLow) };
    case "shift":
      return { value: packedShift(operation.value, operation.amount, operation.direction) };
    case "resolve": {
      const result = resolvePackedDrivers(operation.drivers);
      return { value: result.value, resolutionBits: result.bits };
    }
  }
}
