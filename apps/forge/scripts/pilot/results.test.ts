import { it, expect } from "vitest";
import { assignment, report, validateSession, type Result } from "./results";

const make = (id: number) => ({
  id,
  study: "shared-memory",
  format: 2,
  experience: "new",
  previous: "Neither",
  rows: Array.from({ length: 6 }, (_, i) => ({
    ...assignment(id, i),
    assistance: 0,
    outcome: "stopped",
    seconds: 3,
    done: false,
    ease: 5,
    fun: 6,
    explanation: "",
  })),
});
it("balances the two editors, variants and all task orders across a 24-person block", () => {
  const seen = new Set<string>();
  for (let id = 1; id <= 24; id++) {
    const sample = make(id);
    validateSession(sample, sample.study, "participant-" + id + ".json");
    const first = sample.rows.slice(0, 3);
    expect(new Set(first.map((r) => r.task)).size).toBe(3);
    first.forEach((row, i) => {
      expect(row.tool).not.toBe(sample.rows[i + 3]!.tool);
      expect(row.variant).not.toBe(sample.rows[i + 3]!.variant);
      expect(row.task).toBe(sample.rows[i + 3]!.task);
    });
    seen.add(first.map((r) => r.task).join() + first[0]!.variant + first[0]!.tool);
  }
  expect(seen.size).toBe(24);
});
it("rejects misassigned, incomplete, late, missing or out-of-scale observations", () => {
  for (const patch of [
    { tool: "Logisim" },
    { seconds: 600 },
    { done: true, outcome: "finished" },
    { ease: 0 },
    { fun: 8 },
    { assistance: 5 },
    { variant: "B" },
    { task: "debug" },
  ]) {
    const record = make(1);
    Object.assign(record.rows[0]!, patch);
    expect(() => validateSession(record, record.study, "participant-1.json")).toThrow();
  }
  const incomplete = make(1);
  incomplete.rows.pop();
  expect(() => validateSession(incomplete, incomplete.study, "participant-1.json")).toThrow();
  expect(() => validateSession(make(1), "pipeline", "participant-1.json")).toThrow();
});
it("never counts a timeout, an unresolved file or a one-sided success as a timed pair", () => {
  const records: Result[] = [];
  for (const id of [1, 2, 3, 4]) {
    for (const tool of ["Bitloom", "Logisim"] as const) {
      const a = tool === "Bitloom";
      const passed = a || id === 1 ? true : id === 2 ? null : false;
      records.push({
        id,
        tool,
        task: "build",
        variant: a ? "A" : "B",
        experience: "new",
        previous: "Neither",
        seconds: id === 1 ? (a ? 24 : 41) : a ? 11 : 600,
        ease: a ? 5 : 4,
        fun: 5,
        assistance: 0,
        reason: "",
        passed,
        outcome: !a && id >= 3 ? "timeout" : "finished",
      });
    }
  }
  const [build, read] = report("shared-memory", records).tasks;
  expect(build).toMatchObject({
    paired: 3,
    needsReview: 1,
    bothPassed: 1,
    onlyBitloom: 2,
    logisim: { timeouts: 2 },
    secondsSavedWithBitloomWhenBothPass: 17,
    bitloomMinusLogisimEase: 1,
  });
  expect(read!.secondsSavedWithBitloomWhenBothPass).toBeNull();
  expect(() => report("pipeline", records.slice(1))).toThrow();
});

it("scores sessions from kits distributed before the Bitloom rename", () => {
  const sample = make(1);
  const input = {
    ...sample,
    previous: "Logigood",
    rows: sample.rows.map((row) => ({
      ...row,
      tool: row.tool === "Bitloom" ? "Logigood" : row.tool,
    })),
  };
  const session = validateSession(input, sample.study, "participant-1.json");
  expect(session.previous).toBe("Bitloom");
  expect(session.rows).toEqual(sample.rows);
});
