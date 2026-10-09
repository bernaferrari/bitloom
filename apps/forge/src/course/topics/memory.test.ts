import { describe, expect, it } from "vitest";
import {
  ASSOC_ROUNDS,
  CACHE_ROUNDS,
  CACHE_TRACE,
  LOC_CFG,
  LOC_NEED,
  LOC_TRACES,
  MMU_FREE,
  MMU_PT,
  MMU_VAS,
  PAGE_FRAMES,
  PAGE_REFS,
  PROT_ACCESSES,
  PYR_BUDGET,
  PYR_CAP,
  PYR_LAT,
  PYR_USES,
  TLB_PAGE_BITS,
  TLB_R1_MIN,
  TLB_R1_TARGET,
  TLB_R2_MIN,
  TLB_R2_TARGET,
  WRITE_ROUNDS,
  addrLabel,
  allOpen,
  amat,
  assocRun,
  cacheRoundOk,
  cacheScore,
  checkAccess,
  chooseVictim,
  content,
  emptyPaging,
  mmuChoices,
  needsVictim,
  pageAccess,
  protAllGood,
  protOutcome,
  pyramidBest,
  pyramidFits,
  pyramidTime,
  simulateCache,
  simulatePaging,
  simulateTLB,
  splitAddr,
  tlbR1,
  tlbR2,
  translate,
  writeRun,
  type PermTables,
  type PTE,
} from "./memory";

describe("cache model", () => {
  it("splits addresses into tag / index / offset", () => {
    const s = splitAddr(0b1011_0110_1100, { lines: 8, block: 16, ways: 1 });
    expect(s.offset).toBe(0b1100);
    expect(s.set).toBe(0b110);
    expect(s.tag).toBe(0b10110);
    expect(s.offsetBits).toBe(4);
    expect(s.indexBits).toBe(3);
    const fa = splitAddr(0x123, { lines: 4, block: 4, ways: 4 });
    expect(fa.set).toBe(0);
    expect(fa.indexBits).toBe(0);
  });

  it("direct-mapped: sequential sweep misses once per block", () => {
    const trace = Array.from({ length: 16 }, (_, i) => 4 * i);
    const r = simulateCache({ lines: 4, block: 16, ways: 1 }, trace);
    expect(r.misses).toBe(4);
    expect(r.hits).toBe(12);
    expect(r.steps.map((s) => s.hit)).toEqual([false, true, true, true, false, true, true, true, false, true, true, true, false, true, true, true]);
  });

  it("direct-mapped: ping-pong conflict always misses, 2-way fixes it", () => {
    const trace = [0x000, 0x040, 0x000, 0x040, 0x000, 0x040];
    expect(simulateCache({ lines: 4, block: 16, ways: 1 }, trace).hits).toBe(0);
    const r2 = simulateCache({ lines: 4, block: 16, ways: 2 }, trace);
    expect(r2.hits).toBe(4);
    expect(r2.steps[2].evicted).toBeNull();
  });

  it("LRU vs FIFO differ on a known trace", () => {
    // fully associative, 2 lines, block 1
    const trace = [1, 2, 1, 3, 1, 4, 1];
    const lru = simulateCache({ lines: 2, ways: 2, block: 1, word: 1, policy: "lru" }, trace);
    const fifo = simulateCache({ lines: 2, ways: 2, block: 1, word: 1, policy: "fifo" }, trace);
    expect(lru.hits).toBe(3); // 1 stays hot
    expect(fifo.hits).toBe(2); // 1 is evicted at t=3 just for being oldest
    expect(lru.steps[3].evicted).toBe(2);
    expect(fifo.steps[3].evicted).toBe(1);
  });

  it("random replacement is deterministic per seed", () => {
    const trace = Array.from({ length: 40 }, (_, i) => (i % 5) * 16);
    const a = simulateCache({ lines: 4, ways: 4, block: 16, policy: "random", seed: 3 }, trace);
    const b = simulateCache({ lines: 4, ways: 4, block: 16, policy: "random", seed: 3 }, trace);
    expect(a.hits).toBe(b.hits);
  });

  it("counts memory writes for write-through and write-back", () => {
    const trace = [
      { addr: 0x0, write: true },
      { addr: 0x0, write: true },
      { addr: 0x4, write: true },
      { addr: 0x40 }, // evicts the dirty block (same set in 4-line DM with 16B blocks)
    ];
    const wt = simulateCache({ lines: 4, block: 16, ways: 1, write: "wt" }, trace);
    expect(wt.memWrites).toBe(3);
    const wb = simulateCache({ lines: 4, block: 16, ways: 1, write: "wb" }, trace);
    expect(wb.steps[3].memWords).toBe(4); // whole 4-word block written back
    expect(wb.flushWords).toBe(0);
    expect(wb.memWrites).toBe(4);
    const wb2 = simulateCache({ lines: 4, block: 16, ways: 1, write: "wb" }, trace.slice(0, 3));
    expect(wb2.flushWords).toBe(4);
    expect(wb2.memWrites).toBe(4);
  });

  it("AMAT formula", () => {
    expect(amat(1, 0.05, 28)).toBeCloseTo(2.4);
  });
});

describe("memory pyramid challenge", () => {
  it("all on disk is far too slow; greedy placement fits the budget", () => {
    const allDisk = PYR_USES.map(() => 3);
    expect(pyramidTime(PYR_USES, allDisk, PYR_LAT)).toBeGreaterThan(PYR_BUDGET);
    const best = pyramidBest(PYR_USES, PYR_CAP);
    expect(pyramidFits(best, PYR_CAP)).toBe(true);
    expect(pyramidTime(PYR_USES, best, PYR_LAT)).toBeLessThanOrEqual(PYR_BUDGET);
  });
  it("swapping a DRAM item with a cache item breaks the budget", () => {
    const best = pyramidBest(PYR_USES, PYR_CAP);
    const bad = [...best];
    [bad[3], bad[4]] = [bad[4], bad[3]]; // y (cache) <-> high score (DRAM)
    expect(pyramidTime(PYR_USES, bad, PYR_LAT)).toBeGreaterThan(PYR_BUDGET);
  });
});

describe("locality prediction challenge", () => {
  it("every trace mixes hits and misses and is winnable", () => {
    for (const tr of LOC_TRACES) {
      const r = simulateCache(LOC_CFG, tr);
      expect(r.hits).toBeGreaterThanOrEqual(3);
      expect(r.misses).toBeGreaterThanOrEqual(3);
      expect(tr.length).toBeGreaterThanOrEqual(LOC_NEED);
    }
  });
  it("every trace needs an LRU eviction", () => {
    for (const tr of LOC_TRACES) expect(simulateCache(LOC_CFG, tr).steps.some((s) => s.evicted !== null)).toBe(true);
  });
  it("trace 1 hand-checked: the 5th box evicts box 12–15, so 14 misses at the end", () => {
    const r = simulateCache(LOC_CFG, LOC_TRACES[0]);
    expect(r.steps.map((s) => (s.hit ? "H" : "M")).join("")).toBe("MHHMHMHHMHMM");
    expect(r.steps[10].evicted).toBe(12);
  });
});

describe("direct-mapped cache challenge", () => {
  const blocks = [4, 8, 16, 32];
  const lines = [1, 2, 4, 8, 16];
  it("the starting configuration fails both rounds", () => {
    expect(cacheRoundOk(0, 2, 4)).toBe(false);
    expect(cacheRoundOk(1, 2, 4)).toBe(false);
  });
  it("each round has at least one, but not every, valid configuration", () => {
    CACHE_ROUNDS.forEach((_, r) => {
      const ok = blocks.flatMap((b) => lines.filter((l) => cacheRoundOk(r, l, b)).map((l) => `${l}x${b}`));
      expect(ok.length).toBeGreaterThan(0);
      expect(ok.length).toBeLessThan(4);
    });
    expect(cacheRoundOk(0, 4, 16)).toBe(true);
    expect(cacheRoundOk(0, 8, 8)).toBe(false); // 69%, just short
    expect(cacheRoundOk(1, 8, 16)).toBe(true);
    expect(cacheRoundOk(1, 16, 8)).toBe(false);
  });
  it("hit count on the loop trace matches hand analysis", () => {
    // 16B blocks, 8 lines (128B): A = 4 blocks, T = 1 block, no conflicts -> 5 compulsory misses
    const s = cacheScore(8, 16);
    expect(s.run.misses).toBe(5);
    expect(s.run.hits).toBe(CACHE_TRACE.length - 5);
  });
});

describe("associativity challenge", () => {
  const all = [1, 2, 4].flatMap((w) => (["lru", "fifo", "random"] as const).map((p) => ({ w, p })));
  it("starting configuration fails every round", () => {
    ASSOC_ROUNDS.forEach((R, i) => expect(assocRun(i, R.start.ways, R.start.policy, 1).hitRate).toBeLessThan(R.target));
  });
  it("round 1: any 2- or 4-way cache works, direct-mapped thrashes", () => {
    expect(assocRun(0, 1, "lru", 1).hits).toBe(0);
    expect(assocRun(0, 2, "lru", 1).hitRate).toBeGreaterThanOrEqual(ASSOC_ROUNDS[0].target);
    expect(assocRun(0, 4, "fifo", 1).hitRate).toBeGreaterThanOrEqual(ASSOC_ROUNDS[0].target);
  });
  it("round 2: only 4-way LRU reaches the target", () => {
    const ok = all.filter(({ w, p }) => p !== "random" && assocRun(1, w, p, 1).hitRate >= ASSOC_ROUNDS[1].target);
    expect(ok).toEqual([{ w: 4, p: "lru" }]);
  });
  it("round 3: LRU and FIFO get 0%; random reaches the target for almost every seed", () => {
    expect(assocRun(2, 4, "lru", 1).hits).toBe(0);
    expect(assocRun(2, 4, "fifo", 1).hits).toBe(0);
    let pass = 0;
    for (let seed = 1; seed <= 200; seed++) if (assocRun(2, 4, "random", seed).hitRate >= ASSOC_ROUNDS[2].target) pass++;
    expect(pass).toBeGreaterThan(180);
  });
  it("labels addresses by region", () => {
    expect(addrLabel(0x084, ASSOC_ROUNDS[0].regions)).toBe("B[1]");
    expect(addrLabel(0x100, ASSOC_ROUNDS[1].regions)).toBe("S1");
    expect(addrLabel(0x040, ASSOC_ROUNDS[1].regions)).toBe("y");
  });
});

describe("write policy challenge", () => {
  it("starting configuration fails every round; each round is achievable", () => {
    WRITE_ROUNDS.forEach((R, i) => {
      expect(writeRun(i, R.start.write, R.start.block).memWrites).toBeGreaterThan(R.target);
      const best = Math.min(...(["wt", "wb"] as const).flatMap((w) => [4, 8, 16].map((b) => writeRun(i, w, b).memWrites)));
      expect(best).toBeLessThanOrEqual(R.target);
    });
  });
  it("round 1 needs write-back, round 2 rewards write-through, round 3 needs write-back with bigger blocks", () => {
    for (const b of [4, 8, 16]) {
      expect(writeRun(0, "wt", b).memWrites).toBe(12);
      expect(writeRun(0, "wb", b).memWrites).toBeLessThanOrEqual(WRITE_ROUNDS[0].target);
      expect(writeRun(1, "wt", b).memWrites).toBe(8);
      expect(writeRun(2, "wt", b).memWrites).toBe(24);
    }
    expect(writeRun(1, "wb", 16).memWrites).toBe(32);
    expect(writeRun(2, "wb", 4).memWrites).toBe(24);
    expect(writeRun(2, "wb", 8).memWrites).toBe(8);
  });
});

describe("paging", () => {
  it("translates VPN/offset through the page table", () => {
    const pt: PTE[] = [
      { r: true, ppn: 2 },
      { r: false, ppn: 0 },
    ];
    expect(translate(pt, 0x0a7, 8)).toMatchObject({ vpn: 0, off: 0xa7, fault: false, pa: 0x2a7 });
    expect(translate(pt, 0x1ff, 8)).toMatchObject({ vpn: 1, fault: true, pa: null });
  });

  it("MMU game: exactly the planned page faults, free frames suffice, choices contain the answer", () => {
    let pt = MMU_PT.map((e) => ({ ...e }));
    let faults = 0;
    for (const va of MMU_VAS) {
      let tr = translate(pt, va, 8);
      if (tr.fault) {
        const free = MMU_FREE.filter((f) => !pt.some((e) => e.r && e.ppn === f));
        expect(free.length).toBeGreaterThan(0);
        pt = pt.map((e, j) => (j === tr.vpn ? { r: true, ppn: free[0] } : e));
        faults++;
        tr = translate(pt, va, 8);
      }
      const ch = mmuChoices(pt, va);
      expect(ch.length).toBe(3);
      expect(new Set(ch).size).toBe(3);
      expect(ch).toContain(tr.pa);
    }
    expect(faults).toBe(2);
  });

  it("classic reference string: LRU / FIFO / OPT fault counts", () => {
    const belady = [1, 2, 3, 4, 1, 2, 5, 1, 2, 3, 4, 5];
    expect(simulatePaging(belady, 3, "fifo").faults).toBe(9);
    expect(simulatePaging(belady, 4, "fifo").faults).toBe(10); // Belady's anomaly
    expect(simulatePaging(belady, 3, "lru").faults).toBe(10);
    expect(simulatePaging(belady, 3, "opt").faults).toBe(7);
    const sg = [7, 0, 1, 2, 0, 3, 0, 4, 2, 3, 0, 3, 2, 1, 2, 0, 1, 7, 0, 1];
    expect(simulatePaging(sg, 3, "fifo").faults).toBe(15);
    expect(simulatePaging(sg, 3, "lru").faults).toBe(12);
    expect(simulatePaging(sg, 3, "opt").faults).toBe(9);
  });

  it("replacement game target (LRU) is achievable and OPT is strictly better", () => {
    const lru = simulatePaging(PAGE_REFS, PAGE_FRAMES, "lru").faults;
    const opt = simulatePaging(PAGE_REFS, PAGE_FRAMES, "opt").faults;
    const fifo = simulatePaging(PAGE_REFS, PAGE_FRAMES, "fifo").faults;
    expect(opt).toBeLessThan(lru);
    expect(fifo).toBeGreaterThan(lru);
    // A learner that always picks the OPT victim by hand passes.
    let s = emptyPaging(PAGE_FRAMES);
    PAGE_REFS.forEach((p, t) => {
      s = pageAccess(s, p, t, needsVictim(s, p) ? chooseVictim("opt", s, PAGE_REFS, t) : undefined).state;
    });
    expect(s.faults).toBe(opt);
    expect(s.faults).toBeLessThanOrEqual(lru);
  });

  it("pageAccess requires a victim only when memory is full", () => {
    let s = emptyPaging(2);
    s = pageAccess(s, 1, 0).state;
    s = pageAccess(s, 2, 1).state;
    expect(needsVictim(s, 1)).toBe(false);
    expect(needsVictim(s, 3)).toBe(true);
    expect(() => pageAccess(s, 3, 2)).toThrow();
    const r = pageAccess(s, 3, 2, 0);
    expect(r.evicted).toBe(1);
    expect(r.state.frames).toEqual([3, 2]);
  });
});

describe("TLB challenge", () => {
  it("TLB hit counts on a known trace", () => {
    const r = simulateTLB([1, 2, 1, 3, 1, 2], 2);
    expect(r.steps.map((s) => s.hit)).toEqual([false, false, true, false, true, false]);
  });
  it("hit rate grows with entries (LRU inclusion) and the minimum is 6", () => {
    let prev = -1;
    for (let e = 1; e <= 8; e++) {
      const h = tlbR1(e).hitRate;
      expect(h).toBeGreaterThanOrEqual(prev);
      prev = h;
    }
    expect(TLB_R1_MIN).toBe(6);
    expect(tlbR1(TLB_R1_MIN).hitRate).toBeGreaterThanOrEqual(TLB_R1_TARGET);
    expect(tlbR1(1).hitRate).toBeLessThan(TLB_R1_TARGET);
  });
  it("round 2: a mid-sized page is the smallest that reaches the target", () => {
    expect(tlbR2(TLB_R2_MIN).hitRate).toBeGreaterThanOrEqual(TLB_R2_TARGET);
    expect(tlbR2(TLB_PAGE_BITS[0]).hitRate).toBeLessThan(TLB_R2_TARGET);
    expect(TLB_R2_MIN).toBeGreaterThan(TLB_PAGE_BITS[0]);
    expect(TLB_R2_MIN).toBeLessThan(TLB_PAGE_BITS[TLB_PAGE_BITS.length - 1]);
  });
});

describe("protection challenge", () => {
  it("permission checks", () => {
    expect(checkAccess({ v: false, w: true, u: true }, "r", "kernel")).toBe("invalid");
    expect(checkAccess({ v: true, w: true, u: false }, "r", "user")).toBe("kernel");
    expect(checkAccess({ v: true, w: true, u: false }, "w", "kernel")).toBe("ok");
    expect(checkAccess({ v: true, w: false, u: true }, "w", "user")).toBe("readonly");
    expect(checkAccess({ v: true, w: false, u: true }, "r", "user")).toBe("ok");
  });
  it("wide-open tables let attacks through", () => {
    expect(protAllGood(allOpen())).toBe(false);
  });
  it("there is a safe setting, and the same VA maps to different frames in A and B", () => {
    const safe: PermTables = {
      A: [
        { v: true, w: false, u: true },
        { v: true, w: true, u: true },
        { v: false, w: false, u: false },
      ],
      B: [
        { v: true, w: false, u: true },
        { v: true, w: true, u: true },
        { v: true, w: true, u: false },
      ],
    };
    expect(protAllGood(safe)).toBe(true);
    const a = protOutcome(safe, PROT_ACCESSES[1]);
    const b = protOutcome(safe, PROT_ACCESSES[2]);
    expect(PROT_ACCESSES[1].va).toBe(PROT_ACCESSES[2].va);
    expect(a.pa).not.toBe(b.pa);
  });
  it("turning everything off blocks honest programs too", () => {
    const off: PermTables = { A: allOpen().A.map(() => ({ v: false, w: false, u: false })), B: allOpen().B.map(() => ({ v: false, w: false, u: false })) };
    expect(protAllGood(off)).toBe(false);
  });
});

describe("content contract", () => {
  it("exports both topics with fully written, widget-backed sections", () => {
    expect(content.map((c) => c.id)).toEqual(["memory", "vm"]);
    for (const c of content) {
      expect(c.sections.length).toBeGreaterThanOrEqual(3);
      expect(c.sections.length).toBeLessThanOrEqual(5);
      for (const s of c.sections) {
        for (const f of [s.title, s.simple, s.deeper]) {
          expect(f.en.length).toBeGreaterThan(3);
          expect((f.pt ?? "").length).toBeGreaterThan(3);
        }
        expect(s.widget).toBeTruthy();
        expect(c.widgets[s.widget!]).toBeTypeOf("function");
      }
    }
    const keys = content.flatMap((c) => Object.keys(c.widgets));
    expect(keys.every((k) => k.startsWith("mem-") || k.startsWith("vm-"))).toBe(true);
    expect(new Set(keys).size).toBe(keys.length);
  });
});
