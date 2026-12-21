import { gradeProgram, type ProgramPuzzle } from "./grade";

/**
 * Chapter 7 — programming the CPU you built. Each puzzle has a reference solution (used by tests to
 * prove it's solvable and to set par). Inputs arrive with IN(Rc); answers leave with OUT(Ra).
 */
export interface PuzzleWithRef extends Omit<ProgramPuzzle, "par"> {
  reference: string;
  /** The idea this puzzle teaches, in one line. */
  idea: string;
}

const START = `| Read inputs with IN(R0), write answers with OUT(R0), stop with HALT().
| R3 is always 0.

`;

const RAW: PuzzleWithRef[] = [
  {
    id: "echo",
    title: "Echo",
    story: "Read one number and write it straight back out. Your first program!",
    idea: "A program is a list of instructions the CPU runs top to bottom.",
    starter: START,
    reference: `IN(R0)\nOUT(R0)\nHALT()`,
    tests: [
      { inputs: [7], expect: [7] },
      { inputs: [200], expect: [200] },
    ],
  },
  {
    id: "add2",
    title: "Add two numbers",
    story: "Read two numbers and write their sum.",
    idea: "Registers hold values while the CPU works on them.",
    starter: START,
    reference: `IN(R0)\nIN(R1)\nADD(R0, R1, R2)\nOUT(R2)\nHALT()`,
    tests: [
      { inputs: [2, 3], expect: [5] },
      { inputs: [40, 2], expect: [42] },
      { inputs: [200, 100], expect: [44] },
    ],
  },
  {
    id: "countdown",
    title: "Countdown",
    story: "Read N, then write N, N−1, … down to 1.",
    idea: "A loop is a branch that jumps back up.",
    starter: START,
    reference: `IN(R0)\nloop: OUT(R0)\nADDC(R0, -1, R0)\nBNE(R0, loop)\nHALT()`,
    tests: [
      { inputs: [3], expect: [3, 2, 1] },
      { inputs: [5], expect: [5, 4, 3, 2, 1] },
      { inputs: [1], expect: [1] },
    ],
  },
  {
    id: "sum",
    title: "Running total",
    story: "Numbers keep arriving until a 0. Write their total.",
    idea: "BEQ makes a decision: keep going, or leave the loop.",
    starter: START,
    reference: `next: IN(R0)\nBEQ(R0, done)\nADD(R1, R0, R1)\nBR(next)\ndone: OUT(R1)\nHALT()`,
    tests: [
      { inputs: [5, 7, 30, 0], expect: [42] },
      { inputs: [0], expect: [0] },
      { inputs: [1, 1, 1, 1, 0], expect: [4] },
    ],
  },
  {
    id: "mul",
    title: "Multiply with adding",
    story: "Our CPU has no multiply. Read A and B, write A × B anyway.",
    idea: "Hardware can be simple when software repeats a simple step.",
    starter: START,
    reference: `IN(R0)\nIN(R1)\nloop: BEQ(R1, done)\nADD(R2, R0, R2)\nADDC(R1, -1, R1)\nBR(loop)\ndone: OUT(R2)\nHALT()`,
    tests: [
      { inputs: [6, 7], expect: [42] },
      { inputs: [9, 0], expect: [0] },
      { inputs: [0, 9], expect: [0] },
      { inputs: [12, 12], expect: [144] },
    ],
  },
  {
    id: "max",
    title: "The biggest one",
    story: "Numbers arrive until a 0. Write the biggest.",
    idea: "CMPLT turns a question into a 0 or 1 you can branch on.",
    starter: START,
    reference: `next: IN(R0)\nBEQ(R0, done)\nCMPLT(R1, R0, R2)\nBEQ(R2, next)\nMOVE(R0, R1)\nBR(next)\ndone: OUT(R1)\nHALT()`,
    tests: [
      { inputs: [3, 9, 4, 0], expect: [9] },
      { inputs: [7, 0], expect: [7] },
      { inputs: [1, 2, 3, 250, 5, 0], expect: [250] },
    ],
  },
  {
    id: "reverse",
    title: "Backwards",
    story: "Read 4 numbers. Write them in reverse order.",
    idea: "Memory remembers more than registers can hold; ST and LD move data in and out.",
    starter: START,
    reference: `LDI(4, R1)\nread: IN(R0)\nST(R0, 0, R1)\nADDC(R1, -1, R1)\nBNE(R1, read)\nLDI(1, R1)\nout: LD(R1, 0, R0)\nOUT(R0)\nADDC(R1, 1, R1)\nCMPEQ(R1, R3, R2)\nADDC(R1, -5, R2)\nBNE(R2, out)\nHALT()`,
    tests: [
      { inputs: [1, 2, 3, 4], expect: [4, 3, 2, 1] },
      { inputs: [9, 9, 1, 0], expect: [0, 1, 9, 9] },
    ],
  },
  {
    id: "fib",
    title: "Fibonacci",
    story: "Read N and write the first N Fibonacci numbers: 1, 1, 2, 3, 5…",
    idea: "Each step builds on the last two — keep them in registers and shuffle.",
    starter: START,
    reference: `IN(R2)\nLDI(1, R0)\nLDI(0, R1)\nloop: OUT(R0)\nADD(R0, R1, R0)\nSUB(R0, R1, R1)\nADDC(R2, -1, R2)\nBNE(R2, loop)\nHALT()`,
    tests: [
      { inputs: [5], expect: [1, 1, 2, 3, 5] },
      { inputs: [8], expect: [1, 1, 2, 3, 5, 8, 13, 21] },
      { inputs: [1], expect: [1] },
    ],
  },
  {
    id: "double-call",
    requiresHelper: true,
    title: "Call a helper",
    story: "Read numbers until a 0. Write each one doubled — using a helper you call with BR(label, R2) and return from with JMP(R2).",
    idea: "A procedure call remembers where to come back to (the Beta keeps it in a register too).",
    starter: START,
    reference: `next: IN(R0)\nBEQ(R0, done)\nBR(double, R2)\nOUT(R0)\nBR(next)\ndone: HALT()\ndouble: ADD(R0, R0, R0)\nJMP(R2)`,
    tests: [
      { inputs: [1, 2, 21, 0], expect: [2, 4, 42] },
      { inputs: [0], expect: [] },
    ],
  },
];

/** Par is measured, never guessed: the reference solution's size and total steps. */
export const PUZZLES: (PuzzleWithRef & ProgramPuzzle)[] = RAW.map((p) => {
  const g = gradeProgram(p.reference, { ...p, par: { size: 0, steps: 0 } });
  return { ...p, par: { size: g.size, steps: g.steps } };
});
