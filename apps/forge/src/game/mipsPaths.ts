import { operandSource } from "./pipelineSignals";
import { signalCone } from "./outputPaths";
import type { Circuit, Wire } from "../model/types";
import type { Engine } from "../sim/engine";
import { instruction, registerName } from "./mips";

export interface SignalPath {
  id: string;
  title: string;
  caption: string;
  description?: string;
  readings?: Map<string, string>;
  clocks?: { cpu: Int8Array; gpu: Int8Array };
  register?: number;
  wires: Set<string>;
  parts: Set<string>;
}

function action(ins: ReturnType<typeof instruction>, dest: number, pc: number | null) {
  const left = registerName(ins.rs),
    right = registerName(ins.rt),
    target = registerName(dest);
  if (ins.op === 4 || ins.op === 5) {
    const address = pc === null ? null : (pc + 4 + ins.imm * 4) & 1023;
    if (ins.op === 4 && ins.rs === ins.rt && address !== null)
      return address === pc ? "Stay at PC " + pc + "." : "Jump to PC " + address + ".";
    const condition = !ins.rt
      ? left + (ins.op === 4 ? " is zero" : " is nonzero")
      : left + (ins.op === 4 ? " equals " : " differs from ") + right;
    return (address === null ? "Branch" : "Jump to PC " + address) + " if " + condition + ".";
  }
  if (ins.op === 43) return "Store " + right + " in memory.";
  if (!dest) return "Writes to $0 are ignored.";
  if (ins.op === 35) return "Load a word from memory into " + target + ".";
  if (ins.op === 9) {
    if (!ins.rs) return "Set " + target + " to " + ins.imm + ".";
    if (dest === ins.rs)
      return ins.imm < 0
        ? "Subtract " + -ins.imm + " from " + left + "."
        : "Add " + ins.imm + " to " + left + ".";
    if (ins.imm < 0) return "Subtract " + -ins.imm + " from " + left + " and write " + target + ".";
    return "Add " + ins.imm + " to " + left + " and write " + target + ".";
  }
  if (ins.mnemonic === "addu" && (dest === ins.rs || dest === ins.rt))
    return "Add " + (dest === ins.rs ? right : left) + " to " + target + ".";
  if (ins.mnemonic === "subu" && dest === ins.rs)
    return "Subtract " + right + " from " + left + ".";
  if (ins.mnemonic === "addu")
    return "Add " + left + " and " + right + " and write " + target + ".";
  if (ins.mnemonic === "subu")
    return "Subtract " + right + " from " + left + " and write " + target + ".";
  return "Write " + left + " " + ins.mnemonic.toUpperCase() + " " + right + " to " + target + ".";
}

type Filter = (wire: Wire) => boolean;

// These are views of the placed wires. The drawing and the simulator share
// the same netlist, including the select pins of this particular instance.
export function mipsPaths(c: Circuit, e: Engine) {
  const read = (id: string, pin: string, out = false, width = 32) => {
    const v = e.value(e.netAt(id, pin, out ? "out" : "in"), width);
    return v.u ? null : v.v >>> 0;
  };
  const input = (id: string) => read(id, "o", true);
  const output = (id: string) => read(id, "i");
  const word =
    c.id === "main" ? read("fetch", "IR", true) : c.id === "execute" ? input("WORD") : input("IR");
  const ins = word === null ? null : instruction(word);
  const op = ins?.op;
  const branch = op === 4 || op === 5;
  const dest =
    ins && ins.mnemonic !== ".word" ? (op === 0 ? ins.rd : op === 9 || op === 35 ? ins.rt : 0) : 0;
  const paths: SignalPath[] = [];
  const portRead = (name: string, port: string) =>
    "Port " + port + " reads " + (output(port) ?? "X") + " from " + name + ".";
  const writeWord = (name: string) =>
    "Write " + (input("WD") ?? "X") + " to " + name + " on the next rising edge.";
  const parts = new Map(c.parts.map((p) => [p.id, p]));
  const incoming = new Map<string, Wire[]>();
  for (const w of c.wires) {
    const edges = incoming.get(w.to.part) ?? [];
    edges.push(w);
    incoming.set(w.to.part, edges);
  }
  function add(id: string, title: string, caption: string, filter: Filter, register?: number) {
    const path: SignalPath = { id, title, caption, register, wires: new Set(), parts: new Set() };
    for (const wire of c.wires) {
      if (!filter(wire)) continue;
      path.wires.add(wire.id);
      path.parts.add(wire.from.part);
      path.parts.add(wire.to.part);
    }
    if (path.wires.size) paths.push(path);
  }
  // Walk backwards from the destination. A known selector narrows a mux
  // to one data input. X keeps all candidates. A register starts a new cycle.
  function follow(
    id: string,
    title: string,
    caption: string,
    targets: string[],
    allow: Filter = () => true,
  ) {
    const { wires } = signalCone(c, e, targets, allow);
    add(id, title, caption, (w) => wires.has(w.id));
  }
  let preferred = "";
  switch (c.id) {
    case "ifetch":
      follow("rom", "Program", "The PC selects one 32-bit instruction from ROM.", ["IR"]);
      follow("pc", "Next PC", "Hold the PC on a stall. A taken branch selects the target.", [
        "PCreg",
      ]);
      break;
    case "decode":
      follow(
        "lock",
        "Load wait",
        "Hold both registers when either source needs the load in Execute.",
        ["STALL"],
      );
      follow("a", "Read A", "The write-back bus can supply the first operand on this same edge.", [
        "A",
      ]);
      follow("b", "Read B", "The write-back bus can supply the second operand on this same edge.", [
        "B",
      ]);
      follow("capture", "Capture", "A taken branch clears the incoming instruction.", ["IFID"]);
      break;
    case "alu":
      for (const key of ["A", "B"]) {
        const id = "forward" + key;
        const source = operandSource(e, [id]);
        const value = read(id, "VALUE", true);
        const register = read(id, "SRC");
        const label = register === null ? "the operand" : registerName(register);
        const from =
          source === "MV" ? "Memory" : source === "WV" ? "Write back" : "the register file";
        const caption =
          source === null
            ? "Check the source and destination registers to resolve operand " + key + "."
            : "Operand " +
              key +
              " reads " +
              (value ?? "X") +
              " for " +
              label +
              " from " +
              from +
              ".";
        // Only the winning data input passes the mux. Keep the destination
        // comparisons that determine the priority, and show the result at the ALU.
        const cone = signalCone(
          c,
          e,
          [id],
          (w) =>
            w.to.part !== id ||
            !source ||
            w.to.pin === source ||
            w.to.pin === "SRC" ||
            w.to.pin === "MD" ||
            (source !== "MV" && w.to.pin === "WD"),
        );
        add(
          key,
          "Forward " + key,
          caption,
          (w) => cone.wires.has(w.id) || (w.from.part === id && w.to.part === "core"),
        );
      }
      follow(
        "branch",
        "Branch",
        "The comparator in the execution unit decides whether to redirect Fetch.",
        ["TAKE", "TARGET"],
        (w) => w.to.part !== "core" || w.to.pin !== "CLK",
      );
      follow("bubble", "Bubble", "A load wait or a redirect inserts an empty instruction.", [
        "IDEX",
      ]);
      break;
    case "memory":
      follow("value", "Result", "A load returns RAM data. Other results pass through.", ["VALUE"]);
      follow("store", "Store", "The store instruction enables one word write on the clock edge.", [
        "STORE",
        "Store",
        "ADDR",
      ]);
      break;
    case "commit":
      follow("commit", "Next write", "Capture the destination register and its value together.", [
        "Reg",
        "Value",
      ]);
      break;
    case "bypass":
      follow(
        "value",
        "Operand",
        "Memory has priority over Write back when both match the source.",
        ["VALUE"],
      );
      break;
    case "main": {
      if (!ins || ins.mnemonic === ".word") break;
      const pins = new Set(["IR", "WORD", "A"]);
      if (op !== 9 && op !== 35) pins.add("B");
      if (branch) pins.add("TAKE");
      else {
        pins.add("Y");
        if (dest) pins.add("WD");
        if (op === 35) pins.add("LOAD");
        if (op === 43) {
          pins.add("STORE");
          pins.add("DATA");
        }
      }
      add("live", "Current instruction", action(ins, dest, read("fetch", "PC", true)), (w) =>
        pins.has(w.from.pin),
      );
      break;
    }
    case "bank": {
      if (!ins) break;
      for (const [id, n] of [
        ["A", ins.rs],
        ["B", ins.rt],
      ] as const) {
        const file = "file" + (n >>> 3);
        const gate = c.wires.find((w) => w.to.part === id)?.from.part;
        add(
          id,
          "Read " + id,
          portRead(registerName(n), id),
          (w) =>
            (w.to.part === file && ["ID", "IR"].includes(w.to.pin)) ||
            (w.from.part === file && w.from.pin === id) ||
            (w.to.part === id && w.from.part === gate),
          n,
        );
      }
      add(
        "write",
        "Write",
        dest ? writeWord(registerName(dest)) : "This instruction leaves the registers unchanged.",
        (w) => (dest ? w.to.part === "file" + (dest >>> 3) : w.to.part === "WORD"),
        dest || undefined,
      );
      if (dest) preferred = "write";
      break;
    }
    case "slice":
    case "reads": {
      const local = c.id === "slice";
      if (local && (!parts.has("read") || !parts.has("control"))) break;
      // Read ports are reused by every group. Resolve the parent's ID without
      // changing which instance the user is inspecting.
      const groupId = e.value(e.netAt("ID", "o", "out", local ? "self" : "parent"), 2);
      const group = groupId.u ? null : groupId.v;
      for (const key of ["A", "B"]) {
        const enable = local ? read("read", "EN" + key) : input("EN" + key);
        const index = local ? read("read", "R" + key) : input("R" + key);
        const row =
          index === null
            ? "Unknown row"
            : group === null
              ? "R" + index
              : registerName(group * 8 + index) + (local ? "" : " (R" + index + ")");
        const caption =
          enable === null
            ? "Unknown read enable"
            : enable === 0
              ? "Port " + key + " is disabled in this group. It outputs zero."
              : portRead(row, key);
        if (local)
          add(
            key,
            "Read " + key,
            caption,
            ({ to }) =>
              to.part === "control" ||
              to.part === key ||
              (to.part === "read" &&
                (to.pin === "EN" + key ||
                  (enable !== 0 &&
                    (to.pin === "R" + key ||
                      (index === null ? /^R\d$/.test(to.pin) : to.pin === "R" + index))))),
          );
        else
          follow(
            key,
            "Read " + key,
            caption,
            [key],
            (w) => enable !== 0 || w.to.part === key || w.to.pin === "en",
          );
        if (enable === 1 && !preferred) preferred = key;
      }
      if (local) {
        const index = read("enable", "s"),
          enabled = read("enable", "i");
        const label =
          group !== null && index !== null ? registerName(group * 8 + index) : "unknown row";
        const caption =
          enabled === 1
            ? writeWord(label)
            : enabled === 0
              ? "No register in this group will be written."
              : "The write enable is unknown.";
        add(
          "write",
          "Write",
          caption,
          (w) =>
            w.to.part === "control" ||
            w.to.part === "enable" ||
            (enabled !== 0 && w.to.part === "r" + index),
        );
        if (enabled === 1) preferred = "write";
      }
      break;
    }
    case "access": {
      for (const key of ["A", "B"]) {
        const hit = output("EN" + key);
        follow(
          key,
          "Read " + key,
          hit === 1
            ? "Row " + (output("R" + key) ?? "X") + " supplies port " + key + "."
            : hit === 0
              ? "A different group supplies port " + key + "."
              : "Unknown bank selection.",
          ["R" + key, "EN" + key],
        );
        if (hit === 1 && !preferred) preferred = key;
      }
      follow(
        "write",
        "Write",
        output("WE") === 1
          ? "Row " + (output("W") ?? "X") + " is enabled for writing."
          : "Check the destination and write permission.",
        ["WE", "W"],
      );
      if (output("WE") === 1) preferred = "write";
      break;
    }
    case "execute": {
      add(
        "result",
        "Arithmetic",
        "The arithmetic unit outputs " + (output("Y") ?? "X") + ".",
        ({ to }) =>
          to.part === "fields" ||
          to.part === "Y" ||
          (to.part === "arithmetic" &&
            (op === 0 ? to.pin !== "IMM" : !["B", "FN"].includes(to.pin))),
      );
      follow(
        "branch",
        "Branch",
        branch
          ? output("TAKE") === 1
            ? "Branch taken."
            : "Continue to the next instruction."
          : "This instruction does not branch.",
        ["TAKE"],
      );
      follow(
        "memory",
        "Memory",
        op === 35
          ? "Load from byte " + (output("Y") ?? "X") + "."
          : op === 43
            ? "Store at byte " + (output("Y") ?? "X") + "."
            : "No memory access.",
        ["LOAD", "STORE", "DATA", "Y"],
        (w) => w.to.part !== "arithmetic" || !["B", "FN"].includes(w.to.pin),
      );
      preferred = branch ? "branch" : op === 35 || op === 43 ? "memory" : "result";
      break;
    }
    case "arithmetic": {
      const type = input("OP");
      const fn = input("FN"),
        imm = input("IMM");
      const sign =
        type === 0
          ? ({ 33: "+", 35: "−", 36: "AND", 37: "OR", 38: "XOR" } as Record<number, string>)[
              fn ?? -1
            ]
          : "+";
      const rhs = type === 0 ? input("B") : imm === null ? null : imm | 0;
      const result =
        type === null || !sign
          ? "Check the opcode and function."
          : (input("A") ?? "X") +
            " " +
            sign +
            " " +
            (rhs !== null && rhs < 0 ? "(" + rhs + ")" : (rhs ?? "X")) +
            " = " +
            (output("Y") ?? "X");
      follow("result", "Result", result, ["Y"]);
      break;
    }
    case "data": {
      const store = input("STORE"),
        load = input("LOAD");
      follow(
        "return",
        "Write back",
        load === 1 ? "RAM supplies the word." : "The arithmetic result passes through.",
        ["WD"],
        (w) => w.to.part !== "ram" || w.to.pin === "a",
      );
      follow(
        "store",
        "Store",
        store === 1
          ? "Write " + (input("DATA") ?? "X") + " at byte " + (input("Y") ?? "X") + "."
          : "Store is disabled.",
        ["ram"],
      );
      if (store === 1) preferred = "store";
      break;
    }
    case "fetch": {
      follow(
        "instruction",
        "Instruction",
        "Read the instruction at byte " + (output("PC") ?? "X") + ".",
        ["IR"],
      );
      follow(
        "next",
        "Next PC",
        input("TAKE") === 1 ? "Use the branch target." : "Advance by one word.",
        ["pc"],
        (w) => w.to.pin !== "clk",
      );
      follow("address", "Byte address", "Each word occupies four bytes.", ["PC"]);
      break;
    }
    case "fields": {
      follow("op", "Opcode", "Bits 31–26 select the instruction family.", ["OP", "LOAD", "STORE"]);
      follow("fn", "Function", "Bits 5–0 choose the register operation.", ["FN"]);
      follow("imm", "Immediate", "Extend bit 15 to preserve the sign.", ["IMM"]);
      break;
    }
    case "indices": {
      follow("read", "Sources", "RS and RT address the two read ports.", ["RS", "RT"]);
      follow("write", "Destination", "R-type instructions write RD. Loads and addiu write RT.", [
        "RD",
        "RT",
      ]);
      follow("rule", "Operation", "OP and FN determine whether a write is allowed.", ["OP", "FN"]);
      break;
    }
    case "permission": {
      follow(
        "enable",
        "Write enable",
        output("ENABLE") === 1 ? "This instruction can write a register." : "Writing is disabled.",
        ["ENABLE"],
        (w) => {
          const gate = parts.get(w.to.part);
          if (gate?.kind !== "or") return true;
          const signals = incoming.get(gate.id) ?? [];
          return (
            !signals.some((edge) => read(edge.to.part, edge.to.pin) === 1) ||
            read(w.to.part, w.to.pin) !== 0
          );
        },
      );
      follow(
        "rd",
        "Destination",
        output("USE_RD") === 1 ? "Use the RD field." : "Use RT for instructions that write.",
        ["USE_RD"],
      );
      break;
    }
    case "branch": {
      const type = input("OP");
      if (type === 4 || type === 5)
        follow(
          "decision",
          "Decision",
          type === 4 ? "Branch on equal." : "Branch on different.",
          ["TAKE"],
          (w) => parts.get(w.to.part)?.kind !== "or" || read(w.from.part, "i0") !== 0,
        );
      break;
    }
  }
  return { paths, preferred: preferred || paths[0]?.id };
}
