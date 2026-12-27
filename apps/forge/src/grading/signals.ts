import { mask } from "../model/library";
import type { Circuit } from "../model/types";
import type { Engine } from "../sim/engine";
import { bindPins, circuitPins, type BoundPin } from "./pins";
import type { Pattern } from "./values";

/** Bump when the simulator's grading semantics change, independently of the file schema. */
export const SIMULATOR_VERSION = "forge-engine-2026.12.25.1";

interface IO {
  label: string;
  bits?: number;
}

export function bindIO(circuit: Circuit, inputs: readonly IO[], outputs: readonly IO[]) {
  return bindPins(
    [
      ...inputs.map((io) => ({ name: io.label, width: io.bits ?? 1, dir: "in" as const })),
      ...outputs.map((io) => ({ name: io.label, width: io.bits ?? 1, dir: "out" as const })),
    ],
    circuitPins(circuit),
  );
}

/** All changes in one test vector happen on the same delta. Omitted inputs hold through a sequence. */
export function driveRow(
  engine: Engine,
  pins: ReadonlyMap<string, BoundPin>,
  set: Record<string, number>,
  clearMissing = false,
) {
  const drives = new Map<string, number>();
  for (const [label, pin] of pins) {
    if (pin.dir !== "in" || (!clearMissing && !Object.hasOwn(set, label))) continue;
    drives.set(pin.part.id, ((set[label] ?? 0) & mask(pin.width)) >>> 0);
  }
  if (drives.size) engine.driveInputs(drives);
}

/** Always read both words from the same sample, including disconnected and partially floating buses. */
export function sampleOutput(engine: Engine, partId: string, width: number) {
  const net = engine.netAt(partId, "i", "in");
  const value = engine.value(net, width);
  const lowMask = mask(width);
  const highMask = width > 32 ? mask(width - 32) : 0;
  const z = ((value.z ?? 0) & lowMask) >>> 0;
  return {
    v: (value.v & lowMask) >>> 0,
    u: ((value.u | z) & lowMask) >>> 0,
    high: ((value.high ?? 0) & highMask) >>> 0,
    highU: ((value.highU ?? 0) & highMask) >>> 0,
    z,
    released:
      net < 0 || (width <= 32 && z === lowMask) || engine.producer(net)?.state.floating === true,
  };
}

export function compareSignal(sample: ReturnType<typeof sampleOutput>, expected: Pattern) {
  const wrong = (((sample.v ^ expected.v) | sample.u) & expected.care) >>> 0;
  const highWrong =
    (((sample.high ^ (expected.high ?? 0)) | sample.highU) & (expected.highCare ?? 0)) >>> 0;
  return { pass: !wrong && !highWrong, wrong, highWrong };
}

export interface Mismatch {
  label: string;
  expected: number;
  actual: number | "X";
  wrong: number;
  unknown: number;
}

/** The one-word check used by game levels, shared challenges and the connected classroom. */
export function checkOutputs(
  engine: Engine,
  pins: ReadonlyMap<string, BoundPin>,
  expected: Record<string, number | null>,
) {
  const got: Record<string, number | "X"> = Object.create(null);
  let mismatch: Mismatch | undefined;
  for (const [label, pin] of pins) {
    if (pin.dir !== "out" || !Object.hasOwn(expected, label)) continue;
    const sample = sampleOutput(engine, pin.part.id, pin.width);
    const actual = pin.width > 32 || sample.u ? "X" : sample.v;
    got[label] = actual;
    const want = expected[label];
    if (want == null || mismatch) continue;
    const { wrong } = compareSignal(sample, { v: want, care: mask(pin.width) });
    if (wrong || want !== actual)
      mismatch = { label, expected: want, actual, wrong, unknown: sample.u };
  }
  // A missing or ambiguous required output cannot pass by omission.
  for (const [label, want] of Object.entries(expected)) {
    if (want == null || Object.hasOwn(got, label)) continue;
    got[label] = "X";
    mismatch ??= { label, expected: want, actual: "X", wrong: 0, unknown: 0 };
  }
  return { got, pass: !mismatch && !engine.oscillating, ...(mismatch && { mismatch }) };
}
