import { hexWords } from "../game/pixelProgram";
import { operandSource } from "../game/pipelineSignals";
import { observeRV } from "../game/rvExperiment";
import { rvLine } from "../game/rvProgram";
import { unit } from "../game/rvUnits";
import type { Project } from "../model/types";
import type { Engine } from "../sim/engine";
import type { ForwardChoice } from "./forwarding";
import { buildStudentRV, studentIssue } from "./rvBridge";

export type ForwardLane = {
  src: number;
  index: number;
  chosen: ForwardChoice;
  value: number | null;
  raw: number | null;
  mem: number | null;
  wb: number | null;
};
export type ForwardFrame = {
  cycle: number;
  pc: number | null;
  instruction: string;
  md: number;
  wd: number;
  a: ForwardLane;
  b: ForwardLane;
  blocked: boolean;
};
export type ForwardRun = {
  passed: boolean;
  cycles: number;
  issue?: string;
  trace: ForwardFrame[];
  stores: { cycle: number; address: number; value: number | null }[];
};

const encodings = ["raw", "wb", "mem"] as const;

/** Replace the bypass definition shared by both operand lanes. Decode's
 * register file and load-use interlock are deliberately left intact. */
export function buildForwardRV(
  wide: Project,
  choices: readonly ForwardChoice[],
  source: string,
): Project {
  const data = Array.from(choices, (key) => (key === "" ? -1 : encodings.indexOf(key)));
  if (data.length !== 8 || data.includes(-1)) throw Error("Choose a source for all eight rows.");
  const p = buildStudentRV(wide, source, 16);
  p.name = "RV32I · Forwarding";
  unit(
    p,
    "bypass",
    "Forwarding control",
    { SRC: 5, RAW: 32, MD: 5, MV: 32, WD: 5, WV: 32 },
    { VALUE: 32 },
    (n) => {
      // Use raw equality, including x0. The student's lookup table is
      // solely responsible for prioritizing producers and protecting x0.
      const wd = n.cmp("SRC.o", "WD.o", 5).eq;
      const md = n.cmp("SRC.o", "MD.o", 5).eq;
      const zero = n.cmp("SRC.o", n.k(0, 5), 5).eq;
      n.add("merge", { bits: 3 }, "row");
      for (const [i, bit] of [wd, md, zero].entries()) n.wire(bit, "row.b" + i);
      n.add("rom", { addr: 3, bits: 2, data: hexWords(data) }, "policy");
      n.wire("row.o", "policy.a");
      n.add("split", { bits: 2 }, "choice");
      n.wire("policy.q", "choice.i");
      // Keep the editor's existing "Forward from Memory" control live.
      n.add("const", { bits: 1, value: 1 }, "enable");
      n.add("and", { bits: 1, inputs: 2 }, "forward");
      n.wire("choice.b1", "forward.i0");
      n.wire("enable.o", "forward.i1");
      const older = n.mux(["RAW.o", "WV.o"], "choice.b0", 32);
      return { VALUE: n.mux([older, "MV.o"], "forward.o", 32) };
    },
  );
  for (const part of p.circuits.bypass!.parts) {
    if (part.id === "policy") part.label = "Source table";
    if (part.id === "enable") part.label = "Forward";
  }
  return p;
}

function read(sim: Engine, path: string[], part: string, width: number) {
  const value = sim.value(sim.instanceOutput(path, part, "o"), width);
  return value.u || value.z ? null : value.v >>> 0;
}

function lane(sim: Engine, path: string[], value: number | null): ForwardLane {
  const selected = operandSource(sim, path);
  const src = read(sim, path, "SRC", 5);
  const index = read(sim, path, "row", 3);
  if (index === null || src === null) throw Error("Unknown forwarding address.");
  return {
    src,
    index,
    value,
    chosen: selected === "RAW" ? "raw" : selected === "MV" ? "mem" : selected === "WV" ? "wb" : "",
    raw: read(sim, path, "RAW", 32),
    mem: read(sim, path, "MV", 32),
    wb: read(sim, path, "WV", 32),
  };
}

/** Observe live mux selectors and bus values, including held cycles. Never
 * synthesize a selection from the expected answer or infer one by data equality. */
export function runForwardRV(
  wide: Project,
  choices: readonly ForwardChoice[],
  source: string,
): ForwardRun {
  const trace: ForwardFrame[] = [];
  const stores: ForwardRun["stores"] = [];
  try {
    const p = buildForwardRV(wide, choices, source);
    const live = observeRV(p, (sim, frame, cycle) => {
      if (frame.store && frame.address !== null)
        stores.push({ cycle, address: frame.address, value: frame.value });
      const word = frame.words[frame.layout.ex];
      if (!word || frame.stopped || frame.fault) return;
      const md = read(sim, ["alu"], "MD", 5);
      const wd = read(sim, ["alu"], "WD", 5);
      if (md === null || wd === null) throw Error("Unknown destination register.");
      trace.push({
        cycle,
        pc: frame.executing === null ? null : 4 * frame.executing,
        instruction: rvLine(word),
        md,
        wd,
        a: lane(sim, ["alu", "forwardA"], frame.left),
        b: lane(sim, ["alu", "forwardB"], frame.right),
        blocked: frame.blocked,
      });
    });
    return {
      passed: live.complete && !live.error,
      cycles: live.cycles,
      issue: studentIssue(live),
      trace,
      stores,
    };
  } catch (error) {
    return {
      passed: false,
      cycles: 0,
      issue: error instanceof Error ? error.message : "Cannot run this processor.",
      trace,
      stores,
    };
  }
}
