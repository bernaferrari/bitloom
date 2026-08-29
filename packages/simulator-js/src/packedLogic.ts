import {
  PACKED_LOGIC_MAX_WIDTH,
  createPackedLogicValue,
  packedLogicBit,
  type LogicValue,
  type PackedLogicValue,
} from "@signal-foundry/core";
import { and2, not1, or2, xor2 } from "./logic";

export type PackedDriver = Readonly<{ driverId: string; value: PackedLogicValue }>;
export type PackedBitResolution = Readonly<{
  bitIndex: number;
  value: LogicValue;
  classification: "undriven" | "resolved" | "indeterminate" | "contention";
  contributingDriverIds: readonly string[];
}>;
export type PackedResolution = Readonly<{
  value: PackedLogicValue;
  bits: readonly PackedBitResolution[];
}>;

function assertSameWidth(values: readonly PackedLogicValue[]): number {
  if (values.length === 0) throw new Error("at least one packed value is required");
  const width = values[0]!.width;
  if (values.some((value) => value.width !== width)) throw new Error("packed logic width mismatch");
  return width;
}

function mapBinary(
  left: PackedLogicValue,
  right: PackedLogicValue,
  operation: (a: LogicValue, b: LogicValue) => LogicValue,
): PackedLogicValue {
  assertSameWidth([left, right]);
  return createPackedLogicValue(left.bits.map((bit, index) => operation(bit, right.bits[index]!)));
}

export function packedNot(value: PackedLogicValue): PackedLogicValue {
  return createPackedLogicValue(value.bits.map(not1));
}

export function packedAnd(left: PackedLogicValue, right: PackedLogicValue): PackedLogicValue {
  return mapBinary(left, right, and2);
}

export function packedOr(left: PackedLogicValue, right: PackedLogicValue): PackedLogicValue {
  return mapBinary(left, right, or2);
}

export function packedXor(left: PackedLogicValue, right: PackedLogicValue): PackedLogicValue {
  return mapBinary(left, right, xor2);
}

function resolveBit(
  drivers: readonly { driverId: string; value: LogicValue }[],
  bitIndex: number,
): PackedBitResolution {
  const active = drivers.filter((driver) => driver.value !== "Z");
  const contributingDriverIds = active.map((driver) => driver.driverId);
  if (active.length === 0) {
    return { bitIndex, value: "Z", classification: "undriven", contributingDriverIds };
  }
  const sawZero = active.some((driver) => driver.value === "0");
  const sawOne = active.some((driver) => driver.value === "1");
  if (sawZero && sawOne) {
    return { bitIndex, value: "X", classification: "contention", contributingDriverIds };
  }
  if (active.some((driver) => driver.value === "X")) {
    return { bitIndex, value: "X", classification: "indeterminate", contributingDriverIds };
  }
  return {
    bitIndex,
    value: sawOne ? "1" : "0",
    classification: "resolved",
    contributingDriverIds,
  };
}

export function resolvePackedDrivers(drivers: readonly PackedDriver[]): PackedResolution {
  if (new Set(drivers.map((driver) => driver.driverId)).size !== drivers.length) {
    throw new Error("packed driver ids must be unique");
  }
  const width = assertSameWidth(drivers.map((driver) => driver.value));
  const resolutions = Array.from({ length: width }, (_, bitIndex) =>
    resolveBit(
      drivers.map((driver) => ({
        driverId: driver.driverId,
        value: packedLogicBit(driver.value, bitIndex),
      })),
      bitIndex,
    ),
  );
  return {
    value: createPackedLogicValue([...resolutions].reverse().map((resolution) => resolution.value)),
    bits: resolutions,
  };
}

export function packedMux(
  whenZero: PackedLogicValue,
  whenOne: PackedLogicValue,
  select: PackedLogicValue,
): PackedLogicValue {
  assertSameWidth([whenZero, whenOne]);
  if (select.width !== 1) throw new Error("mux select width must be one");
  const selection = select.bits[0]!;
  if (selection === "0") return behavioralValue(whenZero);
  if (selection === "1") return behavioralValue(whenOne);
  return createPackedLogicValue(
    whenZero.bits.map((bit, index) =>
      bit === whenOne.bits[index] && (bit === "0" || bit === "1") ? bit : "X",
    ),
  );
}

export function packedConcat(values: readonly PackedLogicValue[]): PackedLogicValue {
  if (values.length === 0) throw new Error("concat requires at least one value");
  return createPackedLogicValue(values.flatMap((value) => value.bits));
}

export function packedSlice(value: PackedLogicValue, msb: number, lsb: number): PackedLogicValue {
  if (
    !Number.isSafeInteger(msb) ||
    !Number.isSafeInteger(lsb) ||
    lsb < 0 ||
    msb < lsb ||
    msb >= value.width
  )
    throw new Error("invalid packed slice");
  return createPackedLogicValue(value.bits.slice(value.width - 1 - msb, value.width - lsb));
}

export function packedSplit(
  value: PackedLogicValue,
  widthsHighToLow: readonly number[],
): PackedLogicValue[] {
  if (
    widthsHighToLow.length === 0 ||
    widthsHighToLow.some((width) => !Number.isSafeInteger(width) || width < 1) ||
    widthsHighToLow.reduce((sum, width) => sum + width, 0) !== value.width
  ) {
    throw new Error("split widths must be positive and cover the value exactly");
  }
  let offset = 0;
  return widthsHighToLow.map((width) => {
    const part = createPackedLogicValue(value.bits.slice(offset, offset + width));
    offset += width;
    return part;
  });
}

export function packedDecoder(input: PackedLogicValue): PackedLogicValue {
  if (input.width > 12) throw new Error("decoder input width exceeds 12 bits");
  const outputWidth = 2 ** input.width;
  const selected = packedToUnsigned(input);
  if (selected === null) return unknown(outputWidth);
  const bits = Array.from({ length: outputWidth }, () => "0" as LogicValue);
  bits[outputWidth - 1 - Number(selected)] = "1";
  return createPackedLogicValue(bits);
}

export function packedFromUnsigned(width: number, input: bigint): PackedLogicValue {
  if (!Number.isSafeInteger(width) || width < 1 || width > PACKED_LOGIC_MAX_WIDTH || input < 0n) {
    throw new Error("invalid packed unsigned value");
  }
  const modulus = 1n << BigInt(width);
  const wrapped = input % modulus;
  return createPackedLogicValue(
    Array.from({ length: width }, (_, index) =>
      ((wrapped >> BigInt(width - 1 - index)) & 1n) === 1n ? "1" : "0",
    ),
  );
}

export function packedToUnsigned(value: PackedLogicValue): bigint | null {
  if (value.bits.some((bit) => bit === "X" || bit === "Z")) return null;
  return value.bits.reduce((result, bit) => (result << 1n) | (bit === "1" ? 1n : 0n), 0n);
}

function unknown(width: number): PackedLogicValue {
  return createPackedLogicValue(Array.from({ length: width }, () => "X"));
}

function possibilities(bit: LogicValue): readonly boolean[] {
  if (bit === "0") return [false];
  if (bit === "1") return [true];
  return [false, true];
}

function consensusBit(values: ReadonlySet<boolean>): LogicValue {
  if (values.size !== 1) return "X";
  return values.has(true) ? "1" : "0";
}

function behavioralBit(bit: LogicValue): LogicValue {
  return bit === "Z" ? "X" : bit;
}

function behavioralValue(value: PackedLogicValue): PackedLogicValue {
  return createPackedLogicValue(value.bits.map(behavioralBit));
}

function packedArithmetic(
  left: PackedLogicValue,
  right: PackedLogicValue,
  mode: "add" | "sub",
): PackedLogicValue {
  const width = assertSameWidth([left, right]);
  let state = new Set([false]);
  const bits: LogicValue[] = [];
  for (let index = width - 1; index >= 0; index -= 1) {
    const outputs = new Set<boolean>();
    const nextState = new Set<boolean>();
    for (const a of possibilities(left.bits[index]!)) {
      for (const b of possibilities(right.bits[index]!)) {
        for (const carryOrBorrow of state) {
          outputs.add((a !== b) !== carryOrBorrow);
          nextState.add(
            mode === "add"
              ? (a && b) || (a && carryOrBorrow) || (b && carryOrBorrow)
              : (!a && (b || carryOrBorrow)) || (b && carryOrBorrow),
          );
        }
      }
    }
    bits.push(consensusBit(outputs));
    state = nextState;
  }
  bits.reverse();
  return createPackedLogicValue(bits);
}

export function packedAdd(left: PackedLogicValue, right: PackedLogicValue): PackedLogicValue {
  return packedArithmetic(left, right, "add");
}

export function packedSub(left: PackedLogicValue, right: PackedLogicValue): PackedLogicValue {
  return packedArithmetic(left, right, "sub");
}

export function packedEqual(left: PackedLogicValue, right: PackedLogicValue): PackedLogicValue {
  assertSameWidth([left, right]);
  let unknownBit = false;
  for (let index = 0; index < left.width; index += 1) {
    const a = left.bits[index]!;
    const b = right.bits[index]!;
    if ((a === "0" || a === "1") && (b === "0" || b === "1") && a !== b) {
      return createPackedLogicValue(["0"]);
    }
    if (a === "X" || a === "Z" || b === "X" || b === "Z") unknownBit = true;
  }
  return createPackedLogicValue([unknownBit ? "X" : "1"]);
}

export function packedUnsignedLessThan(
  left: PackedLogicValue,
  right: PackedLogicValue,
): PackedLogicValue {
  assertSameWidth([left, right]);
  let relations = new Set<-1 | 0 | 1>([0]);
  for (let index = 0; index < left.width; index += 1) {
    const next = new Set<-1 | 0 | 1>();
    for (const relation of relations) {
      if (relation !== 0) {
        next.add(relation);
        continue;
      }
      for (const a of possibilities(left.bits[index]!)) {
        for (const b of possibilities(right.bits[index]!)) next.add(a === b ? 0 : a ? 1 : -1);
      }
    }
    relations = next;
  }
  const outcomes = new Set([...relations].map((relation) => relation < 0));
  return createPackedLogicValue([consensusBit(outcomes)]);
}

export function packedShift(
  value: PackedLogicValue,
  amount: PackedLogicValue,
  direction: "left" | "right" | "arithmetic-right",
): PackedLogicValue {
  const shift = packedToUnsigned(amount);
  if (shift === null) return unknown(value.width);
  const count = shift >= BigInt(value.width) ? value.width : Number(shift);
  const fill: LogicValue = direction === "arithmetic-right" ? behavioralBit(value.bits[0]!) : "0";
  if (count === 0) return behavioralValue(value);
  if (direction === "left") {
    return createPackedLogicValue([
      ...value.bits.slice(count).map(behavioralBit),
      ...Array.from({ length: count }, () => "0" as const),
    ]);
  }
  return createPackedLogicValue([
    ...Array.from({ length: count }, () => fill),
    ...value.bits.slice(0, value.width - count).map(behavioralBit),
  ]);
}
