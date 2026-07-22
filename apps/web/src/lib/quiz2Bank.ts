/**
 * Path / Gate-2 style practice (post-cert). Not MIT questions.
 */
import { scoreQuizAnswer, type QuizItem } from "./quiz1Bank";
import { READINESS } from "./foundryCurriculum";

function mulberry32(a: number) {
  return function () {
    let t = (a += 0x6d2b79f5);
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const PATH_POOL: (Omit<QuizItem, "id"> & { bankId: string })[] = [
  {
    domainId: "combinational_hdl",
    bankId: "path.alu_bit",
    prompt: "One-bit ALU: write Y when OP selects A⊕B vs pass-B.",
    keyPhrases: ["xor", "mux", "op", "b", "select"],
    minPhrases: 2,
    difficulty: 2,
  },
  {
    domainId: "sequential_timing",
    bankId: "path.tmin",
    prompt: "State the inequality for minimum clock period with t_clk-q, t_pdmax, t_setup.",
    keyPhrases: ["period", "setup", "clk-q", "pd", "sum", "+"],
    minPhrases: 2,
    difficulty: 3,
  },
  {
    domainId: "sequential_timing",
    bankId: "path.hold_fast",
    prompt: "Hold time failure: is the path too fast or too slow? Which delay helps hold?",
    keyPhrases: ["fast", "contamination", "hold", "min", "cd"],
    minPhrases: 2,
    difficulty: 3,
  },
  {
    domainId: "combinational_hdl",
    bankId: "path.load_use",
    prompt: "Load-use hazard: which stages conflict and what is one fix?",
    keyPhrases: ["load", "use", "mem", "ex", "stall", "forward", "bubble"],
    minPhrases: 2,
    difficulty: 2,
  },
  {
    domainId: "combinational_hdl",
    bankId: "path.rv_fetch",
    prompt: "Why does RV32I fetch stay simple compared to x86?",
    keyPhrases: ["fixed", "32", "length", "variable", "decode"],
    minPhrases: 2,
    difficulty: 2,
  },
  {
    domainId: "fsm",
    bankId: "path.mealy_moore",
    prompt: "Mealy vs Moore: which can react to input in the same cycle on the output?",
    keyPhrases: ["mealy", "input", "same", "cycle", "moore"],
    minPhrases: 1,
    difficulty: 2,
  },
  {
    domainId: "boolean_algebra",
    bankId: "path.mux21",
    prompt: "Build a 2:1 mux equation Y(S,A,B).",
    keyPhrases: ["s", "a", "b", "and", "or", "not"],
    minPhrases: 2,
    difficulty: 1,
  },
  {
    domainId: "combinational_hdl",
    bankId: "path.cpi_data",
    prompt: "CPI rose on pipe5 load-use — is that a data or control hazard primary?",
    keyPhrases: ["data", "load", "hazard", "stall"],
    minPhrases: 2,
    difficulty: 1,
  },
  {
    domainId: "cmos",
    bankId: "path.nand_series",
    prompt: "Static CMOS NAND2: series or parallel nMOS? When is the output driven low?",
    keyPhrases: ["series", "nmos", "both", "low", "0", "parallel", "pmos"],
    minPhrases: 3,
    difficulty: 2,
  },
  {
    domainId: "boolean_algebra",
    bankId: "path.majority",
    prompt: "Majority(A,B,C) as SOP — name the three product terms.",
    keyPhrases: ["ab", "ac", "bc", "majority", "or"],
    minPhrases: 3,
    difficulty: 2,
  },
  {
    domainId: "sequential_timing",
    bankId: "path.two_flop",
    prompt: "Why does a two-flop synchronizer reduce metastability risk at the domain crossing?",
    keyPhrases: ["meta", "second", "sample", "settle", "async", "flop"],
    minPhrases: 2,
    difficulty: 3,
  },
  {
    domainId: "fsm",
    bankId: "path.one_hot",
    prompt: "Why is multi-hot illegal for one-hot traffic lamp outputs?",
    keyPhrases: ["one", "hot", "exactly", "one", "illegal", "multi", "mutex"],
    minPhrases: 2,
    difficulty: 1,
  },
];

export function generatePathQuiz(seed: number, n = 6): QuizItem[] {
  const rnd = mulberry32(seed);
  const pool = [...PATH_POOL];
  for (let i = pool.length - 1; i > 0; i--) {
    const j = Math.floor(rnd() * (i + 1));
    [pool[i], pool[j]] = [pool[j]!, pool[i]!];
  }
  return pool.slice(0, n).map((p, i) => ({ ...p, id: `path.${seed}.${i}` }));
}

export function pathQuizBankIds(): string[] {
  return PATH_POOL.map((p) => p.bankId);
}

export function scorePathQuiz(
  items: QuizItem[],
  answers: Record<string, string>,
): { overall: number; pass: boolean; itemResults: { id: string; ok: boolean; score: number }[] } {
  const itemResults = items.map((it) => {
    const r = scoreQuizAnswer(it, answers[it.id] ?? "");
    return { id: it.id, ok: r.ok, score: r.score };
  });
  const overall =
    itemResults.reduce((a, b) => a + b.score, 0) / Math.max(1, itemResults.length);
  return {
    overall,
    pass: overall >= READINESS.internalTimed * 0.9, // slightly softer than held-out
    itemResults,
  };
}
