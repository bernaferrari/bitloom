import { LIBRARY } from "../../model/library";
import type { Project } from "../../model/types";
import { Engine, type Trace } from "../../sim/engine";
import { exportCirc } from "./export";
import { importCirc } from "./import";

type Phase = "pins" | "reset" | "drive" | "first edge" | "second edge";
type Divergence = {
  circuit: string;
  cycle: number;
  phase: Phase;
  pin: string;
  expected: unknown;
  actual: unknown;
};

export interface Verification {
  status: "matched" | "unsupported" | "inconclusive" | "divergent";
  circuits: number;
  pins: number;
  clocks: number;
  vectors: number;
  samples: number;
  reasons: string[];
  firstDifference?: Divergence;
}

function describe(trace: Trace) {
  // A probe and an LED both become Logisim output pins. The observable
  // contract is the direction, label, order and width, independent of the icon.
  return [
    trace.label,
    trace.kind === "clock" ? "clock" : LIBRARY[trace.kind]?.boundary,
    trace.width,
  ];
}

// Exhaustive through ten data bits. Wider interfaces get fixed boundary patterns
// and a reproducible stream of words including every bit above the low 32.
function* stimuli(inputs: Trace[]) {
  const bits = inputs.reduce((sum, input) => sum + input.width, 0);
  let seed = 0x12345678;
  const word = () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return BigInt(seed);
  };
  for (let row = 0; row < (bits <= 10 ? 2 ** bits : 256); row++) {
    let shift = bits;
    yield inputs.map(({ width }) => {
      shift -= width;
      const v =
        bits <= 10
          ? BigInt(row >> shift)
          : row === 0
            ? 0n
            : row === 1
              ? -1n
              : (word() << 32n) | word();
      return BigInt.asUintN(width, v);
    });
  }
}

function initial(): Verification {
  return {
    status: "matched",
    circuits: 0,
    pins: 0,
    clocks: 0,
    vectors: 0,
    samples: 0,
    reasons: [],
  };
}

export function compareProjects(before: Project, after: Project): Verification {
  const result = initial();
  const actual = new Map(Object.values(after.circuits).map((c) => [c.name, c]));
  const expected = Object.values(before.circuits);
  const originalMain = before.circuits[before.main]?.name;
  const restoredMain = after.circuits[after.main]?.name;
  function mismatch(firstDifference: Divergence): Verification {
    return { ...result, status: "divergent", firstDifference };
  }
  if (expected.length !== actual.size || originalMain !== restoredMain) {
    return mismatch({
      circuit: before.main,
      cycle: 0,
      phase: "pins",
      pin: "circuits",
      expected: [originalMain, expected.length],
      actual: [restoredMain, actual.size],
    });
  }
  for (const circuit of expected) {
    const name = circuit.name,
      restored = actual.get(name);
    if (!restored)
      return mismatch({
        circuit: name,
        cycle: 0,
        phase: "pins",
        pin: "circuit",
        expected: name,
        actual: null,
      });
    const left = new Engine(),
      right = new Engine();
    left.compile(before, circuit.id);
    right.compile(after, restored.id);
    // Traces follow the same top-to-bottom order as the analysis view. This also
    // distinguishes two unnamed pins and detects silently reordered interfaces.
    const pins = left.traces.map(describe);
    const reopened = right.traces.map(describe);
    if (JSON.stringify(pins) !== JSON.stringify(reopened)) {
      return mismatch({
        circuit: name,
        cycle: 0,
        phase: "pins",
        pin: "interface",
        expected: pins,
        actual: reopened,
      });
    }
    result.circuits++;
    const inputs = (e: Engine) =>
      e.traces.filter((t) => t.kind !== "clock" && LIBRARY[t.kind]?.boundary === "input");
    const ins = inputs(left),
      reins = inputs(right);
    const outputs = left.traces.filter((t) => LIBRARY[t.kind]?.boundary === "output");
    const clocks = left.traces.filter((t) => t.kind === "clock").length;
    result.clocks += clocks;
    result.pins += left.traces.length - clocks;
    if (!outputs.length) result.reasons.push(name + ": no output pin to verify");
    for (const pin of outputs) {
      if (pin.net < 0) result.reasons.push(name + ": unconnected output " + pin.label);
    }
    const unobserved = new Set(outputs.filter((t) => t.net >= 0));
    let cycle = 0;
    function sample(phase: Phase) {
      result.samples++;
      if (left.oscillating || right.oscillating) {
        result.reasons.push(name + ": did not settle at cycle " + cycle);
        return { ...result, status: "inconclusive" as const };
      }
      for (const [i, pin] of left.traces.entries()) {
        const expected = left.value(pin.net, pin.width);
        if (phase !== "reset" && !expected.u && !expected.highU && !expected.z)
          unobserved.delete(pin);
        const actual = right.value(right.traces[i]!.net, pin.width);
        if (JSON.stringify(expected) !== JSON.stringify(actual)) {
          return mismatch({ circuit: name, cycle, phase, pin: pin.label, expected, actual });
        }
      }
    }
    left.reset();
    right.reset();
    const reset = sample("reset");
    if (reset) return reset;
    const sequential = left.nodes.some(
      (n) => n.part.kind === "clock" || n.def.category === "memory",
    );
    for (const values of stimuli(ins)) {
      cycle++;
      result.vectors++;
      left.driveInputs(new Map(ins.map((p, i) => [p.key, values[i]!])));
      right.driveInputs(new Map(reins.map((p, i) => [p.key, values[i]!])));
      const driven = sample("drive");
      if (driven) return driven;
      if (sequential) {
        for (const phase of ["first edge", "second edge"] as const) {
          left.tick();
          right.tick();
          const difference = sample(phase);
          if (difference) return difference;
        }
      }
    }
    left.reset();
    right.reset();
    const final = sample("reset");
    if (final) return final;
    for (const pin of unobserved)
      result.reasons.push(name + ": output never fully known " + pin.label);
  }
  if (result.reasons.length) result.status = "inconclusive";
  return result;
}

export function verifyRoundTrip(xml: string): Verification {
  const unsupported = (reasons: string[]): Verification => ({
    ...initial(),
    status: "unsupported",
    reasons,
  });
  let original: ReturnType<typeof importCirc>;
  try {
    original = importCirc(xml);
  } catch (error) {
    return unsupported([String(error)]);
  }
  if (original.report.errors.length) return unsupported(original.report.errors);
  const converted = exportCirc(original.project);
  if (converted.report.errors.length) return unsupported(converted.report.errors);
  const reopened = importCirc(converted.xml);
  if (reopened.report.errors.length) return unsupported(reopened.report.errors);
  return compareProjects(original.project, reopened.project);
}
