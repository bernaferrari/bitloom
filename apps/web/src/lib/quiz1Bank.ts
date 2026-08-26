import quiz1PracticeRecords from "./content-data/quiz1-practice.json" with { type: "json" };
import quiz1HeldOutRecords from "./content-data/quiz1-held-out.json" with { type: "json" };
import { canBeSingleStaticCmos } from "./implementationDepth";
import { READINESS } from "./foundryCurriculum";

export type QuizOption = {
  /** Stable option id; distractor references this when present. */
  id: string;
};

export type QuizMisconception = {
  /**
   * The recorded wrong answer: an option id for choice items, or the echoed
   * misconception phrase for free-text items.
   */
  distractor: string;
  /** Repair copy surfaced when the learner chooses/echoes the distractor. */
  repairHint: string;
};

export type QuizItem = {
  id: string;
  /** Stable bank key for i18n (practice). */
  bankId?: string;
  domainId: string;
  prompt: string;
  /** Simple autograde keywords for practice; held-out uses phrase rubric. */
  keyPhrases: string[];
  minPhrases: number;
  heldOut?: boolean;
  difficulty: 1 | 2 | 3;
  /** Choice options; free-text items omit them. */
  options?: readonly QuizOption[];
  /** Misconception-repair metadata for distractor feedback. */
  misconception?: QuizMisconception;
};

function mulberry32(a: number) {
  return function () {
    let t = (a += 0x6d2b79f5);
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const PRACTICE_POOL: (Omit<QuizItem, "id"> & { bankId: string })[] = quiz1PracticeRecords as (Omit<
  QuizItem,
  "id"
> & { bankId: string })[];

export function generatePracticeQuiz(seed: number, n = 5, domainIds?: string[] | null): QuizItem[] {
  const rnd = mulberry32(seed);
  const want = (domainIds ?? []).map((d) => d.trim()).filter(Boolean);
  let base = [...PRACTICE_POOL];
  if (want.length) {
    const filtered = base.filter((p) => want.includes(p.domainId));
    // Prefer weak domains; fall back to full pool if too thin.
    // Path/systems domains (microarchitecture, memory_systems, …) live in the
    // path held-out bank — borrow them as open practice so exam weak-domain
    // handoff is not a silent no-op (Steam stranger loop).
    if (filtered.length >= Math.min(2, n)) {
      base = filtered;
    } else {
      const pathBorrow = HELD_OUT.filter(
        (h) => h.id.startsWith("hold.path.") && want.includes(h.domainId),
      ).map((h) => ({
        domainId: h.domainId,
        bankId: h.id,
        prompt: h.prompt,
        keyPhrases: h.keyPhrases,
        minPhrases: h.minPhrases,
        difficulty: h.difficulty,
      }));
      const merged = [...filtered, ...pathBorrow];
      if (merged.length >= Math.min(2, n)) base = merged;
    }
  }
  const target = Math.min(Math.max(1, n), base.length);
  // Domain round-robin (seed-shuffled within domain) for MIT breadth on open practice.
  const byDom = new Map<string, typeof base>();
  for (const p of base) {
    const arr = byDom.get(p.domainId) ?? [];
    arr.push(p);
    byDom.set(p.domainId, arr);
  }
  for (const [d, arr] of byDom) {
    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.floor(rnd() * (i + 1));
      [arr[i], arr[j]] = [arr[j]!, arr[i]!];
    }
    byDom.set(d, arr);
  }
  const domains = [...byDom.keys()];
  for (let i = domains.length - 1; i > 0; i--) {
    const j = Math.floor(rnd() * (i + 1));
    [domains[i], domains[j]] = [domains[j]!, domains[i]!];
  }
  const picked: typeof base = [];
  const used = new Set<string>();
  let guard = 0;
  while (picked.length < target && guard < target * domains.length + 6) {
    let progress = false;
    for (const d of domains) {
      if (picked.length >= target) break;
      const arr = byDom.get(d) ?? [];
      const next = arr.find((x) => !used.has(x.bankId));
      if (!next) continue;
      used.add(next.bankId);
      picked.push(next);
      progress = true;
    }
    if (!progress) break;
    guard++;
  }
  return picked.map((p, i) => ({ ...p, id: `prac.${seed}.${i}` }));
}

const HELD_OUT: QuizItem[] = quiz1HeldOutRecords as QuizItem[];

export function heldOutQuiz1(): QuizItem[] {
  return HELD_OUT.map((h) => ({ ...h }));
}

/**
 * Timed Gate-1 exam form.
 * Prefers hold.q1.* (not path) and balances domains so CMOS/FSM/abstraction
 * are not starved by list order — MIT-style breadth under a short battery.
 */
export function timedGate1Exam(n = 8, seed = 1): QuizItem[] {
  const pool = HELD_OUT.filter((h) => h.id.startsWith("hold.q1."));
  const target = Math.min(Math.max(1, n), pool.length || HELD_OUT.length);
  const src = pool.length ? [...pool] : [...HELD_OUT];
  const rnd = mulberry32(seed >>> 0);
  const byDom = new Map<string, QuizItem[]>();
  for (const h of src) {
    const arr = byDom.get(h.domainId) ?? [];
    arr.push(h);
    byDom.set(h.domainId, arr);
  }
  // Seeded shuffle inside each domain so later CMOS/FSM/abs items can surface.
  // Then pin one curriculum anchor (*01 / early numbered) near the front so short
  // batteries still hit core Gate-1 topics as the bank grows.
  for (const [d, arr] of byDom) {
    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.floor(rnd() * (i + 1));
      [arr[i], arr[j]] = [arr[j]!, arr[i]!];
    }
    const anchorIdx = arr.findIndex(
      (x) =>
        /01$/.test(x.id) ||
        /^hold\.q1\.0[1-6]$/.test(x.id) ||
        /\.(cmos|fsm|abs|bool|seq|comb|org|mem|uarch|ic)01$/.test(x.id),
    );
    if (anchorIdx > 0) {
      const [anchor] = arr.splice(anchorIdx, 1);
      // Rotate anchor into one of the first few slots by seed so seeds 1..8 cover it.
      const slot = (seed + d.length) % Math.min(3, arr.length + 1);
      arr.splice(slot, 0, anchor!);
    }
    byDom.set(d, arr);
  }
  const domains = [...byDom.keys()].sort();
  // Shuffle domain order too (stable sort key then spin by seed)
  for (let i = domains.length - 1; i > 0; i--) {
    const j = Math.floor(rnd() * (i + 1));
    [domains[i], domains[j]] = [domains[j]!, domains[i]!];
  }
  const picked: QuizItem[] = [];
  const used = new Set<string>();
  let guard = 0;
  while (picked.length < target && guard < target * domains.length + 6) {
    let progress = false;
    for (const d of domains) {
      if (picked.length >= target) break;
      const arr = byDom.get(d) ?? [];
      const next = arr.find((x) => !used.has(x.id));
      if (!next) continue;
      used.add(next.id);
      picked.push(next);
      progress = true;
    }
    if (!progress) break;
    guard++;
  }
  return picked.map((h) => ({ ...h }));
}

/** Full path/width/structure/pipeline held-out bank for post-cert transfer. */
export function pathHeldOutQuiz(): QuizItem[] {
  return HELD_OUT.filter((h) => h.id.startsWith("hold.path.")).map((h) => ({ ...h }));
}

/**
 * Timed path transfer form — domain-balanced sample so strangers are not
 * force-marched through the entire bank in one sitting (Steam session length).
 * Full bank remains available via pathHeldOutQuiz() for depth contracts.
 */
export function timedPathExam(n = 20, seed = 1): QuizItem[] {
  const pool = pathHeldOutQuiz();
  const target = Math.min(Math.max(1, n), pool.length);
  const rnd = mulberry32(seed >>> 0);
  const byDom = new Map<string, QuizItem[]>();
  for (const h of pool) {
    const arr = byDom.get(h.domainId) ?? [];
    arr.push(h);
    byDom.set(h.domainId, arr);
  }
  for (const [d, arr] of byDom) {
    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.floor(rnd() * (i + 1));
      [arr[i], arr[j]] = [arr[j]!, arr[i]!];
    }
    byDom.set(d, arr);
  }
  const domains = [...byDom.keys()].sort();
  for (let i = domains.length - 1; i > 0; i--) {
    const j = Math.floor(rnd() * (i + 1));
    [domains[i], domains[j]] = [domains[j]!, domains[i]!];
  }
  const picked: QuizItem[] = [];
  const used = new Set<string>();
  let guard = 0;
  while (picked.length < target && guard < target * domains.length + 8) {
    let progress = false;
    for (const d of domains) {
      if (picked.length >= target) break;
      const arr = byDom.get(d) ?? [];
      const next = arr.find((x) => !used.has(x.id));
      if (!next) continue;
      used.add(next.id);
      picked.push(next);
      progress = true;
    }
    if (!progress) break;
    guard++;
  }
  return picked.map((h) => ({ ...h }));
}

/** Score a path form (defaults to full bank; pass the presented items for timed sessions). */
export function scorePathHeldOut(
  answers: Record<string, string>,
  items: QuizItem[] = pathHeldOutQuiz(),
): ExamResult {
  return scoreExamForm(items, answers, { overall: 0.55, domain: 0.4 });
}

/** Drop single-letter / glue tokens so oral banks cannot freepass on "or and mux". */
export function quizEligiblePhrases(phrases: string[]): string[] {
  return phrases.filter((p) => {
    const t = p.trim().toLowerCase();
    if (!t) return false;
    if (t.length < 2) return false;
    if (/^(or|and|not|xor|mux|alu|cpi|sop|op|ex|mem|wb|pc|if|id|a|b|s|y|q|t|0|1|\+|¬)$/i.test(t))
      return false;
    return true;
  });
}

/**
 * Repair hint surfaced when the learner's answer matches the recorded
 * distractor: exact option id for choice items, or an echoed misconception
 * phrase for free-text items. Undefined when nothing is recorded or matched.
 */
export function misconceptionRepairHint(item: QuizItem, answer: string): string | undefined {
  const m = item.misconception;
  if (!m) return undefined;
  const needle = m.distractor.trim().toLowerCase();
  const chosen = answer.trim().toLowerCase();
  if (!needle || !chosen) return undefined;
  const optionIds = (item.options ?? [])
    .map((option) => option.id.trim().toLowerCase())
    .filter(Boolean);
  if (optionIds.length > 0) return chosen === needle ? m.repairHint : undefined;
  return chosen.includes(needle) ? m.repairHint : undefined;
}

export function scoreQuizAnswer(
  item: QuizItem,
  answer: string,
): { ok: boolean; score: number; hits: string[]; repairHint?: string } {
  const text = answer.toLowerCase();
  const tokens = text.split(/[^a-z0-9+¬⊕∧∨]+/i).filter(Boolean);
  const eligible = quizEligiblePhrases(item.keyPhrases);
  // Fall back to raw list only if the bank entry is entirely glue (should not ship).
  const pool = eligible.length > 0 ? eligible : item.keyPhrases;
  const held = !!item.heldOut;
  const hits = pool.filter((p) => {
    const needle = p.toLowerCase().trim();
    if (!needle) return false;
    if (text.includes(needle)) return true;
    // Practice only: stem match for single-token phrases (avoid "a and b" → token "a").
    // Held-out / exam banks stay phrase-exact so keyword stems cannot freepass transfer.
    if (!held && !/\s/.test(needle) && needle.length >= 5) {
      const stem = needle.replace(/(ing|ed|es|s)$/i, "");
      if (stem.length >= 4) {
        return tokens.some(
          (tok) => tok.length >= 4 && (tok.startsWith(stem) || stem.startsWith(tok)),
        );
      }
    }
    return false;
  });
  // Short-answer floor: practice is light; held-out needs a real written clause.
  const need = Math.min(item.minPhrases, pool.length);
  const minLen = held ? Math.max(28, need * 10) : Math.max(12, need * 4);
  const longEnough = text.replace(/\s+/g, " ").trim().length >= minLen;
  const score = pool.length ? hits.length / pool.length : 0;
  // Held-out also needs ≥35% phrase coverage so two lucky tokens cannot clear a deep bank.
  const coverageOk =
    !held || score >= 0.35 || hits.length >= Math.max(need + 1, Math.ceil(pool.length * 0.35));
  const repairHint = misconceptionRepairHint(item, answer);
  return {
    ok: hits.length >= need && longEnough && coverageOk,
    score,
    hits,
    ...(repairHint ? { repairHint } : {}),
  };
}

export type ExamResult = {
  overall: number;
  domainScores: Record<string, number>;
  pass: boolean;
  domainFail: string[];
  itemResults: { id: string; domainId: string; ok: boolean; score: number }[];
};

/** Score a full exam against READINESS floors. */
export function scoreExamForm(
  items: QuizItem[],
  answers: Record<string, string>,
  floors: { overall?: number; domain?: number } = {},
): ExamResult {
  const overallFloor = floors.overall ?? READINESS.examOverall;
  const domainFloor = floors.domain ?? READINESS.examDomainFloor;
  const itemResults = items.map((it) => {
    const r = scoreQuizAnswer(it, answers[it.id] ?? "");
    return { id: it.id, domainId: it.domainId, ok: r.ok, score: r.score };
  });
  const overall = itemResults.reduce((a, b) => a + b.score, 0) / Math.max(1, itemResults.length);
  const byDom = new Map<string, number[]>();
  for (const r of itemResults) {
    const arr = byDom.get(r.domainId) ?? [];
    arr.push(r.score);
    byDom.set(r.domainId, arr);
  }
  const domainScores: Record<string, number> = {};
  const domainFail: string[] = [];
  for (const [d, arr] of byDom) {
    const avg = arr.reduce((a, b) => a + b, 0) / arr.length;
    domainScores[d] = avg;
    if (avg < domainFloor) domainFail.push(d);
  }
  const pass = overall >= overallFloor && domainFail.length === 0;
  return { overall, domainScores, pass, domainFail, itemResults };
}

export function cmosStaticSanity(): boolean {
  return (
    canBeSingleStaticCmos("NAND").ok &&
    !canBeSingleStaticCmos("AND").ok &&
    canBeSingleStaticCmos("NOT").ok
  );
}
