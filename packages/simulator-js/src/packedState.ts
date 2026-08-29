import {
  PACKED_LOGIC_MAX_WIDTH,
  createPackedLogicValue,
  type LogicValue,
  type PackedLogicValue,
} from "@signal-foundry/core";
import { packedAdd, packedFromUnsigned } from "./packedLogic";

export const PACKED_RAM_MAX_ADDRESS_WIDTH = 16 as const;
export const PACKED_RAM_MAX_MEMORY_BITS = 1_048_576 as const;

export type PackedRegisterState = Readonly<{
  value: PackedLogicValue;
  previousClock: LogicValue;
}>;

export type PackedRamState = Readonly<{
  addressWidth: number;
  dataWidth: number;
  cells: readonly PackedLogicValue[];
}>;

function possibleBit(bit: LogicValue): readonly boolean[] {
  if (bit === "0") return [false];
  if (bit === "1") return [true];
  return [false, true];
}

function behavioralBit(bit: LogicValue): LogicValue {
  return bit === "Z" ? "X" : bit;
}

function zero(width: number): PackedLogicValue {
  return createPackedLogicValue(Array.from({ length: width }, () => "0" as const));
}

function mergeValues(values: readonly PackedLogicValue[]): PackedLogicValue {
  if (values.length === 0) throw new Error("at least one state outcome is required");
  const width = values[0]!.width;
  if (values.some((value) => value.width !== width)) throw new Error("packed state width mismatch");
  return createPackedLogicValue(
    Array.from({ length: width }, (_, index) => {
      const candidates = new Set(values.map((value) => behavioralBit(value.bits[index]!)));
      return candidates.size === 1 ? [...candidates][0]! : "X";
    }),
  );
}

function sampledRegisterValue(data: PackedLogicValue, reset: LogicValue): PackedLogicValue {
  return mergeValues(possibleBit(reset).map((active) => (active ? zero(data.width) : data)));
}

export function createPackedRegisterState(
  width: number,
  initial?: PackedLogicValue,
): PackedRegisterState {
  const value = initial ?? zero(width);
  if (value.width !== width) throw new Error("register initial width mismatch");
  return Object.freeze({ value, previousClock: "0" as const });
}

export function stepPackedRegister(
  state: PackedRegisterState,
  data: PackedLogicValue,
  clock: LogicValue,
  synchronousReset: LogicValue,
): PackedRegisterState {
  if (data.width !== state.value.width) throw new Error("register data width mismatch");
  const edgeOutcomes = new Set<boolean>();
  for (const previous of possibleBit(state.previousClock)) {
    for (const current of possibleBit(clock)) edgeOutcomes.add(!previous && current);
  }
  const outcomes: PackedLogicValue[] = [];
  if (edgeOutcomes.has(false)) outcomes.push(state.value);
  if (edgeOutcomes.has(true)) outcomes.push(sampledRegisterValue(data, synchronousReset));
  return Object.freeze({ value: mergeValues(outcomes), previousClock: behavioralBit(clock) });
}

export function stepPackedCounter(
  state: PackedRegisterState,
  clock: LogicValue,
  synchronousReset: LogicValue,
  enable: LogicValue,
): PackedRegisterState {
  const incremented = packedAdd(state.value, packedFromUnsigned(state.value.width, 1n));
  const sampled = mergeValues(
    possibleBit(enable).map((active) => (active ? incremented : state.value)),
  );
  return stepPackedRegister(state, sampled, clock, synchronousReset);
}

function validateRamDimensions(addressWidth: number, dataWidth: number): void {
  if (
    !Number.isSafeInteger(addressWidth) ||
    addressWidth < 1 ||
    addressWidth > PACKED_RAM_MAX_ADDRESS_WIDTH
  ) {
    throw new Error(`RAM address width must be between 1 and ${PACKED_RAM_MAX_ADDRESS_WIDTH}`);
  }
  if (!Number.isSafeInteger(dataWidth) || dataWidth < 1 || dataWidth > PACKED_LOGIC_MAX_WIDTH) {
    throw new Error(`RAM data width must be between 1 and ${PACKED_LOGIC_MAX_WIDTH}`);
  }
  if (2 ** addressWidth * dataWidth > PACKED_RAM_MAX_MEMORY_BITS) {
    throw new Error(`RAM capacity exceeds ${PACKED_RAM_MAX_MEMORY_BITS} bits`);
  }
}

export function createPackedRamState(
  addressWidth: number,
  dataWidth: number,
  initial?: readonly PackedLogicValue[],
): PackedRamState {
  validateRamDimensions(addressWidth, dataWidth);
  const cellCount = 2 ** addressWidth;
  if (
    initial &&
    (initial.length !== cellCount || initial.some((cell) => cell.width !== dataWidth))
  ) {
    throw new Error("RAM initial contents do not match dimensions");
  }
  const cells = (initial ?? Array.from({ length: cellCount }, () => zero(dataWidth))).map((cell) =>
    createPackedLogicValue(cell.bits.map(behavioralBit)),
  );
  return Object.freeze({ addressWidth, dataWidth, cells: Object.freeze(cells) });
}

function possibleAddresses(address: PackedLogicValue): number[] {
  let addresses = [0];
  for (const bit of address.bits) {
    addresses = addresses.flatMap((prefix) =>
      possibleBit(bit).map((value) => prefix * 2 + Number(value)),
    );
  }
  return addresses;
}

export function readPackedRam(state: PackedRamState, address: PackedLogicValue): PackedLogicValue {
  if (address.width !== state.addressWidth) throw new Error("RAM address width mismatch");
  return mergeValues(possibleAddresses(address).map((index) => state.cells[index]!));
}

export function writePackedRam(
  state: PackedRamState,
  address: PackedLogicValue,
  writeEnable: LogicValue,
  data: PackedLogicValue,
): PackedRamState {
  if (address.width !== state.addressWidth) throw new Error("RAM address width mismatch");
  if (data.width !== state.dataWidth) throw new Error("RAM data width mismatch");
  const addresses = new Set(possibleAddresses(address));
  const writeOutcomes = possibleBit(writeEnable);
  const normalizedData = createPackedLogicValue(data.bits.map(behavioralBit));
  const cells = state.cells.map((cell, index) => {
    const outcomes: PackedLogicValue[] = [];
    if (writeOutcomes.includes(false) || !addresses.has(index) || addresses.size > 1)
      outcomes.push(cell);
    if (writeOutcomes.includes(true) && addresses.has(index)) outcomes.push(normalizedData);
    return mergeValues(outcomes);
  });
  return Object.freeze({ ...state, cells: Object.freeze(cells) });
}
