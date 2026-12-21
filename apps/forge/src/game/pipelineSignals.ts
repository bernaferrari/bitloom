import type { Project } from "../model/types";
import { Engine } from "../sim/engine";
import { instruction, registerName } from "./mips";
import { stageIds } from "./pipelineCpu";
import type { SignalPath } from "./mipsPaths";

export const stageLabels = ["IF", "ID", "EX", "MEM", "WB"];
export const stageNames = ["Fetch", "Decode", "Execute", "Memory", "Write back"];
export const eventNames = { wait: "Load wait", redirect: "Branch taken", store: "Store" };
export type CpuEvent = keyof typeof eventNames;

export function samplePipeline(sim: Engine) {
  const read = (net: number, width: number) => {
    const signal = sim.value(net, width);
    return signal.u ? null : signal.v >>> 0;
  };
  const pin = (id: string, port: string, width = 32) => read(sim.netAt(id, port, "out"), width);
  const latched = (key: string, width = 32) => read(sim.nodeByKey.get(key)?.outs[0] ?? -1, width);
  const words = stageIds.map((id) => pin(id, "IR"));
  const pc = pin("ifetch", "PC", 8);
  const executing = latched("alu/Address", 8);
  const hold = pin("decode", "STALL", 1);
  const take = pin("alu", "TAKE", 1);
  const load = pin("alu", "LD", 5);
  const result = pin("alu", "Y");
  const target = pin("alu", "TARGET", 8);
  const address = pin("memory", "ADDR");
  const store = pin("memory", "STORE", 1);
  const value = latched("memory/Store");
  const loaded = pin("memory", "VALUE");
  const reg = pin("commit", "WD", 5);
  const write = pin("commit", "WV");
  const mem = words[3] ? instruction(words[3]) : null;
  const exe = words[2] ? instruction(words[2]) : null;
  const halt = !!take && exe?.imm === -1 && (exe.op === 4 || exe.op === 5);
  const fault = words.includes(null) || [pc, take, hold, store, reg].includes(null);
  const events: CpuEvent[] = [];
  if (hold) events.push("wait");
  if (take && !halt) events.push("redirect");
  if (store) events.push("store");
  const byte = (at: number | null) => (at === null ? "X" : 4 * at);
  const detail = [
    "PC " + byte(pc),
    hold ? "Wait for " + registerName(load ?? 0) : take ? "Flush" : "Read",
    take
      ? "PC → " + byte(target)
      : exe?.op === 4 || exe?.op === 5
        ? "Continue"
        : exe?.op === 43 || exe?.op === 35
          ? "Byte " + (result ?? "X")
          : "= " + (result ?? "X"),
    store ? "RAM[" + address + "] ← " + value : mem?.op === 35 ? "Load " + loaded : "Pass through",
    reg ? registerName(reg) + " ← " + write : "No write",
  ];
  return {
    words,
    pc,
    executing,
    hold,
    take,
    load,
    target,
    address,
    store,
    value,
    reg,
    write,
    halt,
    fault,
    events,
    detail,
  };
}
export type PipelineFrame = ReturnType<typeof samplePipeline>;

export function headline(frame: PipelineFrame) {
  if (frame.fault) return ["Unknown signal", "Check the stage connections."];
  if (frame.halt) return ["End of program", "The last branch loops back to itself."];
  if (frame.hold)
    return [
      "Load wait",
      "Decode needs " +
        registerName(frame.load ?? 0) +
        " from the load in Execute. Fetch and Decode pause for one cycle.",
    ];
  if (frame.take)
    return [
      "Branch taken",
      "Discard the two younger instructions and fetch PC " + 4 * frame.target! + ".",
    ];
  if (frame.store)
    return [
      "Memory write",
      "Store " + frame.value + " at byte " + frame.address + " on the next clock edge.",
    ];
  if (frame.reg)
    return [
      "Write back",
      "Write " + frame.write + " to " + registerName(frame.reg) + " on the next clock edge.",
    ];
  return ["Instruction flow", "Each clock edge advances the pipeline."];
}

const traceCache = new WeakMap<Project, PipelineFrame[]>();
// Record signals from an independent copy of the user's circuit. Stop after
// the final self-branch reaches write-back, allowing earlier stores to drain.
export function hardwareTrace(p: Project) {
  const cached = traceCache.get(p);
  if (cached) return cached;
  const sim = new Engine();
  sim.compile(p, p.main);
  const frames: PipelineFrame[] = [];
  let end = 255;
  for (let t = 0; t <= end; t++) {
    const frame = samplePipeline(sim);
    frames.push(frame);
    if (frame.fault) break;
    if (frame.halt) end = Math.min(end, t + 2);
    sim.tick();
    sim.tick();
  }
  traceCache.set(p, frames);
  return frames;
}

export function pipelinePaths(p: Project, sim: Engine) {
  const frame = samplePipeline(sim);
  const main = p.circuits[p.main]!;
  const paths: SignalPath[] = [];
  const add = (id: string, title: string, caption: string, pins: string[]) => {
    const wires = main.wires.filter((w) => pins.includes(w.from.pin));
    paths.push({
      id,
      title,
      caption,
      parts: new Set(wires.flatMap((w) => [w.from.part, w.to.part])),
      wires: new Set(wires.map((w) => w.id)),
    });
  };
  add("flow", "Instructions", headline(frame)[1]!, ["IR"]);
  add(
    "control",
    "Control",
    "A load can hold Fetch. A taken branch clears the next two instructions.",
    ["LD", "STALL", "TAKE", "TARGET"],
  );
  add(
    "values",
    "Data",
    "Execute can use a result from Memory or Write back before the register changes.",
    ["A", "B", "Y", "DATA", "DST", "VALUE", "WD", "WV"],
  );
  return { paths, preferred: "flow" };
}
