import {
  createPackedLogicValue,
  type LogicValue,
  type PackedLogicValue,
} from "@signal-foundry/core";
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
} from "./packedLogic";
import type { FlatPackedNetlistV2, PackedGateV2 } from "./packedNetlistV2";
import {
  createPackedRamState,
  createPackedRegisterState,
  readPackedRam,
  stepPackedCounter,
  stepPackedRegister,
  writePackedRam,
  type PackedRamState,
  type PackedRegisterState,
} from "./packedState";

const MAX_DELTAS = 10_000;

export type PackedStepResultV2 = Readonly<{
  deltas: number;
  oscillation: boolean;
  changed: readonly string[];
  values: Readonly<Record<string, PackedLogicValue>>;
  resolution: Readonly<Record<string, readonly PackedBitResolution[]>>;
}>;

function filled(width: number, bit: LogicValue): PackedLogicValue {
  return createPackedLogicValue(Array.from({ length: width }, () => bit));
}

function equal(left: PackedLogicValue, right: PackedLogicValue): boolean {
  return left.width === right.width && left.bits.every((bit, index) => bit === right.bits[index]);
}

function possible(bit: LogicValue): readonly boolean[] {
  if (bit === "0") return [false];
  if (bit === "1") return [true];
  return [false, true];
}

function edgeWriteEnable(
  previous: LogicValue,
  current: LogicValue,
  writeEnable: LogicValue,
): LogicValue {
  const outcomes = new Set<LogicValue>();
  for (const prior of possible(previous)) {
    for (const next of possible(current)) {
      const edge = !prior && next;
      for (const enabled of possible(writeEnable)) outcomes.add(edge && enabled ? "1" : "0");
    }
  }
  return outcomes.size === 1 ? [...outcomes][0]! : "X";
}

function behavioral(bit: LogicValue): LogicValue {
  return bit === "Z" ? "X" : bit;
}

type GateDrives = readonly Readonly<{ node: string; value: PackedLogicValue }>[];

export class PackedEngineV2 {
  private readonly netlist: FlatPackedNetlistV2;
  private readonly widths = new Map<string, number>();
  private readonly values = new Map<string, PackedLogicValue>();
  private readonly inputValues = new Map<string, PackedLogicValue>();
  private readonly registers = new Map<string, PackedRegisterState>();
  private readonly counters = new Map<string, PackedRegisterState>();
  private readonly memories = new Map<string, PackedRamState>();
  private readonly memoryClocks = new Map<string, LogicValue>();
  private resolution = new Map<string, readonly PackedBitResolution[]>();
  private initialized = false;

  constructor(netlist: FlatPackedNetlistV2) {
    this.netlist = netlist;
    for (const node of netlist.nodes) {
      this.widths.set(node.id, node.width);
      this.values.set(node.id, filled(node.width, "Z"));
    }
    for (const gate of netlist.gates) {
      if (gate.kind === "input") this.inputValues.set(gate.id, gate.value);
      if (gate.kind === "register") {
        const width = this.width(gate.output);
        this.registers.set(gate.id, createPackedRegisterState(width, gate.initial));
      }
      if (gate.kind === "counter") {
        const width = this.width(gate.output);
        this.counters.set(gate.id, createPackedRegisterState(width, gate.initial));
      }
      if (gate.kind === "ram") {
        this.memories.set(
          gate.id,
          createPackedRamState(gate.addressWidth, gate.dataWidth, gate.initial),
        );
        this.memoryClocks.set(gate.id, "0");
      }
    }
  }

  setInput(gateId: string, value: PackedLogicValue): void {
    const current = this.inputValues.get(gateId);
    if (!current) throw new Error(`gate ${gateId} is not a packed input`);
    if (current.width !== value.width) throw new Error(`packed input ${gateId} width mismatch`);
    this.inputValues.set(gateId, value);
  }

  get(node: string): PackedLogicValue {
    const value = this.values.get(node);
    if (!value) throw new Error(`unknown packed node ${node}`);
    return value;
  }

  settle(): PackedStepResultV2 {
    const changed = new Set<string>();
    let deltas = 0;
    let dirty = true;
    while (dirty && deltas < MAX_DELTAS) {
      dirty = false;
      const snapshot = new Map(this.values);
      const nextRegisters = new Map<string, PackedRegisterState>();
      const nextCounters = new Map<string, PackedRegisterState>();
      const nextMemories = new Map<string, PackedRamState>();
      const nextMemoryClocks = new Map<string, LogicValue>();
      const drives = new Map<string, { driverId: string; value: PackedLogicValue }[]>();
      const drive = (
        gateId: string,
        output: Readonly<{ node: string; value: PackedLogicValue }>,
      ) => {
        const nodeDrives = drives.get(output.node) ?? [];
        nodeDrives.push({ driverId: gateId, value: output.value });
        drives.set(output.node, nodeDrives);
      };
      for (const gate of this.netlist.gates) {
        const outputs = this.evaluate(
          gate,
          snapshot,
          this.initialized,
          nextRegisters,
          nextCounters,
          nextMemories,
          nextMemoryClocks,
        );
        outputs.forEach((output) => drive(gate.id, output));
      }
      for (const [id, state] of nextRegisters) this.registers.set(id, state);
      for (const [id, state] of nextCounters) this.counters.set(id, state);
      for (const [id, state] of nextMemories) this.memories.set(id, state);
      for (const [id, clock] of nextMemoryClocks) this.memoryClocks.set(id, clock);
      const nextResolution = new Map<string, readonly PackedBitResolution[]>();
      for (const [node, width] of this.widths) {
        const contributions = drives.get(node) ?? [];
        const result = contributions.length
          ? resolvePackedDrivers(contributions)
          : {
              value: filled(width, "Z"),
              bits: Array.from({ length: width }, (_, bitIndex) => ({
                bitIndex,
                value: "Z" as const,
                classification: "undriven" as const,
                contributingDriverIds: [] as string[],
              })),
            };
        nextResolution.set(node, result.bits);
        if (!equal(this.values.get(node)!, result.value)) {
          this.values.set(node, result.value);
          changed.add(node);
          dirty = true;
        }
      }
      this.resolution = nextResolution;
      this.initialized = true;
      deltas += 1;
    }
    return {
      deltas,
      oscillation: dirty,
      changed: [...changed].sort(),
      values: Object.fromEntries([...this.values].map(([node, value]) => [node, value])),
      resolution: Object.fromEntries([...this.resolution]),
    };
  }

  private width(node: string): number {
    const width = this.widths.get(node);
    if (!width) throw new Error(`unknown packed node ${node}`);
    return width;
  }

  private value(snapshot: ReadonlyMap<string, PackedLogicValue>, node: string): PackedLogicValue {
    const value = snapshot.get(node);
    if (!value) throw new Error(`unknown packed node ${node}`);
    return value;
  }

  private evaluate(
    gate: PackedGateV2,
    snapshot: ReadonlyMap<string, PackedLogicValue>,
    sampleState: boolean,
    nextRegisters: Map<string, PackedRegisterState>,
    nextCounters: Map<string, PackedRegisterState>,
    nextMemories: Map<string, PackedRamState>,
    nextMemoryClocks: Map<string, LogicValue>,
  ): GateDrives {
    const value = (node: string) => this.value(snapshot, node);
    const output = (node: string, result: PackedLogicValue): GateDrives => [
      { node, value: result },
    ];
    switch (gate.kind) {
      case "input":
        return output(gate.output, this.inputValues.get(gate.id)!);
      case "unary":
        return output(gate.output, packedNot(value(gate.input)));
      case "binary": {
        const left = value(gate.left);
        const right = value(gate.right);
        const result =
          gate.op === "and"
            ? packedAnd(left, right)
            : gate.op === "or"
              ? packedOr(left, right)
              : gate.op === "xor"
                ? packedXor(left, right)
                : gate.op === "add"
                  ? packedAdd(left, right)
                  : gate.op === "sub"
                    ? packedSub(left, right)
                    : gate.op === "equal"
                      ? packedEqual(left, right)
                      : packedUnsignedLessThan(left, right);
        return output(gate.output, result);
      }
      case "mux":
        return output(
          gate.output,
          packedMux(value(gate.whenZero), value(gate.whenOne), value(gate.select)),
        );
      case "decoder":
        return output(gate.output, packedDecoder(value(gate.input)));
      case "concat":
        return output(gate.output, packedConcat(gate.inputs.map(value)));
      case "slice":
        return output(gate.output, packedSlice(value(gate.input), gate.msb, gate.lsb));
      case "split":
        return packedSplit(
          value(gate.input),
          gate.outputs.map((node) => this.width(node)),
        ).map((result, index) => ({ node: gate.outputs[index]!, value: result }));
      case "shift":
        return output(
          gate.output,
          packedShift(value(gate.value), value(gate.amount), gate.direction),
        );
      case "resolve":
        return output(
          gate.output,
          resolvePackedDrivers(gate.inputs.map((node) => ({ driverId: node, value: value(node) })))
            .value,
        );
      case "register": {
        const current = this.registers.get(gate.id)!;
        const state = sampleState
          ? stepPackedRegister(
              current,
              value(gate.data),
              value(gate.clock).bits[0]!,
              value(gate.reset).bits[0]!,
            )
          : current;
        nextRegisters.set(gate.id, state);
        return output(gate.output, state.value);
      }
      case "counter": {
        const current = this.counters.get(gate.id)!;
        const state = sampleState
          ? stepPackedCounter(
              current,
              value(gate.clock).bits[0]!,
              value(gate.reset).bits[0]!,
              value(gate.enable).bits[0]!,
            )
          : current;
        nextCounters.set(gate.id, state);
        return output(gate.output, state.value);
      }
      case "ram": {
        const clock = value(gate.clock).bits[0]!;
        const current = this.memories.get(gate.id)!;
        const effectiveWrite = edgeWriteEnable(
          this.memoryClocks.get(gate.id)!,
          clock,
          value(gate.writeEnable).bits[0]!,
        );
        const state = sampleState
          ? writePackedRam(current, value(gate.address), effectiveWrite, value(gate.writeData))
          : current;
        nextMemories.set(gate.id, state);
        nextMemoryClocks.set(
          gate.id,
          sampleState ? behavioral(clock) : this.memoryClocks.get(gate.id)!,
        );
        return output(gate.readData, readPackedRam(state, value(gate.address)));
      }
    }
  }
}
