import { describe, expect, it } from "vitest";
import {
  ANBN_TM,
  BUF_THREADS,
  CTX_ROUNDS,
  HALT_MACHINES,
  REGS,
  TM_FLIP,
  TM_FLIP_SOLUTION,
  TM_INC,
  TM_INC_SOLUTION,
  TM_PARITY,
  TM_PARITY_SOLUTION,
  allDone,
  balOutcome,
  bufCheck,
  bufWorld,
  content,
  ctxDone,
  ctxLoad,
  ctxLost,
  ctxSave,
  deadlocked,
  explore,
  fsmAccepts,
  fsmRun,
  gateVerdict,
  isAnBn,
  lockThreads,
  lockWorld,
  quantumStats,
  raceThreads,
  raceWorld,
  replay,
  schedInit,
  schedMissed,
  schedOk,
  schedRun,
  schedStep,
  stepWorld,
  tmCheck,
  tmOutput,
  tmRun,
  tmStatus,
  withSlots,
  type CtxState,
  type Pid,
  type TMChallenge,
  type Table,
} from "./systems";

const passesAll = (ch: TMChallenge, table: Table) => ch.tests.every((t) => tmCheck(ch, table, t).pass);

describe("Turing machine interpreter", () => {
  it("flip: known solution passes, starting table does not", () => {
    expect(passesAll(TM_FLIP, TM_FLIP_SOLUTION)).toBe(true);
    expect(passesAll(TM_FLIP, TM_FLIP.init)).toBe(false);
  });
  it("increment: solution passes and grows the tape left on overflow", () => {
    expect(passesAll(TM_INC, TM_INC_SOLUTION)).toBe(true);
    expect(passesAll(TM_INC, TM_INC.init)).toBe(false);
    const c = tmRun(TM_INC_SOLUTION, "1111");
    expect(tmStatus(c)).toBe("halt");
    expect(tmOutput(c)).toBe("10000");
  });
  it("increment works for every 6-bit number", () => {
    for (let n = 0; n < 64; n++) {
      const c = tmRun(TM_INC_SOLUTION, n.toString(2));
      expect(tmOutput(c)).toBe((n + 1).toString(2));
    }
  });
  it("parity: solution decides all tests, initial table fails", () => {
    expect(passesAll(TM_PARITY, TM_PARITY_SOLUTION)).toBe(true);
    expect(passesAll(TM_PARITY, TM_PARITY.init)).toBe(false);
    expect(tmStatus(tmRun(TM_PARITY_SOLUTION, ""))).toBe("accept");
  });
  it("detects machines that never halt", () => {
    const c = tmRun({ "A|_": { w: "_", m: "S", n: "A" } }, "", "A", 50);
    expect(tmStatus(c)).toBe("running");
    expect(c.steps).toBe(50);
  });
});

describe("FSM vs TM on aⁿbⁿ", () => {
  const words: string[] = [""];
  for (let len = 1; len <= 10; len++) for (let m = 0; m < 1 << len; m++) words.push([...Array(len)].map((_, i) => ((m >> i) & 1 ? "b" : "a")).join(""));

  it("the TM decides aⁿbⁿ exactly (all words up to length 10)", () => {
    for (const w of words) {
      const c = tmRun(ANBN_TM, w, "S", 5000);
      expect(tmStatus(c), w).toBe(isAnBn(w) ? "accept" : "reject");
    }
  });
  it("the FSM is right for small n but can be fooled", () => {
    for (const w of ["", "ab", "aabb", "aaabbb", "aab", "ba", "abb"]) expect(fsmAccepts(w), w).toBe(isAnBn(w));
    expect(fsmAccepts("aaaabbb")).toBe(true); // wrong
    expect(fsmAccepts("aaaabbbb")).toBe(false); // wrong
  });
  it("pigeonhole: a³ and a⁴ share a state", () => {
    expect(fsmRun("aaa")).toBe(fsmRun("aaaa"));
    expect(fsmRun("a")).not.toBe(fsmRun("aa"));
  });
});

describe("halting machines", () => {
  it("busy beavers halt with the known step counts", () => {
    const bb2 = tmRun(HALT_MACHINES[0]!.table, "", "A", 10000);
    expect(tmStatus(bb2)).toBe("halt");
    expect(bb2.steps).toBe(6);
    const bb4 = tmRun(HALT_MACHINES[2]!.table, "", "A", 10000);
    expect(tmStatus(bb4)).toBe("halt");
    expect(bb4.steps).toBe(107);
    expect(Object.values(bb4.tape).filter((v) => v === "1").length).toBe(13);
  });
  it("the loopers are still running after 5000 steps", () => {
    for (const m of HALT_MACHINES.filter((x) => !x.halts)) expect(tmStatus(tmRun(m.table, "", "A", 5000))).toBe("running");
  });
});

describe("OS: timer quantum", () => {
  it("round 1 (4 procs, ≤10%, ≤100ms) has a solution band 18..31", () => {
    const ok = (q: number) => {
      const s = quantumStats(q, 4, 2);
      return s.overhead <= 0.1 + 1e-9 && s.wait <= 100;
    };
    expect([...Array(60)].map((_, i) => i + 1).filter(ok)).toEqual([...Array(14)].map((_, i) => 18 + i));
    expect(ok(50)).toBe(false); // starting value doesn't auto-solve
  });
  it("round 2 (8 procs, ≤20%) is solvable but not by any round-1 answer", () => {
    const ok = (q: number) => {
      const s = quantumStats(q, 8, 2);
      return s.overhead <= 0.2 + 1e-9 && s.wait <= 100;
    };
    expect([...Array(60)].map((_, i) => i + 1).filter(ok)).toEqual([8, 9, 10, 11, 12]);
  });
});

describe("OS: context switch", () => {
  for (const [k, R] of CTX_ROUNDS.entries()) {
    it(`round ${k + 1}: save-all-then-load-all works; starts unsolved`, () => {
      expect(ctxDone(R.start, R.from, R.to, R.fromVals, R.toVals)).toBe(false);
      let s: CtxState = R.start;
      for (const r of REGS) s = ctxSave(s, R.from, r);
      for (const r of REGS) s = ctxLoad(s, R.to, r);
      expect(ctxDone(s, R.from, R.to, R.fromVals, R.toVals)).toBe(true);
      expect(ctxLost(s, R.from, R.fromVals)).toEqual([]);
    });
  }
  it("loading before saving loses the value forever", () => {
    const R = CTX_ROUNDS[0]!;
    let s = ctxLoad(R.start, R.to, "R1");
    expect(ctxLost(s, R.from, R.fromVals)).toEqual(["R1"]);
    s = ctxSave(s, R.from, "R1");
    expect(ctxLost(s, R.from, R.fromVals)).toEqual(["R1"]);
    for (const r of REGS) s = ctxLoad(ctxSave(s, R.from, r), R.to, r);
    expect(ctxDone(s, R.from, R.to, R.fromVals, R.toVals)).toBe(false);
  });
});

describe("OS: scheduler", () => {
  it("only priority meets both goals", () => {
    expect(schedOk(schedRun("prio"))).toEqual({ echo: true, job: true });
    expect(schedOk(schedRun("fifo")).echo).toBe(false);
    expect(schedOk(schedRun("rr")).job).toBe(false);
  });
  it("a hand-played schedule can win; a careless one loses", () => {
    const plan: Pid[] = ["J", "K", "J", "J", "K", "K", "J", "J", "J", "K", "J", "J"];
    const s = plan.reduce(schedStep, schedInit());
    expect(s.t).toBe(12);
    expect(schedOk(s)).toEqual({ echo: true, job: true });
    const lazy = (["J", "J", "J"] as Pid[]).reduce(schedStep, schedInit());
    expect(schedMissed(lazy)).toBe(1);
  });
  it("keyboard can't run without a pending key", () => {
    const s = schedStep(schedInit(), "K");
    expect(s.t).toBe(0);
  });
});

describe("OS: privilege gate", () => {
  it("traps privileged ops in user mode and every SVC", () => {
    const c = (mode: "user" | "kernel", kind: "normal" | "privileged" | "svc") => gateVerdict({ op: "", what: { en: "" }, why: { en: "" }, mode, kind });
    expect(c("user", "normal")).toBe("run");
    expect(c("user", "privileged")).toBe("trap");
    expect(c("kernel", "privileged")).toBe("run");
    expect(c("user", "svc")).toBe("trap");
  });
});

describe("sync: interleavings", () => {
  const th = raceThreads();
  it("there are 20 interleavings with outcomes 130, 110 and 120", () => {
    const ex = explore(th, raceWorld(), balOutcome);
    expect(ex.paths).toBe(20);
    expect(Object.keys(ex.counts).sort()).toEqual(["110", "120", "130"]);
    // example traces reproduce their outcome
    for (const [k, tr] of Object.entries(ex.examples)) {
      const { worlds } = replay(th, raceWorld(), tr);
      expect(String(worlds[worlds.length - 1]!.mem.bal)).toBe(k);
    }
  });
  it("a manual lost update", () => {
    let w = raceWorld();
    for (const i of [0, 1, 0, 0, 1, 1]) w = stepWorld(th, w, i);
    expect(allDone(th, w)).toBe(true);
    expect(w.mem.bal).toBe(120);
  });
  it("WAIT/SIGNAL around the whole critical section fixes it (only with m = 1)", () => {
    const slots = ["W", null, null, "S"] as const;
    const fixed = raceThreads(withSlots(th[0]!.ops, [...slots]), withSlots(th[1]!.ops, [...slots]));
    expect(Object.keys(explore(fixed, raceWorld(1), balOutcome).counts)).toEqual(["130"]);
    expect(Object.keys(explore(fixed, raceWorld(0), balOutcome).counts)).toEqual(["deadlock"]);
    expect(Object.keys(explore(fixed, raceWorld(2), balOutcome).counts).sort()).toEqual(["110", "120", "130"]);
    const partial = raceThreads(withSlots(th[0]!.ops, [null, "W", null, "S"]), withSlots(th[1]!.ops, [null, "W", null, "S"]));
    expect(Object.keys(explore(partial, raceWorld(1), balOutcome).counts).length).toBeGreaterThan(1);
    const noSignal = raceThreads(withSlots(th[0]!.ops, ["W", null, null, null]), withSlots(th[1]!.ops, ["W", null, null, "S"]));
    expect(explore(noSignal, raceWorld(1), balOutcome).counts.deadlock).toBeGreaterThan(0);
  });
  it("opposite lock order can deadlock; same order cannot", () => {
    const bad = lockThreads(false, false);
    let w = lockWorld();
    w = stepWorld(bad, w, 0);
    w = stepWorld(bad, w, 1);
    expect(deadlocked(bad, w)).toBe(true);
    expect(explore(bad, lockWorld(), () => "ok").counts.deadlock).toBeGreaterThan(0);
    expect(explore(lockThreads(false, true), lockWorld(), () => "ok").counts.deadlock).toBeUndefined();
    expect(explore(lockThreads(true, false), lockWorld(), () => "ok").counts.deadlock).toBeUndefined();
    expect(explore(lockThreads(true, true), lockWorld(), () => "ok").counts.deadlock).toBeGreaterThan(0);
  });
});

describe("sync: bounded buffer", () => {
  it("spaces=2, items=0, mutex=1 is the unique fully-correct setting in 0..3", () => {
    const winners: string[] = [];
    for (let s = 0; s <= 3; s++)
      for (let i = 0; i <= 3; i++)
        for (let m = 0; m <= 3; m++) {
          const r = bufCheck(s, i, m);
          if (r.overwrite && r.empty && r.deadlock && r.full) winners.push(`${s}${i}${m}`);
        }
    expect(winners).toEqual(["201"]);
  });
  it("the starting setting fails and failure traces replay to the error", () => {
    const r = bufCheck(1, 1, 1);
    expect(r.empty).toBe(false);
    const { worlds } = replay(BUF_THREADS, bufWorld(1, 1, 1), r.ex.examples["!empty"]!);
    expect(worlds[worlds.length - 1]!.error).toBe("empty");
  });
});

describe("content", () => {
  it("exports the three topics with bilingual text and existing widgets", () => {
    expect(content.map((c) => c.id)).toEqual(["models", "os", "sync"]);
    const keys = new Set<string>();
    for (const c of content) {
      expect(c.sections.length).toBeGreaterThanOrEqual(3);
      expect(c.sections.length).toBeLessThanOrEqual(5);
      for (const s of c.sections) {
        for (const f of [s.title, s.simple, s.deeper]) {
          expect(f.en.length).toBeGreaterThan(3);
          expect(f.pt?.length ?? 0).toBeGreaterThan(3);
        }
        expect(s.widget && c.widgets[s.widget], `${c.id}/${s.id}`).toBeTruthy();
      }
      for (const k of Object.keys(c.widgets)) {
        expect(keys.has(k)).toBe(false);
        keys.add(k);
      }
    }
  });
});
