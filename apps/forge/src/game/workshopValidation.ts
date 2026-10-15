import type { Project } from "../model/types";
import { Engine } from "../sim/engine";
import { endlessOrder } from "./factory";
import { inputsFor, orderById, type Order } from "./hub";
import { CLK_ID, LOCK, MAX_LATENCY, inId, outId, tickMs } from "./hubsim";
import { workshopLaneFits } from "./workshopLayout";

export interface WorkshopValidation {
  pass: boolean;
  gates: number;
  critical: number;
  cases: number;
  oscillating: boolean;
  /** Modeled sustained throughput of the checked lanes, not browser wall-clock speed. */
  rate: number;
  workingLanes: number[];
}

interface Options {
  /** These previously working lanes must remain correct. Other lanes may be unused. */
  workingLaneIds?: readonly number[];
  speedMultiplier?: number;
}

/** Captures the specification before a completed order advances to the next story step. */
export function workshopValidator(
  orderId: string,
  workingLaneIds?: readonly number[],
  speedMultiplier = 1,
) {
  const source = orderId.startsWith("endless-")
    ? endlessOrder(Number(orderId.slice(8)))
    : orderById(orderId);
  const order = source
    ? {
        ...source,
        inputs: source.inputs.map((io) => ({ ...io })),
        outputs: source.outputs.map((io) => ({ ...io })),
        die: source.die ? { ...source.die } : undefined,
      }
    : undefined;
  const required = workingLaneIds ? [...workingLaneIds] : undefined;
  return (project: Project): WorkshopValidation =>
    order
      ? validateWorkshopOrder(project, order, { workingLaneIds: required, speedMultiplier })
      : emptyReport();
}

function emptyReport(): WorkshopValidation {
  return {
    pass: false,
    gates: 0,
    critical: 0,
    cases: 0,
    oscillating: false,
    rate: 0,
    workingLanes: [],
  };
}

/**
 * Checks logic in simulated time, without changing inputs, memory, stock or saves in the editor.
 * Combinational orders cover their entire input space (including every pixel of a frame).
 * Stateful orders check a deterministic 144-step trace: three CPU program intervals.
 * A clocked lane must match one fixed latency throughout the measured trace; intermittent
 * matches or re-locking onto a different latency cannot turn a wrong lane into a pass.
 */
export function validateWorkshopOrder(
  source: Project,
  order: Order,
  options: Options = {},
): WorkshopValidation {
  const project = structuredClone(source);
  const circuit = project.circuits[project.main];
  if (!circuit) return emptyReport();
  const laneIds = [
    ...new Set(
      circuit.parts.flatMap((part) => {
        const match = /^hub_[io](\d+)_/.exec(part.id);
        return match ? [Number(match[1])] : [];
      }),
    ),
  ].sort((a, b) => a - b);
  const totalLanes = Math.max(0, ...laneIds.map((lane) => lane + 1));
  const connected = laneIds.filter((lane) =>
    order.outputs.every(
      (io) =>
        circuit.parts.some((part) => part.id === outId(lane, io.label)) &&
        circuit.wires.some((wire) => wire.to.part === outId(lane, io.label) && wire.to.pin === "i"),
    ),
  );
  const working: { lane: number; gates: number; critical: number }[] = [];
  let cases = 0;
  let oscillating = false;
  for (const lane of connected) {
    if (!workshopLaneFits(project, order, lane, totalLanes)) continue;
    const checked = checkLane(project, order, lane, totalLanes);
    cases += checked.cases;
    oscillating ||= checked.oscillating;
    if (checked.pass) working.push({ lane, gates: checked.gates, critical: checked.critical });
  }
  const required = options.workingLaneIds;
  const pass =
    working.length > 0 &&
    (!required || required.every((lane) => working.some((checked) => checked.lane === lane)));
  const best = working.reduce<{ gates: number; critical: number } | null>(
    (previous, lane) =>
      !previous ||
      Math.max(1, lane.gates) * (lane.critical + 1) <
        Math.max(1, previous.gates) * (previous.critical + 1)
        ? lane
        : previous,
    null,
  );
  const critical = Math.max(0, ...working.map((lane) => lane.critical));
  return {
    pass,
    gates: best?.gates ?? 0,
    critical,
    cases,
    // An unrelated rejected lane cannot invalidate the captured, required working lane.
    oscillating: pass ? false : oscillating,
    rate: pass ? (working.length * 1000) / (tickMs(critical) * (options.speedMultiplier ?? 1)) : 0,
    workingLanes: working.map((lane) => lane.lane),
  };
}

/** Keep the chosen lane's dependencies, including transparent named signal tags. */
function laneProject(project: Project, order: Order, lane: number) {
  const circuit = project.circuits[project.main]!;
  const keep = new Set<string>();
  const pending = order.outputs.map((io) => outId(lane, io.label));
  while (pending.length) {
    const id = pending.pop()!;
    if (keep.has(id)) continue;
    keep.add(id);
    const part = circuit.parts.find((candidate) => candidate.id === id);
    if (part?.kind === "tag-recv" && part.label)
      pending.push(
        ...circuit.parts
          .filter((candidate) => candidate.kind === "tag-send" && candidate.label === part.label)
          .map((candidate) => candidate.id),
      );
    pending.push(
      ...circuit.wires.filter((wire) => wire.to.part === id).map((wire) => wire.from.part),
    );
  }
  for (const part of circuit.parts)
    if (part.id.startsWith("hub_i") || part.id === CLK_ID) keep.add(part.id);
  return {
    ...project,
    circuits: {
      ...project.circuits,
      [project.main]: {
        ...circuit,
        parts: circuit.parts.filter((part) => keep.has(part.id)),
        wires: circuit.wires.filter((wire) => keep.has(wire.from.part) && keep.has(wire.to.part)),
      },
    },
  };
}

function exhaustiveInputs(order: Order, index: number) {
  if (order.scan) return inputsFor(order, index);
  let remaining = index;
  return order.inputs.map((io) => {
    const value = remaining & ((1 << io.bits) - 1);
    remaining >>>= io.bits;
    return value;
  });
}

function checkLane(project: Project, order: Order, lane: number, totalLanes: number) {
  const isolated = laneProject(project, order, lane);
  const circuit = isolated.circuits[isolated.main]!;
  const engine = new Engine();
  engine.historyLimit = 0;
  engine.compile(isolated, isolated.main);
  const cost = engine.stats();
  const hasClock = circuit.wires.some((wire) => wire.from.part === CLK_ID);
  const caseCount = order.stream
    ? 144
    : order.scan
      ? 256
      : 2 ** order.inputs.reduce((bits, io) => bits + io.bits, 0);
  // The current catalog has at most 1,024 combinations. Keep future oversized specs bounded.
  if (caseCount > 4096)
    return {
      pass: false,
      gates: cost.gates,
      critical: cost.critical,
      cases: 0,
      oscillating: false,
    };
  const warmup = MAX_LATENCY + LOCK;
  const measureFrom = warmup + MAX_LATENCY;
  const states = Array.from({ length: totalLanes }, () => [] as number[]);
  const expected: number[][] = [];
  const candidates = Array.from({ length: hasClock ? MAX_LATENCY + 1 : 1 }, () => true);
  let oscillating = engine.oscillating;
  for (let tick = 0; tick < measureFrom + caseCount; tick++) {
    for (let inputLane = 0; inputLane < totalLanes; inputLane++) {
      const k = order.stream
        ? tick * totalLanes + inputLane + 1
        : (tick + inputLane * 137) % caseCount;
      const inputs = order.feed
        ? order.feed(states[inputLane]!, tick)
        : order.stream
          ? inputsFor(order, k)
          : exhaustiveInputs(order, k);
      let want: number[];
      if (order.stream) {
        const reset = order.inputs.findIndex((io) => io.label === "R");
        if (reset >= 0) inputs[reset] = tick === 0 ? 1 : 0;
        const [next, output] = order.stream(states[inputLane]!, inputs);
        states[inputLane] = next;
        want = output;
      } else want = order.fn(inputs, k);
      if (inputLane === lane) expected.push(want);
      order.inputs.forEach((io, index) =>
        engine.setInput(inId(inputLane, io.label), inputs[index]!),
      );
      oscillating ||= engine.oscillating;
    }
    if (hasClock) {
      engine.setInput(CLK_ID, 0);
      engine.setInput(CLK_ID, 1);
      oscillating ||= engine.oscillating;
    }
    if (tick < measureFrom) continue;
    const got = order.outputs.map((io) => {
      const value = engine.value(engine.netAt(outId(lane, io.label), "i", "in"), io.bits);
      return value.u ? -1 : value.v;
    });
    candidates.forEach((possible, latency) => {
      if (possible && !expected[tick - latency]!.every((want, index) => want === got[index]))
        candidates[latency] = false;
    });
  }
  return {
    pass: !oscillating && candidates.some(Boolean),
    gates: cost.gates,
    critical: cost.critical,
    cases: caseCount,
    oscillating,
  };
}
