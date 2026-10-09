import type { Text } from "../i18n";
import { assemble, type Program } from "./asm";
import { Beta } from "./sim";

export interface PuzzleTest {
  regs?: Record<number, number>;
  /** Words to place in memory before running, at a byte address. */
  mem?: { addr: number; values: number[] };
  expect: { regs?: Record<number, number>; mem?: { addr: number; values: number[] } };
}

export interface Puzzle {
  id: string;
  goal: Text;
  starter: string;
  tests: PuzzleTest[];
  /** Instruction count / average cycles that earn 3 stars. */
  par: { size: number; cycles: number };
  forbid?: string[];
  hint?: Text;
  /** Show the stack panel (procedures & recursion). */
  stack?: boolean;
  /** Where the stack starts (SP is set here before each test). */
  stackBase?: number;
}

export interface TestResult {
  ok: boolean;
  cycles: number;
  error?: string;
  got: Record<string, number>;
  want: Record<string, number>;
}

export interface Grade {
  program: Program;
  results: TestResult[];
  pass: boolean;
  size: number;
  cycles: number;
  forbidden?: string;
}

export const STACK_BASE = 0x1000;

export function setupTest(b: Beta, t: PuzzleTest, p: Puzzle) {
  b.reset();
  b.regs[29] = p.stackBase ?? STACK_BASE;
  for (const [r, v] of Object.entries(t.regs ?? {})) b.regs[Number(r)] = v;
  if (t.mem) t.mem.values.forEach((v, i) => b.write(t.mem!.addr + 4 * i, v));
}

export function grade(src: string, p: Puzzle): Grade {
  const program = assemble(src);
  const results: TestResult[] = [];
  const forbidden = p.forbid?.find((f) => new RegExp(`\\b${f}\\s*\\(`, "i").test(src.replace(/(\/\/|\|).*$/gm, "")));
  if (program.errors.length) return { program, results, pass: false, size: program.instructions, cycles: 0 };
  for (const t of p.tests) {
    const b = new Beta();
    b.load(program);
    setupTest(b, t, p);
    b.run(200000);
    const got: Record<string, number> = {};
    const want: Record<string, number> = {};
    let ok = !b.error;
    for (const [r, v] of Object.entries(t.expect.regs ?? {})) {
      want[`R${r}`] = v;
      got[`R${r}`] = b.regs[Number(r)]!;
      if (b.regs[Number(r)] !== (v | 0)) ok = false;
    }
    if (t.expect.mem)
      t.expect.mem.values.forEach((v, i) => {
        const a = t.expect.mem!.addr + 4 * i;
        const k = `Mem[0x${a.toString(16)}]`;
        want[k] = v;
        got[k] = b.read(a);
        if (got[k] !== (v | 0)) ok = false;
      });
    results.push({ ok, cycles: b.cycles, error: b.error ?? undefined, got, want });
  }
  const cycles = results.length ? Math.round(results.reduce((s, r) => s + r.cycles, 0) / results.length) : 0;
  return { program, results, pass: !forbidden && results.every((r) => r.ok), size: program.instructions, cycles, forbidden };
}

export function stars(g: Grade, p: Puzzle) {
  if (!g.pass) return 0;
  return 1 + (g.size <= p.par.size ? 1 : 0) + (g.cycles <= p.par.cycles ? 1 : 0);
}
