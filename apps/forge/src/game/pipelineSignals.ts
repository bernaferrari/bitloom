import type { Project } from "../model/types";
import { rvDecode, nativeRV } from "./rvProgram";
import { Engine } from "../sim/engine";
import { electricalRevision, type ElectricalRevision } from "../sim/electrics";
import { instruction, registerName } from "./mips";
import { stageLayout } from "./depth";
import type { SignalPath } from "./mipsPaths";

export function issued(word: number, rv: boolean, native = false) {
  if (native) return rvDecode(word) ?? { ...instruction(word), mnemonic: "Illegal", args: "" };
  const op = instruction(word);
  if (!rv) return op;
  const { rs, rt, rd, imm } = op;
  const mnemonic =
    ({ addu: "add", subu: "sub", addiu: "addi" } as Record<string, string>)[op.mnemonic] ??
    op.mnemonic;
  if (word === 0x1000ffff) return { ...op, mnemonic: "halt", args: "" };
  const args =
    op.op === 0
      ? "x" + rd + ", x" + rs + ", x" + rt
      : op.op === 4 || op.op === 5
        ? "x" + rs + ", x" + rt + ", " + (imm + 1) * 4
        : op.op === 9
          ? "x" + rt + ", x" + rs + ", " + imm
          : "x" + rt + ", " + imm + "(x" + rs + ")";
  return { ...op, mnemonic, args };
}
export const eventNames = {
  memoryWait: "RAM wait",
  miss: "Fetch miss",
  dataMiss: "Data miss",
  wait: "Load wait",
  redirect: "Branch taken",
  store: "Store",
};
export type CpuEvent = keyof typeof eventNames;

export function operandSource(sim: Engine, path: string[]) {
  const hit = (name: string) => {
    const value = sim.value(sim.instanceOutput(path, name, "HIT", true), 1);
    return value.u ? null : value.v;
  };
  const recent = hit("recent");
  if (recent === null) {
    // In the programmable bypass unit the two physical mux selects come
    // from a student's ROM, with a separate enable on the memory path.
    const net = sim.instanceOutput(path, "choice", "b0", true);
    if (net < 0) return null;
    const memory = sim.value(sim.instanceOutput(path, "forward", "o", true), 1);
    if (memory.u) return null;
    if (memory.v) return "MV";
    const writeback = sim.value(net, 1);
    return writeback.u ? null : writeback.v ? "WV" : "RAW";
  }
  if (recent) return "MV";
  const older = hit("older");
  return older === null ? null : older ? "WV" : "RAW";
}

export function samplePipeline(sim: Engine) {
  const read = (net: number, width: number) => {
    const signal = sim.value(net, width);
    return signal.u ? null : signal.v >>> 0;
  };
  const pin = (id: string, port: string, width = 32) => read(sim.netAt(id, port, "out"), width);
  const latched = (key: string, width = 32) => read(sim.nodeByKey.get(key)?.outs[0] ?? -1, width);
  const layout = stageLayout(sim.root.circuit);
  const { ex } = layout;
  const clearBuffers = latched("fetchBuffer1/flush", 1) !== 0;
  const rv = sim.nodeByKey.has("ifetch/cache/mask");
  const native = sim.nodeByKey.has("ifetch/timer/Elapsed");
  const stopped = native && latched("alu/Stopped", 1) === 1;
  const blocked = native && pin("memory", "RUN", 1) === 0;
  const words = layout.ids.map((id) => pin(id, "IR"));
  if (native) words[ex] = latched("alu/IDEX");
  const pc = pin("ifetch", "PC", 8);
  const executing = latched("alu/Address", 8);
  const hold = pin("decode", "STALL", 1);
  const take = pin("alu", "TAKE", 1);
  const load = pin("alu", "LD", 5);
  const result = pin("alu", "Y");
  const target = pin("alu", "TARGET", 8);
  const address = pin("memory", "ADDR");
  const store = pin("memory", "STORE", 1);
  const rawValue = latched("memory/Store");
  const loaded = pin("memory", "VALUE");
  const reg = blocked ? 0 : pin("commit", "WD", 5);
  const write = pin("commit", "WV");
  const mem = words[ex + 1] ? issued(words[ex + 1]!, rv, native) : null;
  const exe = words[ex] ? issued(words[ex]!, rv, native) : null;
  const value =
    rawValue == null || !native || mem?.op !== 35
      ? rawValue
      : mem.fn === 0
        ? rawValue & 255
        : mem.fn === 1
          ? rawValue & 65535
          : rawValue;
  const reading = mem?.op === (native ? 3 : 35);
  const storing = mem?.op === (native ? 35 : 43);
  const fetchAge = latched("ifetch/timer/Elapsed", 5) ?? 0;
  const dataAge = latched("memory/mem/timer/Elapsed", 5) ?? 0;
  const dataDelay = latched("memory/mem/timing/" + (storing ? "store" : "load"), 5) ?? 0;
  const fetchDelay = (latched("ifetch/timing/fetch", 5) ?? 0) + 1;
  const trapped =
    native && !blocked && read(sim.instanceOutput(["alu"], "core", "TRAP", true), 1) === 1;
  const trap = trapped
    ? words[ex] === 0xfffffffe
      ? "End of ROM"
      : exe?.mnemonic === "ecall"
        ? "Environment call"
        : exe?.mnemonic === "ebreak"
          ? "Breakpoint"
          : exe?.mnemonic === "Illegal"
            ? "Illegal instruction"
            : exe?.op === 3 || exe?.op === 35
              ? "Invalid data address"
              : "Invalid jump target"
    : undefined;
  // Read the actual bypass selectors. The newer memory result wins if
  // both destinations happen to match the same source register.
  const forwarding: string[] = [];
  const direct = (side: string) => sim.nodeByKey.get("alu/forward" + side + "/forward")?.outs[0];
  const register = (index: number) => (rv ? "x" + index : registerName(index));
  if (exe) {
    for (const lane of ["A", "B"]) {
      const source = operandSource(sim, ["alu", "forward" + lane]);
      if (source === "MV" && (!rv || read(direct(lane) ?? -1, 1) === 1))
        forwarding.push(lane + " from MEM");
      if (source === "WV") forwarding.push(lane + " from WB");
    }
  }
  const halt = native
    ? !!take && words[ex] === 99
    : !!take && exe?.imm === -1 && (exe.op === 4 || exe.op === 5);
  const fault = words.includes(null) || [pc, take, hold, store, reg].includes(null);
  const events: CpuEvent[] = [];
  if (blocked) events.push("memoryWait");
  else if (hold) events.push("wait");
  if (take && !halt && !trap) events.push("redirect");
  if (store) events.push("store");
  const byte = (at: number | null) => (at === null ? "X" : 4 * at);
  function access(path: string[], unit: string, at: number | null) {
    const out = (id: string, bits: number) => read(sim.instanceOutput(path, unit, id), bits);
    const line = out("LINE", 6);
    if (line === null || at === null) return;
    const key = [...path, unit].join("/");
    const valid = sim.nodeByKey.get(key + "/valid")?.state.mem?.[line];
    const tag = sim.nodeByKey.get(key + "/tag")?.state.mem?.[line];
    return {
      address: at,
      line,
      hit: out("HIT", 1),
      miss: out("MISS", 1),
      resident: valid && tag != null ? tag * 4 : null,
    };
  }
  const fetch =
    rv && !stopped && (native || !hold) && !take && pc != null
      ? access(["ifetch"], "cache", pc * 4)
      : undefined;
  const data = rv && (storing || reading) ? access(["memory", "mem"], "cache", address) : undefined;
  if (fetch?.miss && !fetchAge) events.push("miss");
  if (data?.miss && !dataAge) events.push("dataMiss");
  const detail = [
    fetch?.miss
      ? "Fill " + fetch.line + " · " + (fetchAge + 1) + "/" + fetchDelay
      : take && !clearBuffers && !halt
        ? "Kept PC " + byte(pc)
        : "PC " + byte(pc),
    ...layout.ids
      .slice(1, ex - 1)
      .map((id, i) =>
        take
          ? clearBuffers || i + 1 === ex - 2
            ? "Flush"
            : "Advance"
          : hold
            ? "Hold"
            : "PC " + byte(pin(id, "PC", 8)),
      ),
    blocked ? "Held" : hold ? "Wait for " + register(load ?? 0) : take ? "Flush" : "Read",
    trap ??
      (blocked
        ? "Held"
        : take
          ? "PC → " + byte(target)
          : (native ? exe?.op === 99 : exe?.op === 4 || exe?.op === 5)
            ? "Continue"
            : (native ? exe?.op === 3 || exe?.op === 35 : exe?.op === 43 || exe?.op === 35)
              ? "Byte " + (result ?? "X")
              : "= " + (result ?? "X")),
    blocked
      ? "RAM · " + (dataAge + 1) + "/" + dataDelay
      : store
        ? "RAM[" + address + "] ← " + value
        : reading
          ? "Load " + loaded
          : native && mem?.rd
            ? "x" + mem.rd + " = " + (loaded ?? "X")
            : "Pass through",
    blocked ? "Held" : reg ? register(reg) + " ← " + write : "No write",
  ];
  return {
    native,
    stopped,
    blocked,
    trap,
    fetchAge,
    dataAge,
    fetchDelay,
    dataDelay,
    storing,
    words,
    layout,
    clearBuffers,
    rv,
    fetch,
    data,
    pc,
    executing,
    loaded,
    left: read(sim.instanceOutput(["alu"], "forwardA", "VALUE", true), 32),
    right: read(sim.instanceOutput(["alu"], "forwardB", "VALUE", true), 32),
    result,
    forwarding,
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

const operators: Record<string, string> = {
  add: "+",
  sub: "−",
  sll: "≪",
  srl: "≫",
  sra: "≫",
  addu: "+",
  subu: "−",
  and: "&",
  or: "|",
  xor: "⊕",
};
export function calculation(frame: PipelineFrame) {
  const word = frame.words[frame.layout.ex];
  if (!word) return;
  const op = issued(word, frame.rv, frame.native);
  const symbol = operators[op.mnemonic];
  if (!symbol) return;
  return {
    op,
    expression:
      (frame.left ?? "X") +
      " " +
      symbol +
      " " +
      (frame.right ?? "X") +
      " = " +
      (frame.result ?? "X"),
  };
}
export function headline(frame: PipelineFrame) {
  if (frame.fault) return ["Unknown signal", "Check the stage connections."];
  if (frame.trap)
    return [
      frame.trap,
      "Execute stopped at PC " + 4 * frame.executing! + ". Older instructions can finish.",
    ];
  if (frame.stopped) return ["CPU stopped", "Fetch is disabled. Reset to run again."];
  if (frame.blocked)
    return [
      "Waiting for RAM",
      (frame.storing ? "Store" : "Load") +
        " at byte " +
        frame.address +
        " holds the pipeline for " +
        (frame.dataDelay - frame.dataAge) +
        (frame.dataDelay - frame.dataAge === 1 ? " more cycle." : " more cycles."),
    ];
  if (frame.halt) return ["End of program", "The last branch loops back to itself."];
  if (frame.hold)
    return [
      "Load wait",
      "Decode needs " +
        (frame.rv ? "x" + frame.load : registerName(frame.load ?? 0)) +
        " from the load in Execute. Earlier stages pause for one cycle.",
    ];
  if (frame.take && !frame.clearBuffers)
    return [
      "Branch taken",
      "Branch clearing is off. The next instruction enters the buffer even though the CPU jumped.",
    ];
  if (frame.native) {
    const op = rvDecode(frame.words[frame.layout.ex] ?? 0);
    if (op && (op.op === 111 || op.op === 103) && frame.take) {
      const target = 4 * frame.target!;
      if (op.rd === 1 || op.rd === 5)
        return [
          "Function call",
          "Jump to PC " +
            target +
            " and save the return address " +
            frame.result +
            " in x" +
            op.rd +
            ".",
        ];
      if (op.op === 103 && !op.rd && (op.rs === 1 || op.rs === 5))
        return ["Function return", "Use x" + op.rs + " to return to PC " + target + "."];
      return ["Jump", "Continue at PC " + target + "."];
    }
    if (op?.op === 99 && frame.left != null && frame.right != null) {
      const signed = op.fn === 4 || op.fn === 5;
      const show = (x: number) => (signed ? x | 0 : x);
      const test = ["=", "≠", "", "", "<", "≥", "<", "≥"][op.fn];
      return [
        frame.take ? "Branch taken" : "Branch skipped",
        show(frame.left) +
          " " +
          test +
          " " +
          show(frame.right) +
          " is " +
          (frame.take ? "true" : "false") +
          ". Continue at PC " +
          4 * (frame.take ? frame.target! : frame.executing! + 1) +
          ".",
      ];
    }
    if (op?.op === 15)
      return [
        "Memory fence",
        "All earlier memory operations have finished. Later requests can proceed in order.",
      ];
  }
  if (frame.take)
    return [
      "Branch taken",
      "Clear " + frame.layout.ex + " earlier stages and fetch PC " + 4 * frame.target! + ".",
    ];
  if (frame.store)
    return [
      "Memory write",
      "Store " + frame.value + " at byte " + frame.address + " on the next clock edge.",
    ];
  if (frame.fetch?.miss)
    return [
      "Instruction cache miss",
      "Fetch holds PC " + frame.fetch.address + " to fill line " + frame.fetch.line + ".",
    ];
  if (frame.forwarding.length)
    return [
      "Operand forwarding",
      frame.forwarding
        .map((lane) =>
          lane.replace(" from WB", " from Write back").replace(" from MEM", " from Memory"),
        )
        .join(" and ") + ". Execute uses the result before the register changes.",
    ];
  if (frame.reg)
    return [
      "Write back",
      "Write " +
        frame.write +
        " to " +
        (frame.rv ? "x" + frame.reg : registerName(frame.reg)) +
        " on the next clock edge.",
    ];
  const calc = calculation(frame);
  if (calc)
    return [
      "Execute · " + issued(frame.words[frame.layout.ex]!, frame.rv, frame.native).mnemonic,
      calc.expression +
        ". The result goes to " +
        (frame.rv ? "x" + calc.op.rd : registerName(calc.op.rd)) +
        ".",
    ];
  return ["Instruction flow", "Each clock edge advances the pipeline."];
}

const traceCache = new WeakMap<ElectricalRevision, PipelineFrame[]>();

export function hardwareTrace(p: Project) {
  const revision = electricalRevision(p);
  const cached = traceCache.get(revision);
  if (cached) return cached;
  const frames = recordPipeline(p);
  traceCache.set(revision, frames);
  return frames;
}

// Record signals from an independent copy of the user's circuit. Stop after
// the final self-branch reaches write-back, allowing earlier stores to drain.
// One-off reference runs use this directly so they never evict the live board.
export type PipelineObserver = (sim: Engine, frame: PipelineFrame, cycle: number) => void;
export function recordPipeline(p: Project, observe?: PipelineObserver) {
  const sim = new Engine();
  sim.compile(p, p.main);
  const frames: PipelineFrame[] = [];
  let end = nativeRV(p) ? 2048 : 255;
  for (let t = 0; t <= end; t++) {
    const frame = samplePipeline(sim);
    frames.push(frame);
    observe?.(sim, frame, t);
    if (frame.fault) break;
    if (frame.halt || frame.trap) end = Math.min(end, t + 2);
    sim.tick();
    sim.tick();
  }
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
  add("control", "Control", "A load can hold Fetch. A taken branch clears all earlier stages.", [
    "LD",
    "STALL",
    "STOP",
    "RUN",
    "TAKE",
    "TARGET",
  ]);
  add(
    "values",
    "Data",
    "Execute can use a result from Memory or Write back before the register changes.",
    ["A", "B", "Y", "DATA", "DST", "VALUE", "WD", "WV"],
  );
  return { paths, preferred: "flow" };
}
