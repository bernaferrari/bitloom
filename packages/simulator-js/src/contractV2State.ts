import {
  parsePackedLogicValue,
  type LogicValue,
  type PackedLogicValue,
} from "@signal-foundry/core";
import {
  createPackedRamState,
  createPackedRegisterState,
  readPackedRam,
  stepPackedCounter,
  stepPackedRegister,
  writePackedRam,
  PACKED_RAM_MAX_ADDRESS_WIDTH,
  PACKED_RAM_MAX_MEMORY_BITS,
} from "./packedState";

type RegisterSource = Readonly<{ value: PackedLogicValue } | { registerIndex: number }>;
type RegisterAction = Readonly<{
  clock: LogicValue;
  reset: LogicValue;
  data: readonly RegisterSource[];
  expect: readonly PackedLogicValue[];
}>;
type CounterAction = Readonly<{
  clock: LogicValue;
  reset: LogicValue;
  enable: LogicValue;
  expect: PackedLogicValue;
}>;
type RamAction = Readonly<
  | { type: "read"; address: PackedLogicValue; expect: { value: PackedLogicValue } }
  | {
      type: "write";
      address: PackedLogicValue;
      writeEnable: LogicValue;
      data: PackedLogicValue;
      expect: { cells: readonly PackedLogicValue[] };
    }
>;
export type V2StateVector = Readonly<
  | {
      id: string;
      kind: "register-bank";
      width: number;
      initial: readonly PackedLogicValue[];
      actions: readonly RegisterAction[];
    }
  | {
      id: string;
      kind: "counter-trace";
      initial: PackedLogicValue;
      actions: readonly CounterAction[];
    }
  | {
      id: string;
      kind: "ram-trace";
      addressWidth: number;
      dataWidth: number;
      initial: readonly PackedLogicValue[];
      actions: readonly RamAction[];
    }
>;
export type V2StateCheckpoint = Readonly<{
  values?: readonly PackedLogicValue[];
  value?: PackedLogicValue;
  cells?: readonly PackedLogicValue[];
}>;
export type SimulationContractV2State = Readonly<{ vectors: readonly V2StateVector[] }>;

type JsonRecord = Record<string, unknown>;
const LOGIC = new Set<unknown>(["0", "1", "X", "Z"]);

function record(input: unknown, label: string): JsonRecord {
  if (!input || typeof input !== "object" || Array.isArray(input))
    throw new Error(`${label} must be an object`);
  return input as JsonRecord;
}
function exact(input: JsonRecord, keys: readonly string[], label: string): void {
  const extra = Object.keys(input).find((key) => !keys.includes(key));
  if (extra) throw new Error(`${label} has unknown field: ${extra}`);
}
function logic(input: unknown, label: string): LogicValue {
  if (!LOGIC.has(input)) throw new Error(`${label} is not four-state logic`);
  return input as LogicValue;
}
function natural(input: unknown, label: string): number {
  if (!Number.isSafeInteger(input) || (input as number) < 0)
    throw new Error(`${label} must be a non-negative integer`);
  return input as number;
}
function packed(input: unknown, label: string): PackedLogicValue {
  const source = record(input, label);
  exact(source, ["width", "bits"], label);
  return parsePackedLogicValue(source);
}
function packedArray(input: unknown, label: string): PackedLogicValue[] {
  if (!Array.isArray(input) || input.length === 0)
    throw new Error(`${label} must be a non-empty array`);
  return input.map((value, index) => packed(value, `${label}[${index}]`));
}
function support(input: unknown, label: string): void {
  const value = record(input, label);
  exact(value, ["js", "rust"], label);
  if (value.js !== "executable" || value.rust !== "executable")
    throw new Error(`${label} must be executable`);
}

export function parseSimulationContractV2State(input: unknown): SimulationContractV2State {
  const document = record(input, "state contract");
  exact(document, ["contract", "profile", "signalModel", "bitOrder", "vectors"], "state contract");
  if (
    document.contract !== "SimulationContractV2" ||
    document.profile !== "packed-state-v1" ||
    document.signalModel !== "packed-four-state" ||
    document.bitOrder !== "msb-first" ||
    !Array.isArray(document.vectors) ||
    document.vectors.length === 0
  )
    throw new Error("invalid packed state contract header");
  const ids = new Set<string>();
  const vectors = document.vectors.map((input, vectorIndex): V2StateVector => {
    const vector = record(input, `vectors[${vectorIndex}]`);
    if (typeof vector.id !== "string" || !vector.id || ids.has(vector.id))
      throw new Error(`duplicate or empty state vector id: ${String(vector.id)}`);
    ids.add(vector.id);
    support(vector.support, `vectors[${vectorIndex}].support`);
    if (!Array.isArray(vector.actions) || vector.actions.length === 0)
      throw new Error(`${vector.id} actions are required`);
    if (vector.kind === "register-bank") {
      exact(vector, ["id", "kind", "width", "initial", "actions", "support"], vector.id);
      const width = natural(vector.width, `${vector.id}.width`);
      const initial = packedArray(vector.initial, `${vector.id}.initial`);
      if (width < 1 || initial.some((value) => value.width !== width))
        throw new Error(`${vector.id} register width mismatch`);
      const actions = vector.actions.map((input, actionIndex): RegisterAction => {
        const action = record(input, `${vector.id}.actions[${actionIndex}]`);
        exact(action, ["clock", "reset", "data", "expect"], `${vector.id}.actions[${actionIndex}]`);
        if (!Array.isArray(action.data) || action.data.length !== initial.length)
          throw new Error(`${vector.id} register data count mismatch`);
        const data = action.data.map((input, dataIndex): RegisterSource => {
          const source = record(input, `${vector.id}.actions[${actionIndex}].data[${dataIndex}]`);
          if ("value" in source) {
            exact(source, ["value"], `${vector.id}.data source`);
            const value = packed(source.value, `${vector.id}.data value`);
            if (value.width !== width) throw new Error(`${vector.id} register data width mismatch`);
            return { value };
          }
          exact(source, ["registerIndex"], `${vector.id}.data source`);
          const registerIndex = natural(source.registerIndex, `${vector.id}.registerIndex`);
          if (registerIndex >= initial.length)
            throw new Error(`${vector.id} register source is outside bank`);
          return { registerIndex };
        });
        const expect = packedArray(action.expect, `${vector.id}.actions[${actionIndex}].expect`);
        if (expect.length !== initial.length || expect.some((value) => value.width !== width))
          throw new Error(`${vector.id} register expectation width/count mismatch`);
        return {
          clock: logic(action.clock, `${vector.id}.clock`),
          reset: logic(action.reset, `${vector.id}.reset`),
          data,
          expect,
        };
      });
      return { id: vector.id, kind: "register-bank", width, initial, actions };
    }
    if (vector.kind === "counter-trace") {
      exact(vector, ["id", "kind", "initial", "actions", "support"], vector.id);
      const initial = packed(vector.initial, `${vector.id}.initial`);
      const actions = vector.actions.map((input, actionIndex): CounterAction => {
        const action = record(input, `${vector.id}.actions[${actionIndex}]`);
        exact(
          action,
          ["clock", "reset", "enable", "expect"],
          `${vector.id}.actions[${actionIndex}]`,
        );
        const expect = packed(action.expect, `${vector.id}.expect`);
        if (expect.width !== initial.width)
          throw new Error(`${vector.id} counter expectation width mismatch`);
        return {
          clock: logic(action.clock, `${vector.id}.clock`),
          reset: logic(action.reset, `${vector.id}.reset`),
          enable: logic(action.enable, `${vector.id}.enable`),
          expect,
        };
      });
      return { id: vector.id, kind: "counter-trace", initial, actions };
    }
    if (vector.kind === "ram-trace") {
      exact(
        vector,
        ["id", "kind", "addressWidth", "dataWidth", "initial", "actions", "support"],
        vector.id,
      );
      const addressWidth = natural(vector.addressWidth, `${vector.id}.addressWidth`);
      const dataWidth = natural(vector.dataWidth, `${vector.id}.dataWidth`);
      if (
        addressWidth < 1 ||
        addressWidth > PACKED_RAM_MAX_ADDRESS_WIDTH ||
        dataWidth < 1 ||
        2 ** addressWidth * dataWidth > PACKED_RAM_MAX_MEMORY_BITS
      ) {
        throw new Error(`${vector.id} RAM dimensions exceed backend capability`);
      }
      const initial = packedArray(vector.initial, `${vector.id}.initial`);
      const cellCount = 2 ** addressWidth;
      if (
        !Number.isSafeInteger(cellCount) ||
        initial.length !== cellCount ||
        initial.some((cell) => cell.width !== dataWidth)
      )
        throw new Error(`${vector.id} RAM initial width/count mismatch`);
      const actions = vector.actions.map((input, actionIndex): RamAction => {
        const action = record(input, `${vector.id}.actions[${actionIndex}]`);
        if (action.type === "read") {
          exact(action, ["type", "address", "expect"], `${vector.id}.actions[${actionIndex}]`);
          const expect = record(action.expect, `${vector.id}.expect`);
          exact(expect, ["value"], `${vector.id}.expect`);
          const address = packed(action.address, `${vector.id}.address`);
          const value = packed(expect.value, `${vector.id}.expect.value`);
          if (address.width !== addressWidth || value.width !== dataWidth)
            throw new Error(`${vector.id} RAM read width mismatch`);
          return { type: "read", address, expect: { value } };
        }
        if (action.type === "write") {
          exact(
            action,
            ["type", "address", "writeEnable", "data", "expect"],
            `${vector.id}.actions[${actionIndex}]`,
          );
          const expect = record(action.expect, `${vector.id}.expect`);
          exact(expect, ["cells"], `${vector.id}.expect`);
          const address = packed(action.address, `${vector.id}.address`);
          const data = packed(action.data, `${vector.id}.data`);
          const cells = packedArray(expect.cells, `${vector.id}.expect.cells`);
          if (
            address.width !== addressWidth ||
            data.width !== dataWidth ||
            cells.length !== cellCount ||
            cells.some((cell) => cell.width !== dataWidth)
          )
            throw new Error(`${vector.id} RAM write width/count mismatch`);
          return {
            type: "write",
            address,
            writeEnable: logic(action.writeEnable, `${vector.id}.writeEnable`),
            data,
            expect: { cells },
          };
        }
        throw new Error(`${vector.id} has unsupported RAM action`);
      });
      return { id: vector.id, kind: "ram-trace", addressWidth, dataWidth, initial, actions };
    }
    throw new Error(`unsupported packed state vector kind: ${String(vector.kind)}`);
  });
  return { vectors };
}

export function runV2StateVector(vector: V2StateVector): V2StateCheckpoint[] {
  if (vector.kind === "register-bank") {
    let states = vector.initial.map((initial) => createPackedRegisterState(vector.width, initial));
    return vector.actions.map((action) => {
      const previous = states;
      const data = action.data.map((source) =>
        "value" in source ? source.value : previous[source.registerIndex]!.value,
      );
      states = previous.map((state, index) =>
        stepPackedRegister(state, data[index]!, action.clock, action.reset),
      );
      return { values: states.map((state) => state.value) };
    });
  }
  if (vector.kind === "counter-trace") {
    let state = createPackedRegisterState(vector.initial.width, vector.initial);
    return vector.actions.map((action) => {
      state = stepPackedCounter(state, action.clock, action.reset, action.enable);
      return { value: state.value };
    });
  }
  let state = createPackedRamState(vector.addressWidth, vector.dataWidth, vector.initial);
  return vector.actions.map((action) => {
    if (action.type === "read") return { value: readPackedRam(state, action.address) };
    state = writePackedRam(state, action.address, action.writeEnable, action.data);
    return { cells: state.cells };
  });
}

export function expectedV2StateTrace(vector: V2StateVector): V2StateCheckpoint[] {
  if (vector.kind === "register-bank")
    return vector.actions.map((action) => ({ values: action.expect }));
  if (vector.kind === "counter-trace")
    return vector.actions.map((action) => ({ value: action.expect }));
  return vector.actions.map((action) => action.expect);
}
