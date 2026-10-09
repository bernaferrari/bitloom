import { describe, expect, it, vi } from "vitest";

// Server-render the widgets in tests: the app store has no server snapshot, so read it directly.
vi.mock("../../state/store", async (orig) => {
  const real = await orig<typeof import("../../state/store")>();
  return { ...real, useStore: <T extends object, R>(store: { get(): T }, sel: (s: T) => R) => sel(store.get()) };
});
import {
  activeWires,
  BYPASS_PROG,
  canSwap,
  CONTROL_ROUNDS,
  cycleSig,
  deps,
  depKey,
  emptyTable,
  fill,
  FILL_PROG,
  HAZARD_PROG,
  judge,
  LOADUSE_PROG,
  minNops,
  NOP,
  nopHazards,
  refFor,
  refTable,
  runLoop,
  runProgram,
  schedule,
  START,
  step,
  SIGS,
  SIG_OPTS,
  TRAP_ROUNDS,
  WORDS,
  ZERO_CTL,
  type BypassPath,
  type PI,
} from "./datapath.logic";

describe("single-cycle Beta", () => {
  it("executes each fixture instruction with the reference control word", () => {
    const run = (k: keyof typeof WORDS, name: string) => step(START(), WORDS[k], fill(refFor(name)));
    expect(run("ADD", "ADD").next.regs[3]).toBe(12);
    expect(run("ADDC", "ADDC").next.regs[4]).toBe(15);
    expect(run("SUBC", "SUBC").next.regs[4]).toBe(4);
    expect(run("LD", "LD").next.regs[5]).toBe(42);
    const st = run("ST", "ST");
    expect(st.next.mem[8]).toBe(7);
    expect(st.tr.wrote).toBeNull();
    const beq = run("BEQ", "BEQ");
    expect(beq.next.pc).toBe(28);
    expect(beq.tr.z).toBe(1);
    const jmp = run("JMP", "JMP");
    expect(jmp.next.pc).toBe(40);
    expect(jmp.next.regs[28]).toBe(20);
  });

  it("traps put PC+4 in XP and jump to the handler", () => {
    const ill = step(START(), WORDS.BAD, fill(refFor("ILLOP")));
    expect(ill.next.regs[30]).toBe(20);
    expect(ill.next.pc).toBe(4);
    const irq = step(START(), WORDS.ADD, fill(refFor("IRQ")));
    expect(irq.next.pc).toBe(8);
    expect(irq.next.regs[3]).toBe(0); // the interrupted ADD never ran
  });

  it("every control round is passable with the reference and fails with the all-zero default", () => {
    for (const r of [...CONTROL_ROUNDS, ...TRAP_ROUNDS]) {
      expect(judge(r, fill(r.ref)).ok, r.key).toBe(true);
      expect(judge(r, { ...ZERO_CTL }).ok, r.key).toBe(false);
    }
  });

  it("a single wrong care-signal changes the outcome of each round", () => {
    for (const r of [...CONTROL_ROUNDS, ...TRAP_ROUNDS])
      for (const s of SIGS) {
        if (r.ref[s] === undefined) continue;
        const bad = cycleSig(fill(r.ref), s);
        expect(judge(r, bad).wrong).toContain(s);
        expect(judge(r, bad).ok, `${r.key} ${s}`).toBe(false);
      }
  });

  it("most single wrong signals visibly change the result", () => {
    let visible = 0;
    let total = 0;
    for (const r of CONTROL_ROUNDS)
      for (const s of SIGS) {
        if (r.ref[s] === undefined) continue;
        total++;
        if (!judge(r, cycleSig(fill(r.ref), s)).same) visible++;
      }
    expect(visible / total).toBeGreaterThan(0.85);
  });

  it("don't-care signals really don't matter", () => {
    for (const r of [...CONTROL_ROUNDS, ...TRAP_ROUNDS])
      for (const s of SIGS) {
        if (r.ref[s] !== undefined) continue;
        for (const v of SIG_OPTS[s]) expect(judge(r, { ...fill(r.ref), [s]: v }).ok, `${r.key} ${s}=${v}`).toBe(true);
      }
  });

  it("lights the right wires", () => {
    const add = activeWires(fill(refFor("ADD")));
    expect(add.has("rd2")).toBe(true);
    expect(add.has("mem")).toBe(false);
    const ld = activeWires(fill(refFor("LD")));
    expect(ld.has("mem") && ld.has("sxt") && !ld.has("rd2")).toBe(true);
    const st = activeWires(fill(refFor("ST")));
    expect(st.has("rd2m") && st.has("fRc2") && !st.has("wd")).toBe(true);
    const beq = activeWires(fill(refFor("BEQ")));
    expect(beq.has("br") && beq.has("zin") && !beq.has("aIn")).toBe(true);
    expect(activeWires(fill(refFor("ILLOP"))).has("xp")).toBe(true);
  });
});

describe("control ROM program", () => {
  it("the correct table sums the array to 42", () => {
    const run = runProgram(refTable());
    expect(run.reason).toBe("halt");
    expect(run.final.regs[2]).toBe(42);
    expect(run.final.mem[96]).toBe(42);
    expect(run.ok).toBe(true);
    expect(run.steps.length).toBe(21);
  });
  it("an empty (all-zero) table fails", () => {
    expect(runProgram(emptyTable()).ok).toBe(false);
  });
  it("a single wrong entry fails", () => {
    const t = refTable();
    t.LD = { ...t.LD, wdsel: 1 };
    expect(runProgram(t).ok).toBe(false);
    const u = refTable();
    u.ADD = { ...u.ADD, alufn: "OR" };
    expect(runProgram(u).ok).toBe(false);
    const v = refTable();
    v.BEQ = { ...v.BEQ, pcsel: 0 };
    expect(runProgram(v).ok).toBe(false);
  });
});

describe("pipeline", () => {
  it("a hazard-free sequence takes n + 4 cycles", () => {
    expect(deps(FILL_PROG)).toEqual([]);
    expect(schedule(FILL_PROG, { mode: "none" }).cycles).toBe(9);
  });

  it("finds the two RAW hazards and needs 5 NOPs", () => {
    const hz = nopHazards(HAZARD_PROG);
    expect(hz.map((d) => [d.i, d.reg])).toEqual([
      [1, 3],
      [3, 5],
    ]);
    expect(minNops(HAZARD_PROG)).toBe(5);
    const fixed: PI[] = [HAZARD_PROG[0], NOP, NOP, NOP, HAZARD_PROG[1], NOP, HAZARD_PROG[2], NOP, HAZARD_PROG[3]];
    expect(nopHazards(fixed)).toEqual([]);
    expect(schedule(fixed, { mode: "none" }).cycles).toBe(13);
    // 4 NOPs is never enough
    const four: PI[] = [HAZARD_PROG[0], NOP, NOP, NOP, HAZARD_PROG[1], HAZARD_PROG[2], NOP, HAZARD_PROG[3]];
    expect(nopHazards(four).length).toBeGreaterThan(0);
  });

  it("interlocks without bypass stall 3 cycles for back-to-back dependencies", () => {
    const s = schedule(HAZARD_PROG.slice(0, 2), { mode: "none" });
    expect(s.stalls).toBe(3);
  });

  it("bypass challenge: all-wait is slow; the right paths reach CPI 1", () => {
    const wait = schedule(BYPASS_PROG, { mode: "pick", pick: {} });
    expect(wait.cycles).toBe(18);
    expect(wait.uses.every((u) => u.ok)).toBe(true);
    const full = schedule(BYPASS_PROG, { mode: "full" });
    expect(full.cycles).toBe(9);
    const pick: Record<string, BypassPath> = {};
    for (const u of full.uses) pick[depKey(u.dep)] = u.path;
    expect(Object.values(pick).sort()).toEqual(["ALU", "ALU", "ALU", "MEM", "MEM", "WB"]);
    const s = schedule(BYPASS_PROG, { mode: "pick", pick });
    expect(s.cycles).toBe(9);
    expect(s.uses.every((u) => u.ok)).toBe(true);
    // choosing a path the producer has already left is caught
    const bad = schedule(BYPASS_PROG, { mode: "pick", pick: { ...pick, "2:0": "ALU" } });
    expect(bad.uses.find((u) => depKey(u.dep) === "2:0")!.ok).toBe(false);
  });

  it("load-use: one stall remains per pair even with full bypass; reordering removes them", () => {
    const s = schedule(LOADUSE_PROG, { mode: "full" });
    expect(s.stalls).toBe(2);
    expect(s.cycles).toBe(12);
    const P = LOADUSE_PROG;
    const order = [P[0], P[2], P[1], P[4], P[3], P[5]];
    expect(schedule(order, { mode: "full" }).cycles).toBe(10);
    // that order is reachable by legal adjacent swaps: (1,2) then (3,4)
    expect(canSwap(P[1], P[2]).ok).toBe(true);
    expect(canSwap(P[3], P[4]).ok).toBe(true);
    // illegal ones are refused
    expect(canSwap(P[0], P[1]).ok).toBe(false); // RAW on R2
  });

  it("canSwap rules", () => {
    const P = LOADUSE_PROG;
    expect(canSwap(P[3], P[4])).toEqual({ ok: true });
    expect(canSwap(P[2], P[5]).ok).toBe(false); // memory order
    expect(canSwap(P[1], P[5]).ok).toBe(false); // ST reads R4 written by ADD
  });

  it("ALU bypass can't deliver load data", () => {
    const s = schedule(LOADUSE_PROG.slice(0, 2), { mode: "pick", pick: { "1:0": "ALU" } });
    expect(s.uses[0].ok).toBe(false);
    expect(s.uses[0].addrNotData).toBe(true);
  });
});

describe("branches", () => {
  it("annulment wastes one cycle per taken branch", () => {
    const r = runLoop({ mode: "annul", slot: null });
    expect(r.correct).toBe(true);
    expect(r.iterations).toBe(4);
    expect(r.wasted).toBe(3);
    expect(r.cycles).toBe(r.rows.length + 4);
  });
  it("a NOP delay slot is worse than annulment", () => {
    const r = runLoop({ mode: "delay", slot: null });
    expect(r.correct).toBe(true);
    expect(r.wasted).toBe(4);
  });
  it("only B is a legal delay-slot filler, and it wastes nothing", () => {
    const b = runLoop({ mode: "delay", slot: "B" });
    expect(b.correct && b.wasted === 0).toBe(true);
    expect(runLoop({ mode: "delay", slot: "A" }).correct).toBe(false);
    expect(runLoop({ mode: "delay", slot: "C" }).correct).toBe(false);
  });
});

describe("topic content contract", () => {
  it("exports the beta and pipebeta topics with bilingual sections and real widgets", async () => {
    const { content } = await import("./datapath");
    const { TOPICS } = await import("../syllabus");
    expect(content.map((c) => c.id)).toEqual(["beta", "pipebeta"]);
    for (const c of content) {
      expect(TOPICS.some((t) => t.id === c.id)).toBe(true);
      expect(c.sections.length).toBeGreaterThanOrEqual(4);
      expect(c.sections.length).toBeLessThanOrEqual(5);
      for (const s of c.sections) {
        expect(s.widget && c.widgets[s.widget], `${c.id}/${s.id}`).toBeTruthy();
        for (const f of [s.title, s.simple, s.deeper]) {
          expect(f.en.length).toBeGreaterThan(3);
          expect(f.pt?.length ?? 0).toBeGreaterThan(3);
        }
      }
      for (const k of Object.keys(c.widgets)) expect(k).toMatch(/^(dp|pipe)-/);
    }
  });
});

describe("widgets render", () => {
  it("every widget renders without crashing and starts unsolved", async () => {
    const { createElement } = await import("react");
    const { renderToString } = await import("react-dom/server");
    const { content } = await import("./datapath");
    for (const c of content)
      for (const [k, W] of Object.entries(c.widgets)) {
        let solvedCalls = 0;
        const html = renderToString(createElement(W, { onSolve: () => solvedCalls++, solved: false }));
        expect(html.length, k).toBeGreaterThan(200);
        expect(solvedCalls, k).toBe(0);
      }
  });
});
