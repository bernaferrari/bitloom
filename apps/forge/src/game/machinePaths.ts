import { frames } from "./pixelTrace";
import { hasBoardDevices } from "./pixelComputer";
import { registerName } from "./mips";
import type { Project } from "../model/types";
import type { Engine } from "../sim/engine";
import type { SignalPath } from "./mipsPaths";
import { pinTitle, pinKey, referenceWire } from "./mipsWorkbench";

const routes: Record<string, { title: string; inputs: string[] }> = {
  result: { title: "Write back → decode", inputs: ["decode.WD", "decode.WV"] },
  A: { title: "Core A → cache A → shared RAM", inputs: ["L1A.DATA", "ram.DATAA"] },
  B: { title: "Core B → cache B → shared RAM", inputs: ["L1B.DATA", "ram.DATAB"] },
  upload: {
    title: "CPU → memory bus → RAM",
    inputs: ["fabric.DATA", "sram.D", "sram.A", "sram.WE"],
  },
  clocks: {
    title: "CPU and GPU clocks",
    inputs: ["main.SYS", "fabric.CLK", "sram.CLK", "gpu.CLK", "display.clk"],
  },
  pixel: { title: "Row mask → GPU → display", inputs: ["gpu.MASK", "display.c", "display.we"] },
};
export function machinePaths(p: Project, engine: Engine, id: string) {
  const single = id.startsWith("input/");
  const route = single ? { inputs: [id.slice(6)], title: "Connection" } : routes[id.slice(5)];
  if (!route) return null;
  const readings = new Map<string, string>();
  const path: SignalPath = {
    id,
    title: route.title,
    caption: "",
    parts: new Set(),
    wires: new Set(),
    readings,
  };
  const board = p.circuits[p.main]!;
  const levels: string[] = [];
  for (const key of route.inputs) {
    const expected = referenceWire(key, p);
    if (!expected) return null;
    const wire = board.wires.find((w) => pinKey(w.to) === key);
    const { from, to } = wire ?? expected;
    path.parts.add(from.part);
    path.parts.add(to.part);
    if (single) path.title = pinTitle(p, from) + " → " + pinTitle(p, to);
    if (!wire) {
      path.description = "Disconnected at " + pinTitle(p, to);
      continue;
    }
    if (!single && pinKey(from) !== pinKey(expected.from))
      path.description = "Changed source at " + pinTitle(p, to);
    path.wires.add(wire.id);
    const v = engine.value(engine.netAt(from.part, from.pin, "out"), 32);
    const value = v.u ? "Unknown" : String(v.v >>> 0);
    if (id === "task/clocks") {
      const level = v.u || v.z ? "Unknown" : v.v ? "High" : "Low";
      readings.set(wire.id, level);
      if (key === "main.SYS" || key === "gpu.CLK")
        levels.push((key === "main.SYS" ? "CPU" : "GPU") + " clock " + level.toLowerCase());
      continue;
    }
    const label =
      key === "gpu.MASK" && !v.u
        ? "Mask 0x" + v.v.toString(16)
        : key === "display.we"
          ? "Write " + value
          : key === "display.c"
            ? "RGB " + value
            : value;
    readings.set(
      wire.id,
      id === "task/upload"
        ? ({ "sram.A": "Word ", "sram.WE": "Write ", "sram.D": "Data " }[key] ?? "") + label
        : label,
    );
    if (id === "task/upload" && key === "sram.A") path.caption = "RAM word " + value;
    if (!single && id === "task/result")
      path.caption +=
        key === "decode.WD"
          ? "Register " + (v.u ? "unknown" : registerName(v.v) + " (" + value + ")")
          : " · Value " + value;
    if (!single && id === "task/pixel" && key === "display.c") path.caption = "Colour " + value;
    if (single) path.caption = "Signal · " + value;
  }
  if (id === "task/clocks") {
    path.caption = levels.join(" · ");
    if (!path.description) path.clocks = clockWindow(p, engine);
  }
  if (id === "task/pixel") {
    const x = engine.value(engine.netAt("gpu", "X", "out"), 4);
    const y = engine.value(engine.netAt("gpu", "Y", "out"), 4);
    if (!x.u && !y.u) path.caption = "Pixel (" + x.v + ", " + y.v + ") · " + path.caption;
  }
  return { paths: [path], preferred: id };
}

// Rendered frames contain every edge, including those between checkpoints.
// Overlay interactive steps and the current pin values, including after a rewind.
function clockWindow(p: Project, engine: Engine) {
  const frame = frames.get(p);
  const end = engine.ticks + 1,
    start = Math.max(0, end - 9);
  function samples(pin: "CPU" | "GPU") {
    const net = engine.netAt("timing", pin, "out");
    const values = new Int8Array(end - start).fill(-1);
    if (frame?.clocks && frame.start <= start && start <= frame.end) {
      const lane = pin === "CPU" ? frame.clocks.cpu : frame.clocks.gpu;
      values.set(lane.subarray(start - frame.start, Math.min(end, frame.end + 1) - frame.start));
    }
    engine.timeline?.readBits(net, engine.v.length, start, values);
    const level = engine.value(net, 1);
    values[values.length - 1] = level.u || level.z ? -1 : level.v;
    return values;
  }
  const cpu = samples("CPU"),
    gpu = samples("GPU");
  const first = 1 + Math.max(cpu.lastIndexOf(-1), gpu.lastIndexOf(-1));
  if (cpu.length - first < 2) return;
  return { cpu: cpu.subarray(first), gpu: gpu.subarray(first) };
}

const buses = new Map([
  ["fabric.RETURN main.RETURN", "Read data"],
  ["main.DATA fabric.DATA", "Write data"],
  ["sram.Q fabric.READ", "RAM data"],
  ["fabric.WRITE sram.D", "Write data"],
  ["timing.CPU main.SYS", "CPU clock"],
  ["timing.GPU gpu.CLK", "GPU clock"],
  ["gpu.ROW fabric.ROW", "Row"],
  ["fabric.MASK gpu.MASK", "Mask"],
  ["gpu.RGB display.c", "RGB"],
]);
// Label only intact routes. Moving a wire should never leave its old meaning on the board.
export function boardSignals(p: Project, id: string) {
  if (id !== "computer" || p.main !== id || !hasBoardDevices(p)) return;
  const values = new Map<string, string>();
  for (const w of p.circuits[id]!.wires) {
    const label = buses.get(pinKey(w.from) + " " + pinKey(w.to));
    if (label) values.set(w.id, label);
  }
  return values.size ? values : undefined;
}
