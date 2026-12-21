import type { Project } from "../model/types";
import { instruction, mipsDetails, sampleMips } from "./mips";
import { programTrace } from "./mipsTrace";

type Operation = {
  pc: number;
  mnemonic: string;
  args: string;
  taken: boolean;
  dest: number;
  sources: { register: number; value: number | null; writer?: number }[];
  effect: string;
  result: string;
  data: string;
};

// A dynamic instruction is identified by its position in the trace. Two
// executions of one PC can have entirely different inputs and producers.
export function pipelineTrace(project: Project) {
  const writers = new Map<number, number>();
  const operations: Operation[] = [];
  let error = "";
  const pcs = programTrace(project, (sim) => {
    if (error) return;
    const frame = sampleMips(sim);
    const { dest, explain, stages } = mipsDetails(frame);
    if (explain.error || frame.ir === null || frame.pc === null) {
      error = explain.text;
      return;
    }
    const { mnemonic, args, operands, op } = instruction(frame.ir);
    const sources = operands.flatMap((token) =>
      typeof token === "string" || token.port === "write"
        ? []
        : [
            {
              register: token.register,
              value: token.port === "A" ? frame.a : frame.b,
              writer: writers.get(token.register),
            },
          ],
    );
    if (dest) writers.set(dest, operations.length);
    operations.push({
      pc: frame.pc,
      mnemonic,
      args,
      sources,
      dest,
      taken: (op === 4 || op === 5) && frame.take === 1,
      effect: explain.text,
      result: stages.execute!,
      data: stages.data!,
    });
  });
  if (!error && pcs.length < 128 && !operations.at(-1)?.taken)
    error = "Trace stopped. Check the program counter.";
  return { operations, error };
}

export type PipelineRow = Operation & {
  fetch: number;
  decode: number;
  execute: number;
  memory: number;
  write: number;
  redirect: boolean;
  waitingFor?: number;
};

export function schedulePipeline(operations: Operation[], forwarding: boolean) {
  const rows: PipelineRow[] = [];
  let stalls = 0;
  let flushed = 0;
  for (const op of operations) {
    const previous = rows.at(-1);
    // Predict sequential fetch. Resolve a taken branch at the end of EX.
    const redirect = previous?.taken ?? false;
    const fetch = !previous ? 1 : redirect ? previous.execute + 1 : previous.decode;
    const decode = Math.max(fetch + 1, previous?.execute ?? 0);
    let execute = decode + 1;
    let waitingFor: number | undefined;
    for (const { writer } of op.sources) {
      if (writer === undefined) continue;
      const producer = rows[writer]!;
      // WB writes before ID reads. With bypasses, EX (including store
      // data and branch comparison) can use the preceding cycle's result.
      const ready = forwarding
        ? producer.mnemonic === "lw"
          ? producer.memory
          : producer.execute
        : producer.write;
      if (ready >= execute) {
        waitingFor = writer;
        execute = ready + 1;
      }
    }
    stalls += execute - decode - 1;
    if (redirect) flushed += 2;
    rows.push({
      ...op,
      fetch,
      decode,
      execute,
      memory: execute + 1,
      write: execute + 2,
      redirect,
      waitingFor,
    });
  }
  return { rows, stalls, flushed, cycles: rows.at(-1)?.write ?? 0 };
}
