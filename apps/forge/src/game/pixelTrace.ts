import { Timeline } from "../sim/timeline";
import { lanes, lanePath } from "../model/vectorLanes";
import type { Project } from "../model/types";
import type { Engine } from "../sim/engine";
import { nativeRV, rvDecode } from "./rvProgram";
import { instruction } from "./mips";
import { expectedFrame, readRom, referenceMasks } from "./pixelProgram";

type Operation = { tick: number; pc: number; word: number };
type Store = Operation & { value: number; producer?: Operation };
export type BusEvent = {
  tick: number;
  address: number;
  action: "Store" | "Load" | "Fill" | "Wait";
  value: number;
};
type Step = { tick: number; word: number; result: number[] };
type Row = { store?: Store; fill?: BusEvent; steps: Step[]; mask: number };
export type PixelTrace = {
  tick: number;
  x: number;
  y: number;
  value: number;
  expected: number;
  row: Row;
  register: number;
  gate: number;
};
export type PixelFrame = {
  pixels: (PixelTrace | undefined)[];
  bus: BusEvent[];
  differences: number[];
  fault?: string;
  start: number;
  end: number;
  checkpoint?: Timeline;
  clocks?: { cpu: Int8Array; gpu: Int8Array };
  irq?: number;
  expectedRegisters?: Uint8Array;
  branches: (Operation & { left: number; right: number; taken: boolean })[];
  reads: number;
};

export const frames = new WeakMap<Project, PixelFrame>();

// Sample the actual controller and memory transactions just before the active
// edge. The shader register and display write are sampled after it settles.
export function renderFrame(p: Project, sim: Engine, masks?: number[], initial?: Uint8Array) {
  if (sim.slowmo) sim.setSlowmo(false);
  if (!masks) sim.reset();
  const frame: PixelFrame = {
    pixels: Array(256),
    bus: [],
    branches: [],
    differences: [],
    start: sim.ticks,
    end: 0,
    reads: 0,
  };
  if (masks) {
    // A game frame depends on all previous inputs. Keep its starting state so
    // a pixel link only has to simulate this frame, even after a long game.
    frame.checkpoint = new Timeline();
    frame.checkpoint.clear(sim);
    frame.checkpoint.capture(sim);
  }
  const kernel = readRom(p, "sequencer", "shader");
  const screen = sim.nodeByKey.get("display")?.state;
  const pin = (path: string[], part: string, id: string) => {
    const net = sim.instanceOutput(path, part, id);
    return () => (net < 0 || sim.u[net] ? -1 : sim.v[net]!);
  };
  const root = (part: string, id: string) => pin([], part, id);
  const addr = root("main", "ADDRESS"),
    we = root("main", "WE"),
    re = root("main", "RE"),
    data = root("main", "DATA");
  const read = root("fabric", "RETURN"),
    mask = root("fabric", "MASK"),
    clock = root("gpu", "TICK");
  const wait = pin(["fabric"], "arb", "WAIT"),
    grant = pin(["fabric"], "arb", "GRANT");
  const row = root("gpu", "ROW"),
    ir = pin(["gpu"], "seq", "IR"),
    exec = pin(["gpu"], "seq", "EXEC");
  const pc = pin(["main", "alu"], "Address", "q"),
    word = pin(["main"], "memory", "IR");
  const executing = pin(["main"], "alu", "IR");
  const left = pin(["main", "alu"], "forwardA", "VALUE");
  const right = pin(["main", "alu"], "forwardB", "VALUE");
  const branch = pin(["main"], "alu", "TAKE");
  const interrupt = masks ? root("fabric", "IRQ") : undefined;
  const width = lanes(p);
  const expected = expectedFrame(kernel, width, masks ?? referenceMasks(p), initial);
  frame.expectedRegisters = expected.registers;
  const registers = Array.from({ length: width }, (_, i) =>
    pin(lanePath(width, i % 16, i >> 4), "R", "q"),
  );
  const gates = Array.from({ length: width }, (_, i) =>
    pin(lanePath(width, i % 16, i >> 4), "ink", "o"),
  );
  const programs = Array.from({ length: 16 }, (): Step[] => []);
  const stores = new Map<number, Store>(),
    writers = new Map<number, Operation>();
  const rows = new Map<number, Row>();
  const rv = nativeRV(p);
  const ready = rv ? pin(["main"], "memory", "RUN") : undefined;
  let memPC = 0,
    seen = 0;
  let before = {
    y: row(),
    clk: clock(),
    ir: ir(),
    exec: exec(),
    mask: mask(),
    version: screen?.fbWriteVersion ?? 0,
  };
  function sampleCpu() {
    const tick = sim.ticks + 1;
    if (interrupt?.() === 1) frame.irq ??= tick;
    const op = { pc: memPC, word: word(), tick };
    const advance = !ready || ready() === 1;
    if (advance) memPC = 4 * pc();
    const executeWord = executing();
    if (masks && (executeWord >>> 26 === 4 || executeWord >>> 26 === 5)) {
      frame.branches.push({
        pc: memPC,
        word: executeWord,
        tick: tick - 1,
        left: left(),
        right: right(),
        taken: branch() === 1,
      });
    }
    const decoded = instruction(op.word);
    const native = rv ? rvDecode(op.word) : undefined;
    const address = addr();
    if (we() === 1) {
      stores.set(address, {
        ...op,
        value: data(),
        producer: writers.get(native?.rt ?? decoded.rt),
      });
      frame.bus.push({ tick, address, action: "Store", value: data() });
    }
    if (advance && re() === 1) frame.bus.push({ tick, address, action: "Load", value: read() });
    if (wait() === 1) frame.bus.push({ tick, address: row(), action: "Wait", value: address });
    if (grant() === 1) {
      const fill: BusEvent = { tick, address: row(), action: "Fill", value: read() };
      frame.bus.push(fill);
      rows.set(row(), {
        store: stores.get(row()),
        fill,
        mask: read() & 65535,
        steps: programs[row()] ?? [],
      });
    }
    const dst = rv
      ? native?.rd
      : decoded.op === 0
        ? decoded.rd
        : decoded.op === 9 || decoded.op === 35
          ? decoded.rt
          : 0;
    if (advance && dst) writers.set(dst, op);
  }
  sampleCpu();
  const budget = rv ? 8192 : 2048;
  // Timeline checkpoints skip edges during fast replay. Sample both actual
  // divider outputs on the same time axis without copying the rest of the CPU.
  const cpuClock = root("timing", "CPU"),
    gpuClock = root("timing", "GPU");
  const clocks =
    p.circuits.timing && !masks
      ? { cpu: new Int8Array(budget + 1), gpu: new Int8Array(budget + 1) }
      : undefined;
  if (clocks) {
    frame.clocks = clocks;
    clocks.cpu[0] = cpuClock();
    clocks.gpu[0] = gpuClock();
  }
  sim.runEdges(
    budget,
    () => {
      if (clocks) {
        const i = sim.ticks - frame.start;
        clocks.cpu[i] = cpuClock();
        clocks.gpu[i] = gpuClock();
      }
      const y = before.y;
      const rising = before.clk === 0 && clock() === 1;
      const r = rows.get(y);
      if (r && rising && before.exec === 1) {
        frame.reads++;
        for (let i = 0; i < width / 16 && i + y < 16; i++) {
          programs[y + i]!.push({
            tick: sim.ticks,
            word: before.ir,
            result: registers.slice(i * 16, i * 16 + 16).map((get) => get()),
          });
        }
        r.mask = before.mask;
      }
      if (screen?.fbLastWrite && screen.fbWriteVersion !== before.version) {
        const { index, value, known } = screen.fbLastWrite;
        const x = index % 16;
        if (!known || !r || y !== Math.floor(index / 16)) {
          frame.fault = "The display received an unknown word or a row without a cache fill.";
          return true;
        }
        if (!frame.pixels[index]) seen++;
        frame.pixels[index] = {
          tick: sim.ticks,
          x,
          y,
          value,
          expected: expected.pixels[index]!,
          row: r,
          register: registers[index % width]!(),
          gate: gates[index % width]!(),
        };
      }
      before = {
        y: row(),
        clk: clock(),
        ir: ir(),
        exec: exec(),
        mask: mask(),
        version: screen?.fbWriteVersion ?? 0,
      };
      if (seen === 256) return true;
      if (sim.ticks % 2 === 0 && sim.ticks < frame.start + budget) sampleCpu();
      return false;
    },
    masks ? 8 : 200,
  );
  frame.end = sim.ticks;
  if (seen !== 256 && !frame.fault)
    frame.fault = sim.oscillating
      ? "The circuit did not settle."
      : "Frame incomplete after 1,024 CPU cycles. Check the store to byte 64 and the GPU clock.";
  frame.pixels.forEach((px, i) => {
    if (px && px.value !== px.expected) frame.differences.push(i);
  });
  frames.set(p, frame);
  sim.notify();
  return frame;
}

export function replayTo(sim: Engine, tick: number, frame?: PixelFrame) {
  if (sim.slowmo) sim.setSlowmo(false);
  if (frame?.checkpoint) {
    sim.timeline?.clear(sim);
    if (!frame.checkpoint.seek(sim, 0, true)) throw Error("Could not restore frame.");
    sim.timeline?.capture(sim);
  } else sim.reset();
  sim.runEdges(tick - sim.ticks);
}
