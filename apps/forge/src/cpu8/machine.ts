import type { Locale } from "../i18n";
import { NODES, nodeById, type NodeState, type ResearchNode } from "../game/research";
import { IN_ADDR, OUT_ADDR, OP_BY_NAME, decode } from "./isa";
import type { Step } from "./sim";
import { programUi } from "./programCopy";

/**
 * Plain helpers behind the program screen: what each instruction looks like when you add it,
 * which ones a puzzle needs, what one step just did in words, and the road to an unopened screen.
 */

/** Every instruction you can type, as the template that gets inserted, grouped like a datasheet. */
export const PALETTE: { name: string; template: string }[] = [
  { name: "IN", template: "IN(R0)" },
  { name: "OUT", template: "OUT(R0)" },
  { name: "HALT", template: "HALT()" },
  { name: "LDI", template: "LDI(1, R0)" },
  { name: "MOVE", template: "MOVE(R0, R1)" },
  { name: "ADD", template: "ADD(R0, R1, R2)" },
  { name: "SUB", template: "SUB(R0, R1, R2)" },
  { name: "ADDC", template: "ADDC(R0, 1, R0)" },
  { name: "CMPEQ", template: "CMPEQ(R0, R1, R2)" },
  { name: "CMPLT", template: "CMPLT(R0, R1, R2)" },
  { name: "BR", template: "BR(loop)" },
  { name: "BEQ", template: "BEQ(R0, done)" },
  { name: "BNE", template: "BNE(R0, loop)" },
  { name: "JMP", template: "JMP(R2)" },
  { name: "LD", template: "LD(R1, 0, R0)" },
  { name: "ST", template: "ST(R0, 0, R1)" },
  { name: "AND", template: "AND(R0, R1, R2)" },
  { name: "OR", template: "OR(R0, R1, R2)" },
  { name: "XOR", template: "XOR(R0, R1, R2)" },
  { name: "ANDC", template: "ANDC(R0, 15, R0)" },
  { name: "SHL", template: "SHL(R0, R1, R2)" },
  { name: "SHR", template: "SHR(R0, R1, R2)" },
];

/** The formal meaning of an instruction (the Beta datasheet line), for macros too. */
export function opFormula(name: string, locale: Locale): string {
  const op = OP_BY_NAME.get(name);
  if (op) return op.does;
  switch (name) {
    case "IN":
      return "Rc = input";
    case "OUT":
      return "output = Ra";
    case "HALT":
      return "PC = PC";
    case "LDI":
      return programUi(locale, "ldi");
    case "MOVE":
      return "Rc = Ra";
    case "BR":
      return "PC = label";
    default:
      return "";
  }
}

/** Mnemonics a program uses, in palette order (IN, OUT and HALT always come first). */
export function usedOps(src: string): string[] {
  const seen = new Set(["IN", "OUT", "HALT"]);
  for (const m of src.matchAll(/\b([A-Za-z]+)\s*\(/g)) seen.add(m[1]!.toUpperCase());
  return PALETTE.filter((p) => seen.has(p.name)).map((p) => p.name);
}

/** Does this program touch memory other than the input and output ports? */
export const usesMemory = (src: string) => /\b(LD|ST)\s*\(/i.test(src);

/** One step, in words: "read 7 into R0", "jumped to line 2". */
export function describeStep(step: Step, nextPc: number, lines: number[], locale: Locale): string {
  const u = (k: Parameters<typeof programUi>[1], v?: Record<string, string | number>) => programUi(locale, k, v);
  if (step.out !== undefined) return u("effOut", { v: step.out });
  const { op, rc } = decode(step.word);
  if (step.mem?.kind === "read") {
    if (step.mem.addr === IN_ADDR) return u("effRead", { v: step.mem.value, r: `R${rc}` });
    return u("effLoad", { v: step.mem.value, a: step.mem.addr });
  }
  if (step.mem?.kind === "write" && step.mem.addr !== OUT_ADDR) return u("effStore", { v: step.mem.value, a: step.mem.addr });
  if (step.halted) return u("effHalt");
  if (op.format === "br" || op.format === "jmp") {
    if (nextPc === step.pc + 1) return u("effStay");
    const line = lines[nextPc];
    return line ? u("effJump", { n: line }) : u("effJump", { n: nextPc });
  }
  if (step.wrote) return u("effSet", { r: `R${step.wrote.reg}`, v: step.wrote.value });
  return u("effSame");
}

/**
 * The road to a locked node: everything still unfinished underneath it, and the one thing you can
 * do right now that gets you closer (lowest tier first, the same order as the map's objectives).
 */
export function roadTo(id: string, state: Map<string, NodeState>) {
  const seen = new Set<string>();
  const walk = (nid: string) => {
    for (const d of nodeById(nid)?.deps ?? []) {
      if (seen.has(d) || state.get(d) === "done") continue;
      seen.add(d);
      walk(d);
    }
  };
  walk(id);
  const all = new Set<string>();
  const walkAll = (nid: string) => {
    for (const d of nodeById(nid)?.deps ?? []) {
      if (all.has(d)) continue;
      all.add(d);
      walkAll(d);
    }
  };
  walkAll(id);
  const order = new Map(NODES.map((n, i) => [n.id, i]));
  const next: ResearchNode | undefined = [...seen]
    .filter((d) => state.get(d) === "available")
    .map((d) => nodeById(d)!)
    .sort((a, b) => a.tier - b.tier || order.get(a.id)! - order.get(b.id)!)[0];
  // the gate: the direct requirement you will finish last
  const gate = (nodeById(id)?.deps ?? []).map((d) => nodeById(d)).find((n) => n && state.get(n.id) !== "done");
  return { next, gate, left: seen.size, total: all.size };
}
