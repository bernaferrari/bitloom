import { describe, expect, it } from "vitest";
import {
  ADDR_LED,
  ADDR_RAM,
  ADDR_SCR,
  AMDAHL_ROUNDS,
  BUDGET,
  BUS_JOBS,
  COH_PROGRAM,
  DEVICES,
  DIV_BUDGET,
  GPU_BUDGET,
  GPU_LANES,
  GPU_LAYERS,
  GPU_TARGET,
  HS_MESSAGE,
  IRQ_ORDER,
  KEY_TIMES,
  LANE_OPTIONS,
  LED_TARGET,
  MAX_CORES,
  NET_N,
  NET_PRESETS,
  NET_ROUNDS,
  PICTURE,
  REWRITES,
  SCR_TARGET,
  SIMD_PALETTE,
  SIMD_ROUNDS,
  amdahl,
  amdahlMet,
  bisection,
  busReplay,
  cohApply,
  cohInit,
  content,
  divCycles,
  divUtilisation,
  edfGrants,
  firstWrongStep,
  fixedPriorityGrants,
  gpuCycles,
  gpuMet,
  gpuShade,
  hsDone,
  hsInit,
  hsReceive,
  hsSend,
  ioGoalMet,
  mmioInit,
  mmioStore,
  msiCorrect,
  netRoundMet,
  netStats,
  runShader,
  screenText,
  shaderMatches,
  simdCycles,
  simdMet,
  simulateInterrupts,
  simulatePolling,
  simulatePriorities,
  stripesPixel,
  warpTrace,
  type BusAct,
  type Coh,
  type Edge,
  type Form,
  type GpuPick,
  type Hs,
  type HsAction,
  type SimdOp,
} from "./parallel";

const perms = (a: number[]): number[][] => (a.length <= 1 ? [a] : a.flatMap((x, i) => perms([...a.slice(0, i), ...a.slice(i + 1)]).map((r) => [x, ...r])));

describe("content contract", () => {
  it("exports the three topics with unique, prefixed widget keys", () => {
    expect(content.map((c) => c.id)).toEqual(["io", "comm", "parallel"]);
    const keys = content.flatMap((c) => Object.keys(c.widgets));
    expect(new Set(keys).size).toBe(keys.length);
    for (const k of keys) expect(k).toMatch(/^(io|comm|par)-/);
  });
  it("every section is bilingual, 3–5 per topic, and points at a registered widget", () => {
    for (const c of content) {
      expect(c.sections.length).toBeGreaterThanOrEqual(3);
      expect(c.sections.length).toBeLessThanOrEqual(5);
      for (const s of c.sections) {
        for (const f of [s.title, s.simple, s.deeper]) {
          expect(f.en.length).toBeGreaterThan(3);
          expect((f.pt ?? "").length).toBeGreaterThan(3);
        }
        expect(c.widgets[s.widget!], `${c.id}/${s.id}`).toBeTypeOf("function");
      }
    }
  });
});

describe("io: polling vs interrupts", () => {
  it("no poll rate meets both goals, but interrupts do", () => {
    for (let p = 2; p <= 60; p++) expect(ioGoalMet(simulatePolling(p)), `period ${p}`).toBe(false);
    const irq = simulateInterrupts();
    expect(irq.lost).toEqual([]);
    expect(ioGoalMet(irq)).toBe(true);
  });
  it("shows the trade-off: fast polling catches every key, slow polling loses some", () => {
    const fast = simulatePolling(4);
    expect(fast.lost.length).toBe(0);
    expect(fast.useful).toBeLessThan(60);
    const slow = simulatePolling(40);
    expect(slow.lost.length).toBeGreaterThan(0);
    expect(slow.caught.length + slow.lost.length).toBe(KEY_TIMES.length);
    expect(slow.fate.length).toBe(KEY_TIMES.length);
  });
  it("the initial setting (poll every 40) does not auto-solve", () => {
    expect(ioGoalMet(simulatePolling(40))).toBe(false);
  });
});

describe("io: interrupt steps", () => {
  it("accepts only the canonical order", () => {
    expect(firstWrongStep([...IRQ_ORDER])).toBe(-1);
    expect(firstWrongStep(["raise", "jump", "savexp", "push", "read", "pop", "ret"])).toBe(1);
    expect(firstWrongStep([])).toBe(0);
  });
});

describe("io: memory-mapped I/O", () => {
  it("stores to device addresses drive LEDs and the screen; RAM does nothing visible", () => {
    let s = mmioInit();
    s = mmioStore(s, ADDR_RAM, 99);
    expect(s.leds).toBe(0);
    s = mmioStore(s, ADDR_LED, LED_TARGET);
    expect(s.leds).toBe(LED_TARGET);
    SCR_TARGET.split("").forEach((c, i) => (s = mmioStore(s, ADDR_SCR + i, c.charCodeAt(0))));
    expect(screenText(s)).toBe(SCR_TARGET);
  });
});

describe("io: priorities", () => {
  it("default order misses deadlines; deadline-monotonic order meets them all", () => {
    expect(simulatePriorities([0, 1, 2, 3]).misses).toBeGreaterThan(0);
    const dm = DEVICES.map((_, i) => i).sort((a, b) => DEVICES[a]!.deadline - DEVICES[b]!.deadline);
    expect(simulatePriorities(dm).misses).toBe(0);
    const ok = perms([0, 1, 2, 3]).filter((o) => simulatePriorities(o).misses === 0);
    expect(ok.length).toBeGreaterThan(0);
    expect(ok.length).toBeLessThan(24 / 4);
  });
});

describe("comm: bus arbitration", () => {
  it("EDF meets every deadline; fixed priority starves the disk", () => {
    expect(busReplay(edfGrants()).missed.some(Boolean)).toBe(false);
    const fixed = busReplay(fixedPriorityGrants());
    const starved = fixed.missed.map((m, i) => (m ? BUS_JOBS[i]!.dev : -1)).filter((d) => d >= 0);
    expect(new Set(starved)).toEqual(new Set([2]));
  });
});

describe("comm: topologies", () => {
  it("computes diameter and bisection for the classics", () => {
    const ring = netStats(NET_N, NET_PRESETS.ring);
    expect(ring.diameter).toBe(4);
    expect(ring.bisection).toBe(2);
    expect(netStats(NET_N, NET_PRESETS.xbar).diameter).toBe(1);
    expect(bisection(NET_N, NET_PRESETS.xbar)).toBe(16);
    expect(netStats(NET_N, NET_PRESETS.tree).bisection).toBe(1);
    expect(netStats(NET_N, []).diameter).toBe(Infinity);
  });
  it("both rounds are achievable and no preset beats round 2", () => {
    expect(netRoundMet(NET_ROUNDS[0]!, NET_PRESETS.ring)).toBe(true);
    const wagner: Edge[] = [...NET_PRESETS.ring, [0, 4], [1, 5], [2, 6], [3, 7]];
    expect(netRoundMet(NET_ROUNDS[1]!, wagner)).toBe(true);
    for (const k of Object.keys(NET_PRESETS) as (keyof typeof NET_PRESETS)[]) expect(netRoundMet(NET_ROUNDS[1]!, NET_PRESETS[k]), k).toBe(false);
    expect(netRoundMet(NET_ROUNDS[0]!, [])).toBe(false);
  });
});

describe("comm: handshake", () => {
  const drive = (actions: HsAction[]) => {
    let s: Hs = hsInit();
    const errs: string[] = [];
    for (const a of actions) {
      const r = hsSend(s, a);
      if (r.err) errs.push(r.err);
      s = r.s;
      for (let n = hsReceive(s); n; n = hsReceive(s)) {
        s = n;
        if (s.ack) break; // receiver waits for REQ↓ after acknowledging
      }
    }
    return { s, errs };
  };
  it("the correct four-phase sequence delivers the message", () => {
    const one: HsAction[] = ["data", "req1", "req0"];
    const { s, errs } = drive([...one, ...one, ...one]);
    expect(errs).toEqual([]);
    expect(s.received).toBe(HS_MESSAGE);
    expect(hsDone(s)).toBe(true);
  });
  it("protocol violations are caught", () => {
    expect(hsSend(hsInit(), "req1").err).toBe("reqNoData");
    let s = hsSend(hsInit(), "data").s;
    s = hsSend(s, "req1").s;
    expect(hsSend(s, "req0").err).toBe("dropTooEarly");
    expect(hsSend(s, "data").err).toBe("dataWhileBusy");
    s = hsReceive(s)!;
    s = hsSend(s, "req0").s;
    expect(hsSend(s, "req1").err).toBe("reqTooEarly");
    expect(hsDone(hsInit())).toBe(false);
  });
});

describe("parallel: Amdahl", () => {
  it("formula and ceiling", () => {
    expect(amdahl(0.9, 1)).toBeCloseTo(1);
    expect(amdahl(0.9, 9)).toBeCloseTo(5);
    expect(amdahl(0.9, 1e9)).toBeCloseTo(10, 3);
  });
  it("round 1 is solvable with cores alone; round 2 needs a rewrite", () => {
    expect(amdahlMet(0, 1, 0)).toBe(false);
    const r1 = Array.from({ length: MAX_CORES }, (_, i) => i + 1).filter((n) => amdahlMet(0, n, 0));
    expect(r1[0]).toBe(9);
    for (let n = 1; n <= MAX_CORES; n++) expect(amdahlMet(1, n, 0)).toBe(false);
    const ways = REWRITES.flatMap((_, l) => Array.from({ length: MAX_CORES }, (_, i) => [i + 1, l] as const)).filter(([n, l]) => amdahlMet(1, n, l));
    expect(ways.length).toBeGreaterThan(0);
    expect(AMDAHL_ROUNDS[1]!.target).toBeGreaterThan(1 / (1 - REWRITES[0]!.p));
    expect(BUDGET).toBeGreaterThan(0);
  });
});

describe("parallel: SIMD", () => {
  it("executes shaders per pixel", () => {
    const p = PICTURE[0]!;
    expect(runShader(["r", "g", "b", "div3"], p)).toBe(Math.floor((p[0] + p[1] + p[2]) / 3));
    expect(runShader(["r", "g", "b", "div3", "inv"], p)).toBe(255 - Math.floor((p[0] + p[1] + p[2]) / 3));
    expect(simdCycles(4, 16)).toBe(16);
    expect(simdCycles(4, 1)).toBe(256);
  });
  it("every round is achievable, but not with the reference program in round 3", () => {
    SIMD_ROUNDS.forEach((r, i) => {
      expect(simdMet(i, [], 16)).toBe(false);
      const any = allPrograms(5).some((prog) => LANE_OPTIONS.some((l) => simdMet(i, prog, l)));
      expect(any, `round ${i}`).toBe(true);
      if (i === 2) expect(simdMet(i, r.ref, 16)).toBe(false);
    });
    expect(simdMet(2, ["r", "g", "b", "th3"], 16)).toBe(true);
    expect(shaderMatches(["r", "g", "b", "th3"], SIMD_ROUNDS[2]!.ref)).toBe(true);
  });
});
function allPrograms(maxLen: number): SimdOp[][] {
  const out: SimdOp[][] = [];
  const rec = (p: SimdOp[]) => {
    if (p.length) out.push(p);
    if (p.length < maxLen) for (const op of SIMD_PALETTE) rec([...p, op]);
  };
  rec([]);
  return out;
}

describe("parallel: divergence", () => {
  it("only branch-for-uniform + select-for-divergent fits the budget", () => {
    const forms: Form[] = ["branch", "select"];
    const ok = forms.flatMap((a) => forms.map((b) => [a, b] as const)).filter(([a, b]) => divCycles(a, b) <= DIV_BUDGET);
    expect(ok).toEqual([["branch", "select"]]);
    expect(divCycles("branch", "branch")).toBeGreaterThan(DIV_BUDGET);
  });
  it("divergent branches mask lanes; select keeps all lanes busy", () => {
    const tr = warpTrace(0, "branch", "branch");
    expect(tr.some((c) => c.mask.filter(Boolean).length === 4)).toBe(true);
    expect(divUtilisation("select", "select")).toBe(1);
    expect(divUtilisation("branch", "branch")).toBeLessThan(1);
    expect(stripesPixel(1, 0)).not.toEqual(stripesPixel(0, 0));
  });
});

describe("parallel: MSI coherence", () => {
  it("textbook MSI choices run the whole program with every read correct", () => {
    let s: Coh = cohInit();
    for (const op of COH_PROGRAM) {
      const r = cohApply(s, op, msiCorrect(s, op));
      expect(r.err).toBeUndefined();
      s = r.s;
    }
    expect(s.st).toEqual(["S", "S"]);
    expect(s.mem).toBe(9);
  });
  it("writing without invalidating leaves a stale copy that a later read exposes", () => {
    let s = cohInit();
    const acts: BusAct[] = ["busrd", "busrd", "hit"];
    COH_PROGRAM.slice(0, 3).forEach((op, i) => (s = cohApply(s, op, acts[i]!).s));
    const r = cohApply(s, COH_PROGRAM[3]!, "hit");
    expect(r.err).toBe("stale");
    expect(r.readValue).toBe(5);
  });
  it("hitting on an Invalid line is refused", () => {
    expect(cohApply(cohInit(), COH_PROGRAM[0]!, "hit").err).toBe("nocopy");
  });
  it("a Modified line is written back when the other core reads it", () => {
    let s = cohInit();
    for (const op of COH_PROGRAM.slice(0, 3)) s = cohApply(s, op, msiCorrect(s, op)).s;
    expect(s.st).toEqual(["M", "I"]);
    const r = cohApply(s, COH_PROGRAM[3]!, "busrd");
    expect(r.flushed).toBe(0);
    expect(r.s.mem).toBe(7);
    expect(r.readValue).toBe(7);
  });
});

describe("parallel: the GPU finale", () => {
  it("the target is reachable and the starting state is not", () => {
    expect(gpuMet({ bg: 0, shape: 0, fx: 0 }, 1)).toBe(false);
    expect(GPU_LANES.some((l) => gpuMet(GPU_TARGET, l))).toBe(true);
    expect(gpuMet(GPU_TARGET, 1)).toBe(false);
    expect(gpuCycles(GPU_TARGET, 64)).toBeLessThanOrEqual(GPU_BUDGET);
  });
  it("every layer combination renders a distinct picture from the target", () => {
    const picks: GpuPick[] = [];
    for (let bg = 0; bg < GPU_LAYERS.bg.length; bg++) for (let shape = 0; shape < GPU_LAYERS.shape.length; shape++) for (let fx = 0; fx < GPU_LAYERS.fx.length; fx++) picks.push({ bg, shape, fx });
    const sig = (p: GpuPick) => Array.from({ length: 32 * 32 }, (_, i) => gpuShade(p, i % 32, Math.floor(i / 32)).join(",")).join("|");
    const target = sig(GPU_TARGET);
    for (const p of picks) if (!(p.bg === GPU_TARGET.bg && p.shape === GPU_TARGET.shape && p.fx === GPU_TARGET.fx)) expect(sig(p)).not.toBe(target);
  });
});
