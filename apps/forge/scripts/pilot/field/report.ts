import { randomUUID } from "node:crypto";
import { filename, teacherTasks, tracks, type Row, type Session, type Track } from "./protocol";

type Card = { code: string; text: string; score: number | null };
export type Ratings = Record<string, "disagree" | "missing" | number>;
const rowKey = (s: Session, i: number) => filename(s) + "/" + i;

export function blind(sessions: Session[]) {
  const key: Record<string, string> = {};
  const cards: Card[] = [];
  for (const s of sessions)
    s.rows.forEach((row, i) => {
      if (!row.explanation.trim()) return;
      const code = randomUUID();
      key[code] = rowKey(s, i);
      cards.push({ code, text: row.explanation, score: null });
    });
  cards.sort((a, b) => a.code.localeCompare(b.code));
  return { key, cards };
}

export function matchRatings(
  sessions: Session[],
  key: Record<string, string>,
  a: Card[],
  b: Card[],
): Ratings {
  const entries = new Map<string, string>();
  for (const s of sessions)
    s.rows.forEach((r, i) => {
      if (r.explanation.trim()) entries.set(rowKey(s, i), r.explanation);
    });
  const ids = Object.values(key);
  if (ids.length !== entries.size || new Set(ids).size !== entries.size)
    throw Error("Response set changed. Prepare new blind packets.");
  const read = (packet: Card[]) => {
    if (!Array.isArray(packet) || packet.length !== ids.length)
      throw Error("Incomplete review packet");
    const scores = new Map<string, number | null>();
    for (const card of packet) {
      const id = Object.hasOwn(key, card.code) && key[card.code];
      if (
        !id ||
        !entries.has(id) ||
        entries.get(id) !== card.text ||
        scores.has(id) ||
        ![null, 0, 1, 2].includes(card.score)
      )
        throw Error("Invalid blind rating or changed text");
      scores.set(id, card.score);
    }
    return scores;
  };
  const first = read(a),
    second = read(b);
  return Object.fromEntries(
    ids.map((id) => {
      const x = first.get(id),
        y = second.get(id);
      return [id, x == null || y == null ? "missing" : x === y ? x : "disagree"];
    }),
  );
}

type Rated = Row & { rating: Ratings[string] };
function median(values: number[]) {
  if (!values.length) return null;
  values.sort((a, b) => a - b);
  const middle = Math.floor(values.length / 2);
  return values.length % 2 ? values[middle]! : (values[middle - 1]! + values[middle]!) / 2;
}
const pass = (r: Row) => r.verdict === "pass";
function counts(rows: Rated[], explanations = true) {
  const scores = rows.flatMap((r) => (typeof r.rating === "number" ? [r.rating] : []));
  return {
    attempted: rows.length,
    passed: rows.filter(pass).length,
    unassistedPass: rows.filter((r) => pass(r) && r.interventions === 0).length,
    incorrect: rows.filter((r) => r.outcome === "finished" && r.verdict === "fail").length,
    uncertain: rows.filter((r) => r.verdict === "uncertain").length,
    timeouts: rows.filter((r) => r.outcome === "timeout").length,
    stopped: rows.filter((r) => r.outcome === "stopped").length,
    wrongTurns: rows.reduce((n, r) => n + r.wrongTurns, 0),
    interventions: rows.reduce((n, r) => n + r.interventions, 0),
    ...(explanations && {
      blindExplanations: {
        missing: rows.filter((r) => r.rating === "missing").length,
        disagreement: rows.filter((r) => r.rating === "disagree").length,
        zero: scores.filter((v) => v === 0).length,
        one: scores.filter((v) => v === 1).length,
        two: scores.filter((v) => v === 2).length,
        median: median(scores),
      },
    }),
  };
}

export function report(
  sessions: Session[],
  ratings: Ratings,
  withdrawals: Partial<Record<Track, number | null>> = {},
) {
  if (!sessions.length || new Set(sessions.map(filename)).size !== sessions.length)
    throw Error("Supply unique session files");
  const rated = (s: Session) =>
    s.rows.map((r, i) => ({ ...r, rating: ratings[rowKey(s, i)] ?? "missing" }));
  function paired(track: "teacher" | "editor") {
    const group = sessions.filter((s) => s.track === track);
    return {
      participants: group.length,
      bitloomFirst: group.filter((s) => s.rows[0]!.tool === "Bitloom").length,
      formAFirst: group.filter((s) => s.rows[0]!.variant === "A").length,
      tasks: (track === "teacher" ? teacherTasks : ["transfer"]).map((task) => {
        const pairs = group.map((s) => {
          const rows = rated(s).filter((r) => r.task === task);
          return {
            a: rows.find((r) => r.tool === "Bitloom")!,
            b: rows.find((r) => r.tool !== "Bitloom")!,
          };
        });
        const reviewed = pairs.filter(
          ({ a, b }) => a.verdict !== "uncertain" && b.verdict !== "uncertain",
        );
        const both = reviewed.filter(({ a, b }) => pass(a) && pass(b));
        return {
          task,
          bitloom: counts(
            pairs.map((p) => p.a),
            track !== "teacher",
          ),
          comparison: counts(
            pairs.map((p) => p.b),
            track !== "teacher",
          ),
          needsReview: pairs.length - reviewed.length,
          onlyBitloom: reviewed.filter(({ a, b }) => pass(a) && !pass(b)).length,
          onlyComparison: reviewed.filter(({ a, b }) => !pass(a) && pass(b)).length,
          neither: reviewed.filter(({ a, b }) => !pass(a) && !pass(b)).length,
          bothPassed: both.length,
          matchedPassMedianMinutes: {
            bitloom: median(both.map((p) => p.a.seconds / 60)),
            comparison: median(both.map((p) => p.b.seconds / 60)),
            savedWithBitloom: median(both.map((p) => (p.b.seconds - p.a.seconds) / 60)),
          },
        };
      }),
    };
  }
  const lessons = sessions.filter((s) => s.track === "lesson");
  const first = lessons.filter((s) => s.visit === "today");
  const follow = new Map(lessons.filter((s) => s.visit === "week").map((s) => [s.id, s]));
  const learning = ["Bitloom", "Comparison lesson"].map((condition) => {
    const starters = first.filter((s) => s.rows[0]!.tool === condition);
    const pairs = starters.flatMap((s) => {
      const repeat = follow.get(s.id);
      return repeat?.days === 7 ? [{ a: rated(s)[0]!, b: rated(repeat)[0]! }] : [];
    });
    const initialPass = pairs.filter((p) => pass(p.a) && p.b.verdict !== "uncertain");
    return {
      condition,
      immediate: counts(starters.flatMap(rated)),
      daySeven: counts(pairs.map((p) => p.b)),
      missingFollowUp: starters.filter((s) => !follow.has(s.id)).length,
      outsideDaySeven: starters.filter((s) => follow.has(s.id) && follow.get(s.id)?.days !== 7)
        .length,
      initialPassWithVerifiedFollowUp: initialPass.length,
      retainedPass: initialPass.filter((p) => pass(p.b)).length,
    };
  });
  const withdrawn = Object.fromEntries(
    tracks.map((track) => {
      const n = withdrawals[track] ?? null;
      if (n !== null && !(Number.isSafeInteger(n) && n >= 0))
        throw Error("Invalid withdrawal count");
      return [track, n];
    }),
  );
  return {
    protocol: "field-1",
    withdrawn,
    editorProductivity: paired("editor"),
    teacherWorkflow: paired("teacher"),
    puzzleLearning: learning,
    unmatchedFollowUps: [...follow.keys()].filter((id) => !first.some((s) => s.id === id)).length,
  };
}
