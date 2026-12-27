import { rvExperiment } from "../game/rvExperiment";
import { buildRV, sizes, type Lines } from "../game/rvHardware";
import { rvLessons, rvLine } from "../game/rvProgram";
import { chipBoundary } from "../model/library";
import type { Project } from "../model/types";
import { checkBundle, collectChip, rekeyBundle } from "../net/blueprint";

export const studentRVSource = rvLessons[0]!.source;

interface RVSample {
  cycle: number;
  /** Byte PC in Execute. A bubble has no PC. Writes belong to older instructions. */
  pc: number | null;
  instruction: string;
  effect: string;
  data?: { address: number; line: number; hit: boolean; store: boolean; resident: number | null };
}

export interface StudentRVReport {
  lines: Lines;
  passed: boolean;
  cycles: number;
  /** Load hits and misses only. A store allocates a line and writes through to RAM. */
  dataHits: number;
  dataMisses: number;
  fetchMisses: number;
  waitCycles: number;
  trace: RVSample[];
  stores: { cycle: number; address: number; value: number | null }[];
  issue?: string;
  mismatch?: { cycle: number; expected: string; observed: string };
}

/** Make an independently editable machine. Only referenced student definitions cross over. */
export function buildStudentRV(wide: Project, source: string, lines: Lines = 4): Project {
  if (!sizes.includes(lines)) throw Error("Choose 4, 16 or 64 cache lines.");
  const bundle = collectChip(wide, wide.main);
  if (!bundle || checkBundle(bundle).missing.length)
    throw Error("Restore the missing adder chips.");
  const { inputs, outputs } = chipBoundary(bundle.circuits[bundle.root]!);
  const input = (id: string, bits: number) =>
    inputs.some((pin) => pin.partId === id && pin.width === bits);
  if (
    !input("a", 32) ||
    !input("b", 32) ||
    !input("cin", 1) ||
    !outputs.some((pin) => pin.partId === "sum" && pin.width === 32)
  )
    throw Error("The adder needs 32-bit A, B and Sum ports and a one-bit carry input.");

  const adder = rekeyBundle(structuredClone(bundle), (id) => "student_" + id);
  const p = buildRV(source, lines, undefined, adder);
  p.name = "RV32I · " + p.circuits[adder.root]!.name;
  return p;
}

export function studentIssue(live: ReturnType<typeof rvExperiment>["live"]) {
  const mismatch = live.error;
  let issue: string | undefined;
  // A missing future write when the trace budget expires is inconclusive. A
  // wrong value already measured in a stage is evidence, even if control later stalls.
  if (mismatch?.stage !== undefined) {
    issue =
      "Cycle " + mismatch.cycle + " · " + mismatch.observed + " instead of " + mismatch.expected;
  } else if (live.trace.some((f) => f.fault)) {
    issue = "An unknown signal reached the pipeline. Check the adder wiring.";
  } else if (!live.complete && !live.trap && !live.stop?.halt) {
    issue = "Program did not stop within " + live.cycles + " cycles. Check the loop or add halt.";
  } else if (live.trap === "Illegal instruction" || live.trap === "End of ROM") {
    issue = live.trap + ". Check the jump target or add halt at the end of the program.";
  } else if (mismatch) {
    issue = "Expected " + mismatch.expected + " before the pipeline stopped.";
  } else if (!live.complete) {
    issue = live.trap ?? "The processor stopped with an unknown result.";
  }
  return issue;
}

/**
 * Execute the physical pipeline, then compare against the independent sequential ISA model.
 * Use the live row only so a single request never simulates the other cache sizes.
 */
export function runStudentRV(wide: Project, source: string, lines: Lines = 4): StudentRVReport {
  try {
    const { live } = rvExperiment(buildStudentRV(wide, source, lines));
    const stores: StudentRVReport["stores"] = [];
    const requests = new Map(live.transactions.map((data) => [data.cycle, data]));
    const trace = live.trace.map((frame, cycle): RVSample => {
      const word = frame.words[frame.layout.ex];
      const request = requests.get(cycle);
      const effects: string[] = [];
      if (frame.reg) effects.push("x" + frame.reg + " ← " + (frame.write ?? "X"));
      if (request && !request.store) {
        effects.push("RAM[" + request.address + "] · " + (request.hit ? "hit" : "miss"));
      }
      if (frame.store && frame.address !== null) {
        stores.push({ cycle, address: frame.address, value: frame.value });
        effects.push("RAM[" + frame.address + "] ← " + (frame.value ?? "X"));
      }
      if (frame.trap) effects.push(frame.trap);
      return {
        cycle,
        pc: word && frame.executing !== null ? frame.executing * 4 : null,
        instruction: word ? rvLine(word) : "",
        effect: effects.join(" · "),
        data: request && {
          address: request.address,
          line: request.line,
          hit: request.hit === 1,
          store: request.store,
          resident: request.resident,
        },
      };
    });
    const mismatch = live.error;
    const issue = studentIssue(live);
    return {
      lines,
      passed: live.complete && !mismatch,
      cycles: live.cycles,
      dataHits: live.transactions.filter((t) => !t.store && t.hit === 1).length,
      dataMisses: live.dataMisses,
      fetchMisses: live.misses.length,
      waitCycles: live.waitCycles,
      trace,
      stores,
      issue,
      mismatch,
    };
  } catch (error) {
    return {
      lines,
      passed: false,
      cycles: 0,
      dataHits: 0,
      dataMisses: 0,
      fetchMisses: 0,
      waitCycles: 0,
      trace: [],
      stores: [],
      issue: error instanceof Error ? error.message : "Cannot run this processor.",
    };
  }
}
