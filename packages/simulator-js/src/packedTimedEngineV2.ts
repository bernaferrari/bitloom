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

const MAX_EVENTS = 100_000;

type DriveEvent = Readonly<{
  timePs: number;
  sequence: number;
  gateId: string;
  node: string;
  value: PackedLogicValue;
}>;

export type PackedTimedTransitionV2 = Readonly<{
  timePs: number;
  gateId: string;
  node: string;
  value: PackedLogicValue;
}>;

export type PackedTimedStepResultV2 = Readonly<{
  events: number;
  oscillation: boolean;
  timePs: number;
  transitions: readonly PackedTimedTransitionV2[];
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
  const outcomes = new Set<boolean>();
  for (const prior of possible(previous))
    for (const next of possible(current)) {
      for (const enabled of possible(writeEnable)) outcomes.add(!prior && next && enabled);
    }
  if (outcomes.size !== 1) return "X";
  return outcomes.has(true) ? "1" : "0";
}

function behavioral(bit: LogicValue): LogicValue {
  return bit === "Z" ? "X" : bit;
}

export class PackedTimedEngineV2 {
  private readonly widths = new Map<string, number>();
  private readonly values = new Map<string, PackedLogicValue>();
  private readonly drives = new Map<string, Map<string, PackedLogicValue>>();
  private readonly fanout = new Map<string, number[]>();
  private readonly inputGates = new Map<string, Extract<PackedGateV2, { kind: "input" }>>();
  private readonly registers = new Map<string, PackedRegisterState>();
  private readonly counters = new Map<string, PackedRegisterState>();
  private readonly memories = new Map<string, PackedRamState>();
  private readonly memoryClocks = new Map<string, LogicValue>();
  private readonly queue = new Map<number, DriveEvent[]>();
  private resolution = new Map<string, readonly PackedBitResolution[]>();
  private sequence = 0;
  private timePs = 0;

  constructor(
    private readonly netlist: FlatPackedNetlistV2,
    private readonly defaultDelayPs = 100,
  ) {
    if (!Number.isSafeInteger(defaultDelayPs) || defaultDelayPs < 0)
      throw new Error("default delay must be a non-negative safe integer");
    for (const node of netlist.nodes) {
      this.widths.set(node.id, node.width);
      this.values.set(node.id, filled(node.width, "Z"));
      this.resolution.set(
        node.id,
        Array.from({ length: node.width }, (_, bitIndex) => ({
          bitIndex,
          value: "Z",
          classification: "undriven",
          contributingDriverIds: [],
        })),
      );
    }
    netlist.gates.forEach((gate, index) => {
      for (const input of this.inputs(gate)) {
        const gates = this.fanout.get(input) ?? [];
        gates.push(index);
        this.fanout.set(input, gates);
      }
      if (gate.kind === "input") {
        this.inputGates.set(gate.id, gate);
        this.schedule(gate.id, gate.output, gate.value, 0);
      } else if (gate.kind === "register") {
        const state = createPackedRegisterState(this.width(gate.output), gate.initial);
        this.registers.set(gate.id, state);
        this.schedule(gate.id, gate.output, state.value, 0);
      } else if (gate.kind === "counter") {
        const state = createPackedRegisterState(this.width(gate.output), gate.initial);
        this.counters.set(gate.id, state);
        this.schedule(gate.id, gate.output, state.value, 0);
      } else if (gate.kind === "ram") {
        this.memories.set(
          gate.id,
          createPackedRamState(gate.addressWidth, gate.dataWidth, gate.initial),
        );
        this.memoryClocks.set(gate.id, "0");
      }
    });
  }

  scheduleInput(gateId: string, value: PackedLogicValue, timePs: number): void {
    const gate = this.inputGates.get(gateId);
    if (!gate) throw new Error(`gate ${gateId} is not a packed input`);
    if (gate.value.width !== value.width) throw new Error(`packed input ${gateId} width mismatch`);
    if (!Number.isSafeInteger(timePs) || timePs < this.timePs)
      throw new Error("input time must be a safe integer at or after current time");
    this.schedule(gateId, gate.output, value, timePs);
  }

  settleTimed(): PackedTimedStepResultV2 {
    let eventCount = 0;
    let oscillation = false;
    const transitions: PackedTimedTransitionV2[] = [];
    while (this.queue.size > 0) {
      if (eventCount >= MAX_EVENTS) {
        oscillation = true;
        break;
      }
      let timePs = Number.POSITIVE_INFINITY;
      for (const candidate of this.queue.keys()) timePs = Math.min(timePs, candidate);
      this.timePs = timePs;
      const batch = this.queue.get(timePs)!;
      this.queue.delete(timePs);
      eventCount += batch.length;
      const latest = new Map<string, DriveEvent>();
      for (const event of batch) latest.set(`${event.node}\0${event.gateId}`, event);
      const affectedNodes = new Map<string, string>();
      for (const event of [...latest.values()].sort((a, b) => a.sequence - b.sequence)) {
        const nodeDrives = this.drives.get(event.node) ?? new Map<string, PackedLogicValue>();
        nodeDrives.set(event.gateId, event.value);
        this.drives.set(event.node, nodeDrives);
        affectedNodes.set(event.node, event.gateId);
      }
      const changedNodes: string[] = [];
      for (const [node, gateId] of affectedNodes) {
        const result = resolvePackedDrivers(
          [...this.drives.get(node)!].map(([driverId, value]) => ({ driverId, value })),
        );
        this.resolution.set(node, result.bits);
        if (!equal(this.values.get(node)!, result.value)) {
          this.values.set(node, result.value);
          changedNodes.push(node);
          transitions.push({ timePs, gateId, node, value: result.value });
        }
      }
      const affectedGates = new Set(changedNodes.flatMap((node) => this.fanout.get(node) ?? []));
      const snapshot = new Map(this.values);
      const nextRegisters = new Map<string, PackedRegisterState>();
      const nextCounters = new Map<string, PackedRegisterState>();
      const nextMemories = new Map<string, PackedRamState>();
      const nextMemoryClocks = new Map<string, LogicValue>();
      for (const index of [...affectedGates].sort((a, b) => a - b)) {
        const gate = this.netlist.gates[index]!;
        const outputs = this.evaluate(
          gate,
          snapshot,
          nextRegisters,
          nextCounters,
          nextMemories,
          nextMemoryClocks,
        );
        const delay = this.delay(gate);
        for (const output of outputs)
          this.schedule(gate.id, output.node, output.value, timePs + delay);
      }
      for (const [id, state] of nextRegisters) this.registers.set(id, state);
      for (const [id, state] of nextCounters) this.counters.set(id, state);
      for (const [id, state] of nextMemories) this.memories.set(id, state);
      for (const [id, clock] of nextMemoryClocks) this.memoryClocks.set(id, clock);
    }
    return {
      events: eventCount,
      oscillation,
      timePs: this.timePs,
      transitions,
      values: Object.fromEntries(this.values),
      resolution: Object.fromEntries(this.resolution),
    };
  }

  private schedule(gateId: string, node: string, value: PackedLogicValue, timePs: number): void {
    if (!Number.isSafeInteger(timePs) || timePs < 0)
      throw new Error("event time must be a non-negative safe integer");
    const events = this.queue.get(timePs) ?? [];
    events.push({ timePs, sequence: this.sequence++, gateId, node, value });
    this.queue.set(timePs, events);
  }

  private width(node: string): number {
    const width = this.widths.get(node);
    if (!width) throw new Error(`unknown packed node ${node}`);
    return width;
  }

  private inputs(gate: PackedGateV2): readonly string[] {
    switch (gate.kind) {
      case "input":
        return [];
      case "unary":
      case "decoder":
      case "slice":
        return [gate.input];
      case "binary":
        return [gate.left, gate.right];
      case "mux":
        return [gate.whenZero, gate.whenOne, gate.select];
      case "concat":
      case "resolve":
        return gate.inputs;
      case "split":
        return [gate.input];
      case "shift":
        return [gate.value, gate.amount];
      case "register":
        return [gate.data, gate.clock, gate.reset];
      case "counter":
        return [gate.clock, gate.reset, gate.enable];
      case "ram":
        return [gate.address, gate.writeData, gate.writeEnable, gate.clock];
    }
  }

  private delay(gate: PackedGateV2): number {
    return "delayPs" in gate ? (gate.delayPs ?? this.defaultDelayPs) : 0;
  }

  private evaluate(
    gate: PackedGateV2,
    snapshot: ReadonlyMap<string, PackedLogicValue>,
    nextRegisters: Map<string, PackedRegisterState>,
    nextCounters: Map<string, PackedRegisterState>,
    nextMemories: Map<string, PackedRamState>,
    nextMemoryClocks: Map<string, LogicValue>,
  ): readonly { node: string; value: PackedLogicValue }[] {
    const value = (node: string) => snapshot.get(node)!;
    const output = (node: string, result: PackedLogicValue) => [{ node, value: result }];
    switch (gate.kind) {
      case "input":
        return [];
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
        const state = stepPackedRegister(
          this.registers.get(gate.id)!,
          value(gate.data),
          value(gate.clock).bits[0]!,
          value(gate.reset).bits[0]!,
        );
        nextRegisters.set(gate.id, state);
        return output(gate.output, state.value);
      }
      case "counter": {
        const state = stepPackedCounter(
          this.counters.get(gate.id)!,
          value(gate.clock).bits[0]!,
          value(gate.reset).bits[0]!,
          value(gate.enable).bits[0]!,
        );
        nextCounters.set(gate.id, state);
        return output(gate.output, state.value);
      }
      case "ram": {
        const clock = value(gate.clock).bits[0]!;
        const state = writePackedRam(
          this.memories.get(gate.id)!,
          value(gate.address),
          edgeWriteEnable(this.memoryClocks.get(gate.id)!, clock, value(gate.writeEnable).bits[0]!),
          value(gate.writeData),
        );
        nextMemories.set(gate.id, state);
        nextMemoryClocks.set(gate.id, behavioral(clock));
        return output(gate.readData, readPackedRam(state, value(gate.address)));
      }
    }
  }
}
