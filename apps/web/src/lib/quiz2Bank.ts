/**
 * Path / Gate-2 style practice (post-cert). Not MIT questions.
 */
import {
  scoreQuizAnswer,
  pathHeldOutQuiz,
  misconceptionRepairHint,
  type QuizItem,
} from "./quiz1Bank";
import { READINESS } from "./foundryCurriculum";
import quiz2PathRecords from "./content-data/quiz2-path.json" with { type: "json" };

function mulberry32(a: number) {
  return function () {
    let t = (a += 0x6d2b79f5);
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const PATH_POOL: (Omit<QuizItem, "id"> & { bankId: string })[] = quiz2PathRecords as (Omit<
  QuizItem,
  "id"
> & { bankId: string })[];

/** Full Gate-2 / path transfer bank as held-out-style items for timed path exam merge. */
export function gate2PathHeldOutItems(): QuizItem[] {
  return PATH_POOL.map((p, i) => ({
    id: `hold.path.gate2.${p.bankId.replace(/^path\./, "")}`,
    bankId: p.bankId,
    domainId: p.domainId,
    prompt: p.prompt.startsWith("HELD-OUT") ? p.prompt : `HELD-OUT (Gate-2): ${p.prompt}`,
    keyPhrases: p.keyPhrases,
    minPhrases: p.minPhrases,
    heldOut: true as const,
    difficulty: p.difficulty,
  }));
}

/** Merge primary held-out path bank with Gate-2 transfer items (dedupe by prompt stem). */
export function mergePathExamPool(primary: QuizItem[]): QuizItem[] {
  const seen = new Set(primary.map((p) => p.id));
  const extra = gate2PathHeldOutItems().filter((p) => !seen.has(p.id));
  return primary.concat(extra);
}

/**
 * Timed path transfer form for AssessmentPanel — merges the large held-out path
 * bank with Gate-2 PATH_POOL so post-cert MESI/ROB/3C items are live, not test-only.
 */
export function timedGate2PathExam(n = 20, seed = 1): QuizItem[] {
  const pool = mergePathExamPool(pathHeldOutQuiz());
  const target = Math.min(Math.max(1, n), pool.length);
  const rnd = mulberry32(seed >>> 0);
  const gate2 = pool.filter((h) => h.id.startsWith("hold.path.gate2."));
  const rest = pool.filter((h) => !h.id.startsWith("hold.path.gate2."));
  // Shuffle both
  const shuffle = (arr: QuizItem[]) => {
    const a = arr.map((x) => ({ ...x }));
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(rnd() * (i + 1));
      [a[i], a[j]] = [a[j]!, a[i]!];
    }
    return a;
  };
  const g2 = shuffle(gate2);
  const rs = shuffle(rest);
  // Reserve ~40% of the form for Gate-2 transfer items when available
  const g2Target = Math.min(g2.length, Math.max(4, Math.floor(target * 0.4)));
  const picked: QuizItem[] = [];
  const used = new Set<string>();
  for (const item of g2) {
    if (picked.length >= g2Target) break;
    if (used.has(item.id)) continue;
    used.add(item.id);
    picked.push(item);
  }
  // Domain-balance the remainder from full pool (prefer rest, allow more gate2)
  const byDom = new Map<string, QuizItem[]>();
  for (const h of shuffle(pool)) {
    if (used.has(h.id)) continue;
    const arr = byDom.get(h.domainId) ?? [];
    arr.push(h);
    byDom.set(h.domainId, arr);
  }
  const domains = [...byDom.keys()].sort();
  for (let i = domains.length - 1; i > 0; i--) {
    const j = Math.floor(rnd() * (i + 1));
    [domains[i], domains[j]] = [domains[j]!, domains[i]!];
  }
  let guard = 0;
  while (picked.length < target && guard < target * domains.length + 12) {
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
  // Final fill from leftover gate2/rest if short
  for (const item of [...g2, ...rs]) {
    if (picked.length >= target) break;
    if (used.has(item.id)) continue;
    used.add(item.id);
    picked.push(item);
  }
  return picked.map((h) => ({ ...h }));
}

export function generatePathQuiz(seed: number, n = 6): QuizItem[] {
  const rnd = mulberry32(seed >>> 0);
  const target = Math.min(Math.max(1, n), PATH_POOL.length);
  const shuffle = <T>(arr: T[]): T[] => {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(rnd() * (i + 1));
      [a[i], a[j]] = [a[j]!, a[i]!];
    }
    return a;
  };
  // Domain-round-robin so advanced computer_org/microarch depth cannot drown fundamentals
  // when PATH_POOL is large (MIT transfer still available via full catalog + timed exam).
  const byDom = new Map<string, (typeof PATH_POOL)[number][]>();
  for (const p of shuffle(PATH_POOL)) {
    const arr = byDom.get(p.domainId) ?? [];
    arr.push(p);
    byDom.set(p.domainId, arr);
  }
  const domains = shuffle([...byDom.keys()]);
  const picked: (typeof PATH_POOL)[number][] = [];
  const used = new Set<string>();
  // When the pool is huge, one-per-domain rounds starve rare advanced items at modest n
  // (e.g. ROB/BTB). Take multiple per domain each round proportional to target size.
  const perRound = Math.max(1, Math.ceil(target / Math.max(1, domains.length * 3)));
  let guard = 0;
  while (picked.length < target && guard < target * domains.length + 16) {
    let progress = false;
    for (const d of domains) {
      if (picked.length >= target) break;
      const arr = byDom.get(d) ?? [];
      let took = 0;
      for (const cand of arr) {
        if (picked.length >= target || took >= perRound) break;
        if (used.has(cand.bankId)) continue;
        used.add(cand.bankId);
        picked.push(cand);
        took++;
        progress = true;
      }
    }
    if (!progress) break;
    guard++;
  }
  if (picked.length < target) {
    for (const p of shuffle(PATH_POOL)) {
      if (picked.length >= target) break;
      if (used.has(p.bankId)) continue;
      used.add(p.bankId);
      picked.push(p);
    }
  }
  return shuffle(picked).map((p, i) => ({ ...p, id: `path.${seed}.${i}` }));
}

export function pathQuizBankIds(): string[] {
  return PATH_POOL.map((p) => p.bankId);
}

/** Deterministic lookup for tests/contracts — does not depend on draw dilution. */
export function pathQuizItemByBankId(bankId: string): QuizItem | undefined {
  const p = PATH_POOL.find((x) => x.bankId === bankId);
  return p ? { ...p, id: bankId } : undefined;
}

/** Drop glue tokens so "or and mux" cannot freepass path transfer. */
function pathEligiblePhrases(phrases: string[]): string[] {
  return phrases.filter((p) => {
    const t = p.trim().toLowerCase();
    if (t.length < 3) return false;
    if (/^(or|and|not|xor|mux|alu|cpi|sop|op|ex|mem|wb|pc|a|b|s)$/i.test(t)) return false;
    return true;
  });
}

export function scorePathQuizAnswer(
  item: QuizItem,
  answer: string,
): { ok: boolean; score: number; hits: string[]; repairHint?: string } {
  const text = answer.toLowerCase();
  const eligible = pathEligiblePhrases(item.keyPhrases);
  const pool = eligible.length ? eligible : item.keyPhrases;
  const hits = pool.filter((p) => text.includes(p.toLowerCase()));
  const need = Math.min(item.minPhrases, pool.length);
  const score = pool.length ? hits.length / pool.length : 0;
  const repairHint = misconceptionRepairHint(item, answer);
  return {
    ok: hits.length >= need,
    score,
    hits,
    ...(repairHint ? { repairHint } : {}),
  };
}

export function scorePathQuiz(
  items: QuizItem[],
  answers: Record<string, string>,
): { overall: number; pass: boolean; itemResults: { id: string; ok: boolean; score: number }[] } {
  const itemResults = items.map((it) => {
    const r = scorePathQuizAnswer(it, answers[it.id] ?? "");
    return { id: it.id, ok: r.ok, score: r.score };
  });
  const overall = itemResults.reduce((a, b) => a + b.score, 0) / Math.max(1, itemResults.length);
  return {
    overall,
    pass: overall >= READINESS.internalTimed * 0.9, // slightly softer than held-out
    itemResults,
  };
}
