import { LOGIC_VALUES, type LogicValue } from "./schema";

export const PACKED_LOGIC_MAX_WIDTH = 4096 as const;

export type PackedLogicValue = Readonly<{
  width: number;
  /** Most-significant bit first; the final entry is bit zero. */
  bits: readonly LogicValue[];
}>;

const logicValues = new Set<LogicValue>(LOGIC_VALUES);

export function createPackedLogicValue(bits: readonly LogicValue[]): PackedLogicValue {
  if (
    !Number.isSafeInteger(bits.length) ||
    bits.length < 1 ||
    bits.length > PACKED_LOGIC_MAX_WIDTH
  ) {
    throw new Error(`packed logic width must be between 1 and ${PACKED_LOGIC_MAX_WIDTH}`);
  }
  if (bits.some((bit) => !logicValues.has(bit))) throw new Error("invalid packed logic bit");
  return Object.freeze({ width: bits.length, bits: Object.freeze([...bits]) });
}

export function parsePackedLogicValue(input: unknown): PackedLogicValue {
  if (typeof input !== "object" || input === null || Array.isArray(input)) {
    throw new Error("packed logic value must be an object");
  }
  const candidate = input as Record<string, unknown>;
  if (
    !Number.isSafeInteger(candidate.width) ||
    !Array.isArray(candidate.bits) ||
    candidate.bits.length !== candidate.width
  ) {
    throw new Error("packed logic width must match bits");
  }
  return createPackedLogicValue(candidate.bits as LogicValue[]);
}

export function packedLogicBit(value: PackedLogicValue, bitIndex: number): LogicValue {
  if (!Number.isSafeInteger(bitIndex) || bitIndex < 0 || bitIndex >= value.width) {
    throw new Error(`bit index ${bitIndex} is outside width ${value.width}`);
  }
  return value.bits[value.width - 1 - bitIndex]!;
}
