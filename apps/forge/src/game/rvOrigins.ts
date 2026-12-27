import type { instructionPaths } from "./instructionPath";
import type { PipelineFrame } from "./pipelineSignals";
import { rvDecode } from "./rvProgram";

type Paths = ReturnType<typeof instructionPaths>["paths"];
type Source = {
  label: string;
  value: number | null;
  writer?: number;
  committed?: number;
  latest?: number | null;
};
export type Execution = {
  cycle: number;
  index: number;
  pc: number;
  pass: number;
  word: number;
  inputs: Source[];
  result?: { label: string; value: number | null; cycle: number; stage: number };
  expression?: string;
};

// Associate effects with their actual fetch, even when a load holds the whole
// pipeline or a loop fetches the same word several times. A dependency points
// to the preceding architectural writer. The measured input may disagree.
export function rvOrigins(frames: PipelineFrame[], paths: Paths) {
  const registers = new Map<number, Execution[]>();
  const bytes = new Map<number, Execution>();
  const passes = new Map<number, number>();
  const executions = new Map<number, Execution>();
  paths.forEach((path, index) => {
    const ex = frames[0]!.layout.ex;
    const run = path.find((v) => v.stage === ex && v.state === "advance");
    if (!run) return;
    const f = frames[run.cycle]!;
    const op = rvDecode(run.word);
    if (!f.native || f.executing == null || !op) return;
    const pc = f.executing * 4;
    const pass = (passes.get(pc) ?? 0) + 1;
    passes.set(pc, pass);
    const inputs: Source[] = [];
    const item: Execution = { cycle: run.cycle, index, word: run.word, pc, pass, inputs };
    executions.set(index, item);
    function operand(reg: number, value: number | null) {
      const writes = registers.get(reg);
      const previous = writes?.at(-1);
      // The newest writer can still be in flight. Link a stale value only
      // when the most recent completed register write actually agrees.
      let committed: number | undefined;
      if (writes && value != null && previous?.result?.value !== value) {
        for (let n = writes.length - 1; n >= 0; n--) {
          const earlier = writes[n]!;
          if (earlier.result!.cycle >= item.cycle) continue;
          if (earlier.result!.value === value) committed = earlier.index;
          break;
        }
      }
      inputs.push({
        label: "x" + reg,
        committed,
        value,
        writer: previous?.index,
        latest: previous?.result?.value,
      });
    }
    if (!f.halt && [3, 19, 35, 51, 99, 103].includes(op.op)) operand(op.rs, f.left);
    if (!f.halt && [35, 51, 99].includes(op.op)) operand(op.rt, f.right);
    if (f.trap) return;
    const mem = path.find((v) => v.stage === ex + 1 && v.state === "advance");
    const m = mem && frames[mem.cycle];
    const wb = path.find((v) => v.stage === ex + 2 && v.state === "advance");
    const w = wb && frames[wb.cycle];
    if (mem && m && m.address != null && op.width) {
      const address = m.address;
      const store = m.store === 1 && op.op === 35;
      if (store)
        item.result = {
          label: "RAM[" + address + "]",
          value: m.value,
          cycle: mem.cycle,
          stage: mem.stage,
        };
      // A single word can come from four different byte stores. Only
      // coalesce contiguous bytes that still have the same last writer.
      for (let at = 0; at < op.width;) {
        if (store) {
          bytes.set(address + at++, item);
          continue;
        }
        if (op.op !== 3) break;
        const previous = bytes.get(address + at);
        const start = at++;
        while (at < op.width && bytes.get(address + at) === previous) at++;
        const count = at - start;
        const part = (n: number, shift: number) =>
          ((n >>> (8 * shift)) & (0xffffffff >>> (32 - 8 * count))) >>> 0;
        const origin = previous?.result;
        const base = origin && frames[origin.cycle]?.address;
        inputs.push({
          label: "RAM[" + (address + start) + (count > 1 ? "–" + (address + at - 1) : "") + "]",
          value: m.loaded == null ? null : part(m.loaded, start),
          writer: previous?.index,
          latest:
            origin?.value == null || base == null
              ? undefined
              : part(origin.value, address + start - base),
        });
      }
    }
    if (wb && w?.reg) {
      item.result = { label: "x" + w.reg, value: w.write, cycle: wb.cycle, stage: wb.stage };
      const writes = registers.get(w.reg) ?? [];
      writes.push(item);
      registers.set(w.reg, writes);
    }
    const right = op.op === 19 ? op.imm : f.right;
    if (
      f.left != null &&
      right != null &&
      f.result != null &&
      ["add", "addi", "sub"].includes(op.mnemonic)
    ) {
      const minus = op.mnemonic === "sub" || right < 0;
      const wraps = (minus ? f.left - Math.abs(right) : f.left + right) !== f.result;
      item.expression =
        f.left + (minus ? " − " : " + ") + Math.abs(right) + (wraps ? " → " : " = ") + f.result;
    }
  });
  return executions;
}
