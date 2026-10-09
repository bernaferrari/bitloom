import type { Puzzle } from "../../beta/lab";
import { STACK_BASE } from "../../beta/lab";
import { T } from "../kit";

/** BetaLab puzzles with hidden reference solutions (used by tests to prove each is solvable). */
export const PUZZLES: (Puzzle & { reference: string })[] = [
  {
    id: "asm-first",
    goal: T("Your first program: put 42 in R0, then stop the machine.", "Seu primeiro programa: coloque 42 em R0 e pare a máquina.", "Ton premier programme : mets 42 dans R0, puis arrête la machine."),
    starter: `| Your first Beta program!
| CMOVE(value, Rc) puts a constant into register Rc.
| HALT() stops the machine.

HALT()
`,
    tests: [{ expect: { regs: { 0: 42 } } }],
    par: { size: 2, cycles: 2 },
    hint: T("Write CMOVE(42, R0) on the line before HALT().", "Escreva CMOVE(42, R0) na linha antes de HALT().", "Écris CMOVE(42, R0) sur la ligne avant HALT()."),
    reference: "CMOVE(42, R0)\nHALT()",
  },
  {
    id: "asm-add",
    goal: T("R1 and R2 hold two numbers. Put their sum in R0.", "R1 e R2 guardam dois números. Coloque a soma em R0.", "R1 et R2 contiennent deux nombres. Mets leur somme dans R0."),
    starter: `| R0 = R1 + R2
| ADD(Ra, Rb, Rc) means Rc = Ra + Rb

HALT()
`,
    tests: [
      { regs: { 1: 3, 2: 4 }, expect: { regs: { 0: 7 } } },
      { regs: { 1: 100, 2: -1 }, expect: { regs: { 0: 99 } } },
      { regs: { 1: 0, 2: 0 }, expect: { regs: { 0: 0 } } },
    ],
    par: { size: 2, cycles: 2 },
    reference: "ADD(R1, R2, R0)\nHALT()",
  },
  {
    id: "asm-sum",
    goal: T("R1 holds N. Put 1 + 2 + … + N in R0. (N can be 0!)", "R1 guarda N. Coloque 1 + 2 + … + N em R0. (N pode ser 0!)", "R1 contient N. Mets 1 + 2 + … + N dans R0. (N peut valoir 0 !)"),
    starter: `| R0 = 1 + 2 + ... + R1
| Loops: give a line a label, then jump back to it.
|   loop:            <- a label
|   SUBC(R1, 1, R1)  <- R1 = R1 - 1
|   BNE(R1, loop)    <- go to loop if R1 is not 0
|   BEQ(R1, done)    <- go to done if R1 is 0

HALT()
`,
    tests: [1, 5, 10, 0].map((n) => ({ regs: { 1: n }, expect: { regs: { 0: (n * (n + 1)) / 2 } } })),
    par: { size: 5, cycles: 14 },
    hint: T("Check for zero first, then: loop: ADD(R0, R1, R0); SUBC(R1, 1, R1); BNE(R1, loop). Bonus: there's a formula that needs no loop at all…", "Teste zero primeiro, depois: loop: ADD(R0, R1, R0); SUBC(R1, 1, R1); BNE(R1, loop). Bônus: existe uma fórmula sem laço…", "Teste zéro d’abord, puis : loop: ADD(R0, R1, R0); SUBC(R1, 1, R1); BNE(R1, loop). Bonus : il existe une formule sans boucle…"),
    reference: "BEQ(R1, done)\nloop:\nADD(R0, R1, R0)\nSUBC(R1, 1, R1)\nBNE(R1, loop)\ndone:\nHALT()",
  },
  {
    id: "asm-mul",
    goal: T("Multiply R1 × R2 into R0 — without using MUL!", "Multiplique R1 × R2 em R0 — sem usar MUL!", "Multiplie R1 × R2 dans R0 — sans utiliser MUL !"),
    starter: `| R0 = R1 * R2, using only adds, shifts, branches...
| (R1 and R2 are never negative)

HALT()
`,
    tests: [
      { regs: { 1: 3, 2: 4 }, expect: { regs: { 0: 12 } } },
      { regs: { 1: 7, 2: 0 }, expect: { regs: { 0: 0 } } },
      { regs: { 1: 0, 2: 5 }, expect: { regs: { 0: 0 } } },
      { regs: { 1: 6, 2: 6 }, expect: { regs: { 0: 36 } } },
    ],
    forbid: ["MUL", "MULC"],
    par: { size: 5, cycles: 13 },
    hint: T("Add R1 to R0, R2 times. Faster idea for experts: shift-and-add, like long multiplication in binary.", "Some R1 em R0, R2 vezes. Ideia mais rápida para experts: deslocar-e-somar, como a multiplicação no papel em binário.", "Ajoute R1 à R0, R2 fois. Idée plus rapide : décaler-et-ajouter, comme la multiplication posée en binaire."),
    reference: "BEQ(R2, done)\nloop:\nADD(R0, R1, R0)\nSUBC(R2, 1, R2)\nBNE(R2, loop)\ndone:\nHALT()",
  },
  {
    id: "asm-max",
    goal: T("R1 points to an array of R2 numbers (R2 ≥ 1). Put the largest one in R0.", "R1 aponta para um vetor de R2 números (R2 ≥ 1). Coloque o maior em R0.", "R1 pointe vers un tableau de R2 nombres (R2 ≥ 1). Mets le plus grand dans R0."),
    starter: `| R1 = address of the first number (each number takes 4 bytes)
| R2 = how many numbers
| LD(R1, 0, R3)  loads Mem[R1 + 0] into R3
| CMPLT(Ra, Rb, Rc) sets Rc = 1 if Ra < Rb, else 0

HALT()
`,
    tests: [
      [5, 9, 2],
      [-4, -1, -7],
      [42],
      [3, 8, 8, 1, 0, 12, -5],
    ].map((arr) => ({ regs: { 1: 0x400, 2: arr.length }, mem: { addr: 0x400, values: arr }, expect: { regs: { 0: Math.max(...arr) } } })),
    par: { size: 10, cycles: 22 },
    reference: "LD(R1, 0, R0)\nloop:\nSUBC(R2, 1, R2)\nBEQ(R2, done)\nADDC(R1, 4, R1)\nLD(R1, 0, R3)\nCMPLT(R0, R3, R4)\nBF(R4, loop)\nMOVE(R3, R0)\nBR(loop)\ndone:\nHALT()",
  },
  {
    id: "beat-compiler",
    goal: T(
      "Hand-compile:  s = 0; while (n > 0) { s = s + n*n; n = n - 1; }   with n in R1 and s in R0. Beat the compiler's speed!",
      "Compile à mão:  s = 0; while (n > 0) { s = s + n*n; n = n - 1; }   com n em R1 e s em R0. Vença a velocidade do compilador!",
      "Compile à la main :  s = 0; while (n > 0) { s = s + n*n; n = n - 1; }   avec n dans R1 et s dans R0. Bats la vitesse du compilateur !",
    ),
    starter: `| s = 0
| while (n > 0) { s = s + n*n; n = n - 1; }
| n is in R1, put s in R0.
| The naive compiler keeps s and n in memory (LD/ST every time)
| and needs 56 cycles on average for these tests.
| Keep everything in registers and you'll be much faster.

HALT()
`,
    tests: [10, 3, 0, 1].map((n) => ({ regs: { 1: n }, expect: { regs: { 0: (n * (n + 1) * (2 * n + 1)) / 6 } } })),
    par: { size: 6, cycles: 16 },
    reference: "BEQ(R1, done)\nloop:\nMUL(R1, R1, R2)\nADD(R0, R2, R0)\nSUBC(R1, 1, R1)\nBNE(R1, loop)\ndone:\nHALT()",
  },
  {
    id: "proc-square",
    stack: true,
    goal: T(
      "Finish the procedure 'square': it gets its argument on the stack and must return arg × arg in R0 — and leave the stack exactly as it found it.",
      "Termine o procedimento 'square': ele recebe o argumento na pilha e deve devolver arg × arg em R0 — deixando a pilha exatamente como encontrou.",
      "Termine la procédure 'square' : elle reçoit son argument sur la pile et doit renvoyer arg × arg dans R0 — en laissant la pile comme elle l’a trouvée.",
    ),
    starter: `| ---- main (don't change) ----
main:
  PUSH(R1)          | the argument goes on the stack
  CALL(square)      | LP = return address, jump
  DEALLOCATE(1)     | throw the argument away
  HALT()

| ---- your procedure ----
square:
  PUSH(LP)          | save where to return
  PUSH(BP)          | save the caller's frame
  MOVE(SP, BP)      | our frame starts here
  | The argument is 3 words below BP: LD(BP, -12, R1)
  | ...compute R0 = argument * argument...

  MOVE(BP, SP)      | drop anything we pushed
  POP(BP)
  POP(LP)
  RTN()             | jump back to LP
`,
    tests: [3, -5, 0].map((n) => ({ regs: { 1: n }, expect: { regs: { 0: n * n, 29: STACK_BASE } } })),
    par: { size: 18, cycles: 18 },
    hint: T("Two instructions: LD(BP, -12, R1) then MUL(R1, R1, R0).", "Duas instruções: LD(BP, -12, R1) e depois MUL(R1, R1, R0).", "Deux instructions : LD(BP, -12, R1) puis MUL(R1, R1, R0)."),
    reference: `main:
  PUSH(R1)
  CALL(square)
  DEALLOCATE(1)
  HALT()
square:
  PUSH(LP)
  PUSH(BP)
  MOVE(SP, BP)
  LD(BP, -12, R1)
  MUL(R1, R1, R0)
  MOVE(BP, SP)
  POP(BP)
  POP(LP)
  RTN()`,
  },
  {
    id: "proc-fact",
    stack: true,
    goal: T(
      "Recursion! Make fact(n) call itself: fact(n) = n × fact(n−1), and fact(n) = 1 when n ≤ 1. Watch the stack grow and shrink.",
      "Recursão! Faça fact(n) chamar a si mesmo: fact(n) = n × fact(n−1), e fact(n) = 1 quando n ≤ 1. Veja a pilha crescer e encolher.",
      "Récursion ! Fais que fact(n) s’appelle : fact(n) = n × fact(n−1), et fact(n) = 1 quand n ≤ 1. Regarde la pile grandir et rétrécir.",
    ),
    starter: `main:
  PUSH(R1)
  CALL(fact)
  DEALLOCATE(1)
  HALT()

fact:
  PUSH(LP)
  PUSH(BP)
  MOVE(SP, BP)
  PUSH(R1)            | we use R1, so save it
  LD(BP, -12, R1)     | R1 = n
  CMPLEC(R1, 1, R0)   | R0 = (n <= 1)
  BT(R0, base)        | if so, answer is 1
  | --- recursive case: R0 = n * fact(n - 1) ---
  | push n-1, CALL(fact), DEALLOCATE(1), reload n, multiply


  BR(done)
base:
  CMOVE(1, R0)
done:
  POP(R1)
  MOVE(BP, SP)
  POP(BP)
  POP(LP)
  RTN()
`,
    tests: [0, 1, 5, 7].map((n) => ({ regs: { 1: n }, expect: { regs: { 0: [1, 1, 2, 6, 24, 120, 720, 5040][n]!, 29: STACK_BASE } } })),
    par: { size: 32, cycles: 90 },
    hint: T("SUBC(R1, 1, R1)  PUSH(R1)  CALL(fact)  DEALLOCATE(1)  LD(BP, -12, R1)  MUL(R1, R0, R0)", "SUBC(R1, 1, R1)  PUSH(R1)  CALL(fact)  DEALLOCATE(1)  LD(BP, -12, R1)  MUL(R1, R0, R0)"),
    reference: `main:
  PUSH(R1)
  CALL(fact)
  DEALLOCATE(1)
  HALT()
fact:
  PUSH(LP)
  PUSH(BP)
  MOVE(SP, BP)
  PUSH(R1)
  LD(BP, -12, R1)
  CMPLEC(R1, 1, R0)
  BT(R0, base)
  SUBC(R1, 1, R1)
  PUSH(R1)
  CALL(fact)
  DEALLOCATE(1)
  LD(BP, -12, R1)
  MUL(R1, R0, R0)
  BR(done)
base:
  CMOVE(1, R0)
done:
  POP(R1)
  MOVE(BP, SP)
  POP(BP)
  POP(LP)
  RTN()`,
  },
];

export const puzzle = (id: string) => PUZZLES.find((p) => p.id === id)!;
