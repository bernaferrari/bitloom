import type { Circuit, Part, Project } from "../model/types";
import { uid } from "../state/store";

/** A real, editable hierarchy: the overview is the machine, not a picture of one. */
class Stage {
  circuit: Circuit;

  constructor(name: string, glyph?: string, color?: string) {
    this.circuit = { id: uid("c_"), name, parts: [], wires: [], notes: [], ...(glyph ? { isChip: true, glyph, color } : {}) };
  }

  part(kind: string, x: number, y: number, props: Part["props"] = {}, label?: string) {
    const id = uid("n_");
    this.circuit.parts.push({ id, kind, x, y, rot: 0, props, ...(label ? { label } : {}) });
    return id;
  }

  wire(from: string, fp: string, to: string, tp: string) {
    this.circuit.wires.push({ id: uid("w_"), from: { part: from, pin: fp }, to: { part: to, pin: tp } });
  }

  note(x: number, y: number, text: string) {
    this.circuit.notes.push({ id: uid("t_"), x, y, text, color: "#94a3b8" });
  }
}

export function buildGpuProject(): Project {
  const scan = new Stage("Scan positions", "SCAN", "#60a5fa");
  scan.circuit.machineRole = "scan";
  const clock = scan.part("clock", 0, 8, {}, "Tick");
  const counter = scan.part("counter", 8, 6, { bits: 8 }, "Pixel address");
  const address = scan.part("split", 16, 7, { bits: 8 });
  const x = scan.part("merge", 24, 3, { bits: 4 }, "X");
  const y = scan.part("merge", 24, 13, { bits: 4 }, "Y");
  const scanX = scan.part("probe", 34, 3, { bits: 4 }, "X");
  const scanY = scan.part("probe", 34, 13, { bits: 4 }, "Y");
  const scanTick = scan.part("probe", 34, 23, { bits: 1, format: "bin" }, "Tick");
  scan.wire(clock, "o", counter, "clk");
  scan.wire(counter, "q", address, "i");
  for (let bit = 0; bit < 4; bit++) {
    scan.wire(address, `b${bit}`, x, `b${bit}`);
    scan.wire(address, `b${bit + 4}`, y, `b${bit}`);
  }
  scan.wire(x, "o", scanX, "i");
  scan.wire(y, "o", scanY, "i");
  scan.wire(clock, "o", scanTick, "i");
  scan.note(0, -2, "One tick visits the next pixel. X moves across; Y moves down.");

  const compute = new Stage("Compute colour", "RGB", "#c084fc");
  compute.circuit.machineRole = "color";
  const inX = compute.part("number", 0, 0, { bits: 4 }, "X");
  const inY = compute.part("number", 0, 6, { bits: 4 }, "Y");
  const inTick = compute.part("switch", 0, 22, {}, "Tick");
  const shader = compute.part("xor", 12, 1, { bits: 4 }, "shader");
  const channels = compute.part("split", 20, 2, { bits: 4 });
  const rgb = compute.part("merge", 26, 2, { bits: 3 }, "RGB");
  const outX = compute.part("probe", 38, 0, { bits: 4 }, "X");
  const outY = compute.part("probe", 38, 6, { bits: 4 }, "Y");
  const outRgb = compute.part("probe", 38, 12, { bits: 3 }, "RGB");
  const outTick = compute.part("probe", 38, 22, { bits: 1, format: "bin" }, "Tick");
  compute.wire(inX, "o", shader, "i0");
  compute.wire(inY, "o", shader, "i1");
  compute.wire(shader, "o", channels, "i");
  for (let bit = 0; bit < 3; bit++) compute.wire(channels, `b${bit + 1}`, rgb, `b${bit}`);
  compute.wire(inX, "o", outX, "i");
  compute.wire(inY, "o", outY, "i");
  compute.wire(rgb, "o", outRgb, "i");
  compute.wire(inTick, "o", outTick, "i");
  compute.note(0, -5, "X and Y choose a colour. The three RGB bits drive the display.");

  const main = new Stage("Main");
  const scanPart = main.part("chip", 0, 5, { circuit: scan.circuit.id });
  const colourPart = main.part("chip", 19, 4, { circuit: compute.circuit.id });
  const display = main.part("screen", 39, 0, { res: 4, color: "rgb" }, "Display");
  main.wire(scanPart, scanX, colourPart, inX);
  main.wire(scanPart, scanY, colourPart, inY);
  main.wire(scanPart, scanTick, colourPart, inTick);
  main.wire(colourPart, outX, display, "x");
  main.wire(colourPart, outY, display, "y");
  main.wire(colourPart, outRgb, display, "c");
  main.wire(colourPart, outTick, display, "clk");
  main.note(0, -4, "1 · Scan positions");
  main.note(19, -4, "2 · Compute colour");

  const circuits = [main.circuit, scan.circuit, compute.circuit];
  return { id: uid("p_"), name: "GPU: XOR shader", main: main.circuit.id, circuits: Object.fromEntries(circuits.map((circuit) => [circuit.id, circuit])), pictureActivity: { version: 1, compute: compute.circuit.id, shader, display, stage: "predict" }, updatedAt: Date.now() };
}
