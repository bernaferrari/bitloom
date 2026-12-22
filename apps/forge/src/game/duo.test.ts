import { describe, expect, it } from "vitest";
import { boxesOverlap } from "../canvas/freeSpot";
import { partBounds } from "../model/geometry";
import { readProject } from "../state/share";
import { buildDuo, changeBus } from "./duo";
import { duoLessons, duoProgram, duoSource, sides } from "./duoPrograms";
import { duoTrace } from "./duoTrace";
import { configureRV } from "./rvHardware";
import { timings } from "./rvMemory";
import { rvSourceLine } from "./rvProgram";

const board = buildDuo();

describe.each(timings)("Dual-core $name", (timing) => {
  it.each(sides)("gives %s first priority and holds each grant through the response", (first) => {
    const p = changeBus(configureRV(board, { timing }), { first });
    for (const lesson of duoLessons) {
      const t = duoTrace(duoProgram(p, lesson));
      expect(t.fault).toBe("");
      expect(t.complete, lesson.name).toBe(true);
      const race = lesson === duoLessons[0];
      expect(t.result, lesson.name).toBe(race ? 1 : lesson.target);
      expect(t.issue?.title).toBe(race ? "Lost update" : undefined);
      if (race) expect(t.events[0]!.side).toBe(first);
      let busy = null;
      for (const f of t.frames) {
        if (busy) expect(f.owner).toBe(busy);
        expect(f.A.ack && f.B.ack).toBeFalsy();
        if (f.owner) expect(f[f.owner].request).toBe(true);
        busy = f.A.ack || f.B.ack ? null : f.owner;
      }
      for (const v of t.events) {
        if (v.hit) {
          expect(v.start).toBe(v.cycle);
          expect(v.stale).toBe(false);
        } else {
          const active = t.frames.slice(v.start, v.cycle + 1).filter((f) => f.owner === v.side);
          expect(active).toHaveLength(1 + (v.store ? timing.store : timing.load));
          expect(t.frames[v.cycle]![v.side].ack).toBe(1);
        }
      }
    }
  });
});
it("follows the unprotected store through its arithmetic and its original read", () => {
  const t = duoTrace(board);
  expect(t.events.map((v) => [v.side, v.pc, v.value, v.cycle])).toEqual([
    ["A", 0, 0, 13],
    ["B", 0, 0, 20],
    ["A", 8, 1, 23],
    ["B", 8, 1, 30],
  ]);
  expect(t.issue?.event).toMatchObject({
    side: "B",
    before: 1,
    after: 1,
    producer: 22,
    invalidate: true,
  });
  expect(t.issue?.cause).toBe(t.events[1]);
  expect(t.frames[22]!.B.pc).toBe(4);
  expect(t.cores.B.queued).toBe(7);
});
it("orders a simultaneous read hit before the snooped store, then reloads", () => {
  const t = duoTrace(
    duoProgram(board, {
      A: "lw t0,0(zero)\nlw t1,0(zero)\nlw t2,0(zero)\nebreak",
      B: "addi t0,zero,42\nsw t0,0(zero)\nebreak",
    }),
  );
  expect(t.events[1]).toMatchObject({ cycle: 16, side: "A", hit: true, value: 0, stale: false });
  expect(t.events[2]).toMatchObject({ cycle: 16, side: "B", store: true, invalidate: true });
  expect(t.events[3]).toMatchObject({ hit: false, value: 42 });
  expect(t.issue).toBeUndefined();
});
it("does not invalidate an unrelated word in the same cache slot", () => {
  const t = duoTrace(
    duoProgram(board, {
      A: duoLessons[2]!.A,
      B: duoLessons[2]!.B.replace("0, 0(zero)", "0, 16(zero)"),
    }),
  );
  expect(t.events[1]).toMatchObject({ address: 16, invalidate: false });
  expect(t.events[2]).toMatchObject({ value: 0, hit: true });
});
it("distinguishes stale data from a lost update and bounds a polling loop", () => {
  const p = changeBus(board, { coherent: false });
  const t = duoTrace(duoProgram(p, duoLessons[2]!));
  expect(t.result).toBe(0);
  expect(t.issue?.title).toBe("Stale cache line");
  expect(t.issue?.cause).toMatchObject({ side: "B", after: 42 });
  expect(t.issue?.event).toMatchObject({ side: "A", value: 0, hit: true, stale: true });
  const stuck = duoTrace(duoProgram(p, duoLessons[1]!));
  expect(stuck.complete).toBe(false);
  expect(stuck.end).toBe(1024);
  expect(stuck.issue?.title).toBe("Stale cache line");
});
it("retains both independent ROMs and maps source lines through labels and comments", () => {
  const pair = { A: "# A\n\nnext: lw t0, 0(zero)\nebreak", B: "addi t2, zero, 8\nebreak" };
  const p = duoProgram(board, pair);
  expect(rvSourceLine(pair.A, 0)).toBe(3);
  const saved = readProject(JSON.parse(JSON.stringify(p)));
  if (!saved.ok) throw Error(saved.reason);
  expect(duoTrace(saved.project).source).toEqual(pair);
  expect(() => duoProgram(p, { A: "nop", B: "invalid" })).toThrow(/Core B.*Line 1/);
  expect(duoSource(p, "A")).toBe(pair.A);
  expect(duoTrace(duoProgram(p, { ...pair, A: "lw t1, 2(zero)\nebreak" })).fault).toMatch(
    /Core A stopped at PC 0/,
  );
});
it("leaves space between components on every modified sheet", () => {
  for (const id of [
    "duo",
    "main",
    "coreB",
    "memory",
    "ifetch",
    "fetchB",
    "data",
    "sharedBus",
    "busGrant",
    "busPick",
    "busHold",
    "localCache",
    "duoLine",
    "busAccess",
  ]) {
    const parts = board.circuits[id]!.parts;
    for (const [index, a] of parts.entries()) {
      for (const b of parts.slice(index + 1))
        expect(
          boxesOverlap(partBounds(a, board), partBounds(b, board)),
          id + " " + a.id + " " + b.id,
        ).toBe(false);
    }
  }
});
