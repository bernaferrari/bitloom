import { strict as assert } from "node:assert";

export const tasks = ["build", "understand", "debug"] as const;
export type Task = (typeof tasks)[number];
type Tool = "Bitloom" | "Logisim";

export function assignment(id: number, index: number, legacy = false) {
  const second = index >= 3;
  const orders = ["bud", "bdu", "ubd", "udb", "dbu", "dub"];
  const order = orders[legacy ? 0 : Math.floor((id - 1) / 4) % orders.length]!;
  return {
    task: tasks["bud".indexOf(order[index % 3]!)]!,
    variant: (id - 1) % 4 < 2 !== second ? "A" : "B",
    tool: ((id - 1) % 2 === 0) !== second ? "Bitloom" : "Logisim",
  };
}
export type Result = {
  id: number;
  task: Task;
  variant: string;
  tool: Tool;
  seconds: number;
  outcome: "finished" | "stopped" | "timeout";
  assistance: number | null;
  ease: number;
  fun: number;
  passed: boolean | null;
  reason: string;
  experience: string;
  previous: string;
};

export function validateSession(input: unknown, study: string, file: string) {
  // JSON comes from an offline session. Check the entire schedule before
  // opening a single attachment or using any ratings.
  assert(input && typeof input === "object" && "rows" in input && "id" in input, file);
  const { rows: rawRows, id } = input;
  assert(
    typeof id === "number" &&
      Number.isSafeInteger(id) &&
      id > 0 &&
      id <= 999999 &&
      file === "participant-" + id + ".json",
    file,
  );
  assert(Array.isArray(rawRows) && rawRows.length === 6, file);
  // Earlier kits recorded the old editor name. Keep task order and all ratings intact.
  const rows = rawRows.map((row) => (row?.tool === "Logigood" ? { ...row, tool: "Bitloom" } : row));
  const previous =
    "previous" in input ? (input.previous === "Logigood" ? "Bitloom" : input.previous) : undefined;
  const legacy = !("format" in input) && !("study" in input) && study === "pipeline";
  if (!legacy) {
    assert(
      "format" in input && input.format === 2 && "study" in input && input.study === study,
      "Wrong protocol in " + file,
    );
    assert(
      "experience" in input && ["new", "course", "regular"].some((v) => input.experience === v),
      file,
    );
    assert(
      "previous" in input && ["Bitloom", "Logisim", "Both", "Neither"].some((v) => previous === v),
      file,
    );
  }
  for (const [i, row] of rows.entries()) {
    const { task, tool, variant } = assignment(id, i, legacy);
    const where = file + " task " + (i + 1);
    assert(row && row.task === task && row.tool === tool && row.variant === variant, where);
    assert(
      typeof row.done === "boolean" &&
        Number.isFinite(row.seconds) &&
        row.seconds >= 0 &&
        row.seconds <= 600 &&
        (!row.done || row.seconds < 600),
      where,
    );
    assert(
      [row.ease, row.fun].every((n) => Number.isInteger(n) && n >= 1 && n <= 7),
      where,
    );
    if (!legacy) {
      assert(
        row.outcome === (row.done ? "finished" : row.seconds === 600 ? "timeout" : "stopped"),
        where,
      );
      assert(Number.isInteger(row.assistance) && row.assistance >= 0 && row.assistance <= 4, where);
      assert(typeof row.explanation === "string" && row.explanation.length <= 1000, where);
    }
    if (row.done && task !== "understand")
      assert(typeof row.board === "string" && row.board.length <= 5000000, where);
    if (row.done && task === "understand")
      assert(typeof row.answer === "string" && row.answer.length <= 100, where);
  }
  return {
    id,
    rows,
    legacy,
    experience: !legacy && "experience" in input ? String(input.experience) : "unknown",
    previous: !legacy && "previous" in input ? String(previous) : "unknown",
  };
}

function median(xs: number[]) {
  xs.sort((a, b) => a - b);
  return xs.length
    ? (xs[Math.floor(xs.length / 2)]! + xs[Math.floor((xs.length - 1) / 2)]!) / 2
    : null;
}

function summarize(records: Result[]) {
  return tasks.map((task) => {
    const selected = records.filter((r) => r.task === task);
    const byId = new Map<number, Partial<Record<Tool, Result>>>();
    for (const r of selected) {
      const pair = byId.get(r.id) ?? {};
      assert(!pair[r.tool], "Duplicate observation");
      pair[r.tool] = r;
      byId.set(r.id, pair);
    }
    const pairs = [...byId.values()].map(({ Bitloom: a, Logisim: b }) => {
      assert(a && b, "Incomplete pair");
      return { a, b };
    });
    const reviewed = pairs.filter(({ a, b }) => a.passed !== null && b.passed !== null);
    const both = reviewed.filter(({ a, b }) => a.passed && b.passed);
    const ratings = pairs.filter(({ a, b }) => a.assistance != null && b.assistance != null);
    function toolCounts(tool: Tool) {
      const all = selected.filter((r) => r.tool === tool);
      const pass = all.filter((r) => r.passed);
      return {
        passed: pass.length,
        unreadable: all.filter((r) => r.passed === null).length,
        stopped: all.filter((r) => r.outcome === "stopped").length,
        timeouts: all.filter((r) => r.outcome === "timeout").length,
        unassistedPass: pass.filter((r) => r.assistance === 0).length,
        assistanceRecorded: all.filter((r) => r.assistance != null).length,
        medianEase: median(all.map((r) => r.ease)),
        medianEnjoyment: median(all.map((r) => r.fun)),
      };
    }
    return {
      task,
      bitloom: toolCounts("Bitloom"),
      logisim: toolCounts("Logisim"),
      needsReview: pairs.length - reviewed.length,
      paired: reviewed.length,
      bothPassed: both.length,
      onlyBitloom: reviewed.filter(({ a, b }) => a.passed && !b.passed).length,
      onlyLogisim: reviewed.filter(({ a, b }) => b.passed && !a.passed).length,
      neither: reviewed.filter(({ a, b }) => !a.passed && !b.passed).length,
      secondsSavedWithBitloomWhenBothPass: median(both.map(({ a, b }) => b.seconds - a.seconds)),
      bitloomMinusLogisimEase: median(pairs.map(({ a, b }) => a.ease - b.ease)),
      bitloomMinusLogisimEnjoyment: median(pairs.map(({ a, b }) => a.fun - b.fun)),
      unassistedPairs: ratings.filter(({ a, b }) => a.assistance === 0 && b.assistance === 0)
        .length,
    };
  });
}

export function report(study: string, records: Result[]) {
  const groups = (key: (r: Result) => string) =>
    Object.fromEntries(
      [...new Set(records.map(key))].sort().map((k) => {
        const group = records.filter((r) => key(r) === k);
        return [k, { participants: group.length / 6, tasks: summarize(group) }];
      }),
    );
  return {
    study,
    participants: records.length / 6,
    automaticScoringOnly: true,
    tasks: summarize(records),
    byFirstEditorAndVariant: groups((r) => {
      const first = assignment(r.id, 0);
      return first.tool + " " + first.variant;
    }),
    byExperience: groups((r) => r.experience),
    byPriorUse: groups((r) => r.previous),
  };
}
