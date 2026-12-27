import type { Circuit } from "../model/types";
import { buildPixelComputer } from "./pixelComputer";
import { assembleUpload, writeRom } from "./pixelProgram";
import { buildUnit } from "./processor";

export { isStarCatch } from "./machineIdentity";

export type Direction = 0 | 1 | 2;

// PC 0 sleeps. The display completion interrupt enters at byte 16.
// Keep the editable ROM in exactly the same instruction subset as the lab.
function gameProgram() {
  const code: string[] = [];
  const labels = new Map<string, number>();
  const emit = (...lines: string[]) => code.push(...lines);
  const label = (name: string) => labels.set(name, code.length);
  const jump = (name: string) => emit("beq $0, $0, @" + name);
  label("idle");
  emit(...Array(4).fill(".word 0x0"));
  // $2 ship, $3 star, $4 vertical byte offset, $5 catches, $6 misses
  emit(
    "bne $1, $0, @move",
    "addiu $1, $0, 1",
    "addiu $2, $0, 1",
    "addiu $3, $0, 2",
    "addiu $7, $0, 3",
    "addiu $8, $0, 40",
    "addiu $9, $0, 5",
  );
  // Four shifted copies of each 4-bit scanline in the sprite table.
  for (const [i, mask] of [2, 7, 5, 15].entries())
    for (let x = 0; x < 4; x++) {
      emit("addiu $10, $0, " + (mask << (4 * x)), "sw $10, " + (128 + i * 16 + x * 4) + "($0)");
    }
  jump("draw");
  label("move");
  emit(
    "beq $5, $9, @draw",
    "beq $6, $7, @draw",
    "lw $10, 68($0)",
    "beq $10, $0, @fall",
    "beq $10, $1, @left",
    "beq $2, $7, @fall",
    "addiu $2, $2, 1",
  );
  jump("fall");
  label("left");
  emit("beq $2, $0, @fall", "addiu $2, $2, -1");
  label("fall");
  emit("beq $4, $8, @score", "addiu $4, $4, 4");
  jump("draw");
  label("score");
  emit("bne $2, $3, @miss", "addiu $5, $5, 1");
  jump("spawn");
  label("miss");
  emit("addiu $6, $6, 1");
  label("spawn");
  emit(
    "addiu $4, $0, 0",
    "addu $3, $3, $3",
    "addu $3, $3, $5",
    "addu $3, $3, $6",
    "and $3, $3, $7",
  );
  label("draw");
  for (let i = 0; i < 16; i++) emit("sw $0, " + i * 4 + "($0)");
  emit(
    "addu $11, $3, $3",
    "addu $11, $11, $11",
    "lw $12, 128($11)",
    "lw $13, 144($11)",
    "sw $12, 0($4)",
    "sw $13, 4($4)",
    "sw $12, 8($4)",
    "addu $11, $2, $2",
    "addu $11, $11, $11",
    "lw $12, 160($11)",
    "lw $13, 176($11)",
    "sw $12, 52($0)",
    "sw $13, 56($0)",
    "sw $5, 72($0)",
    "sw $6, 76($0)",
    "sw $1, 64($0)",
  );
  jump("idle");
  return assembleUpload(
    code
      .map((line, i) => line.replace(/@(\w+)/, (_, name) => String(labels.get(name)! - i - 1)))
      .join("\n"),
  );
}

function wire(c: Circuit, from: string, to: string) {
  const pin = (s: string) => {
    const [part, pin] = s.split(".");
    return { part: part!, pin: pin! };
  };
  c.wires.push({ id: "game" + c.wires.length, from: pin(from), to: pin(to) });
}
function port(c: Circuit, id: string, bits: number, x: number, y: number, input: boolean) {
  c.parts.push({ id, kind: input ? "number" : "probe", x, y, props: { bits }, rot: 0, label: id });
  if (c.pinOrder) (input ? c.pinOrder.inputs : c.pinOrder.outputs).push(id);
}
function chip(c: Circuit, id: string, x: number, y: number, inputs: Record<string, string>) {
  c.parts.push({ id, kind: "chip", props: { circuit: id }, rot: 0, x, y });
  for (const [pin, src] of Object.entries(inputs)) wire(c, src, id + "." + pin);
}
function redirect(c: Circuit, target: string, src: string) {
  const [part, pin] = target.split(".");
  const w = c.wires.find((w) => w.to.part === part && w.to.pin === pin)!;
  const [source, output] = src.split(".");
  w.from = { part: source!, pin: output! };
}
export function buildStarCatch() {
  const p = writeRom(
    buildPixelComputer(false, "mov y\nand 1\nadd 6\nadd 0", 16, true),
    "ifetch",
    "program",
    gameProgram(),
  );
  p.name = "Star Catch";
  const main = p.circuits.main!,
    fetch = p.circuits.ifetch!,
    fabric = p.circuits.fabric!,
    gpu = p.circuits.gpu!,
    root = p.circuits.computer!;
  root.name = "Star Catch";
  buildUnit(
    p,
    "interrupt",
    "Frame interrupt",
    "#315cc6",
    { PC: 8, NEXT: 8, IRQ: 1 },
    { ADDRESS: 8 },
    (n) => {
      const vector = n.mux([n.k(0, 8), n.k(4, 8)], "IRQ.o", 8);
      return { ADDRESS: n.mux(["NEXT.o", vector], n.cmp("PC.o", n.k(0, 8)).eq, 8) };
    },
  );
  const next = fetch.wires.find((w) => w.to.part === "PCreg" && w.to.pin === "d")!.from;
  port(fetch, "IRQ", 1, 0, -13, true);
  chip(fetch, "interrupt", 29, -15, {
    PC: "PCreg.q",
    NEXT: next.part + "." + next.pin,
    IRQ: "IRQ.o",
  });
  redirect(fetch, "PCreg.d", "interrupt.ADDRESS");
  port(main, "IRQ", 1, -16, -9, true);
  wire(main, "IRQ.o", "ifetch.IRQ");
  main.design!.ports.IRQ = { side: "r", at: 6 };

  // Latch the last display write on the GPU clock. The faster CPU domain
  // clears launch on the following rising edge, then wakes the idle CPU.
  buildUnit(
    p,
    "blank",
    "End of frame",
    "#8052ae",
    { X: 4, Y: 4, WE: 1, CLK: 1 },
    { DONE: 1 },
    (n) => {
      const last = n.gate("and", [
        "WE.o",
        n.cmp("X.o", n.k(15, 4), 4).eq,
        n.cmp("Y.o", n.k(15, 4), 4).eq,
      ]);
      n.add("reg", { bits: 1 }, "complete");
      n.wire(last, "complete.d");
      n.wire("CLK.o", "complete.clk");
      return { DONE: "complete.q" };
    },
  );
  chip(gpu, "blank", 45, 46, { X: "seq.X", Y: "seq.ROW", WE: "seq.DRAW", CLK: "CLK.o" });
  port(gpu, "DONE", 1, 73, 49, false);
  wire(gpu, "blank.DONE", "DONE.i");
  gpu.design!.ports.DONE = { side: "t", at: 11 };

  buildUnit(
    p,
    "keyboard",
    "Keyboard & IRQ",
    "#3267ac",
    { ADDRESS: 8, RAM: 32, KEY: 32, ACTIVE: 1, START: 1, DONE: 1 },
    { DATA: 32, IRQ: 1, UPDATE: 1 },
    (n) => ({
      DATA: n.mux(["RAM.o", "KEY.o"], n.cmp("ADDRESS.o", n.k(17, 8)).eq, 32),
      IRQ: n.inv("ACTIVE.o"),
      UPDATE: n.any(["START.o", "DONE.o"]),
    }),
  );
  const start = fabric.wires.find((w) => w.to.part === "launch" && w.to.pin === "en")!.from;
  const go = start.part + "." + start.pin;
  const oldDrive = fabric.wires.find((w) => w.to.part === "launch" && w.to.pin === "d")!.from;
  fabric.parts = fabric.parts.filter((q) => q.id !== oldDrive.part);
  port(fabric, "DONE", 1, 0, 69, true);
  port(fabric, "KEY", 32, 0, 62, true);
  port(fabric, "IRQ", 1, 126, 68, false);
  chip(fabric, "keyboard", 93, 62, {
    ADDRESS: "ADDRESS.o",
    RAM: "ram.q",
    KEY: "KEY.o",
    ACTIVE: "launch.q",
    START: go,
    DONE: "DONE.o",
  });
  redirect(fabric, "launch.d", go);
  redirect(fabric, "launch.en", "keyboard.UPDATE");
  redirect(fabric, "RETURN.i", "keyboard.DATA");
  wire(fabric, "keyboard.IRQ", "IRQ.i");
  Object.assign(fabric.design!.ports, {
    IRQ: { side: "l", at: 6 },
    DONE: { side: "b", at: 11 },
    KEY: { side: "r", at: 8 },
  });
  const ram = root.parts.find((part) => part.id === "fabric")!;
  port(root, "keys", 32, ram.x + 24, ram.y + 7, true);
  root.parts.at(-1)!.rot = 2;
  root.parts.at(-1)!.label = "Keys";
  wire(root, "keys.o", "fabric.KEY");
  wire(root, "fabric.IRQ", "main.IRQ");
  wire(root, "gpu.DONE", "fabric.DONE");
  return p;
}
