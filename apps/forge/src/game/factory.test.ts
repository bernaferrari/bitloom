import { beforeEach, describe, expect, it } from "vitest";
import { ORDERS, readHub, writeHub } from "./hub";
import { UPGRADES, boost, buyUpgrade, endlessOrder, extraLanes, mysteryTable, produce, readFactory, recordLine, resetFactory, speedFactor, stock, upgradeState } from "./factory";

function give(p: Record<string, number>, completed: string[]) {
  writeHub({ completed, delivered: p, total: Object.values(p).reduce((a, b) => a + b, 0) });
}

describe("factory economy", () => {
  beforeEach(() => {
    resetFactory();
    writeHub({ completed: [], delivered: {}, total: 0 });
  });

  it("finished lines keep producing in the background", () => {
    give({ xor: 10 }, ["xor"]);
    recordLine("xor", 8);
    // idle lines run at a quarter of their measured rate
    expect(produce(3)).toEqual({ xor: 6 });
    expect(stock("xor")).toBe(16);
    // fractions carry over instead of being lost
    recordLine("xor", 10);
    produce(0.2);
    produce(0.2);
    expect(stock("xor")).toBe(17);
  });

  it("a slower re-tool never lowers a line's rate", () => {
    recordLine("and", 4);
    expect(recordLine("and", 3)).toBe(false);
    expect(readFactory().lines.and).toBe(4);
  });

  it("upgrades cost products you already make, and spend them", () => {
    const u = UPGRADES.find((x) => x.id === "up-speed1")!;
    expect(upgradeState(u)).toBe("locked");
    give({ invert: 10, and: 100 }, ["invert", "and"]);
    expect(upgradeState(u)).toBe("short");
    give({ invert: 100, and: 150 }, ["invert", "and"]);
    expect(upgradeState(u)).toBe("ready");
    expect(buyUpgrade("up-speed1")).toBe(true);
    expect(stock("invert")).toBe(10);
    expect(stock("and")).toBe(0);
    expect(speedFactor()).toBeLessThan(1);
    expect(buyUpgrade("up-speed1")).toBe(false);
  });

  it("chained upgrades need the previous one", () => {
    give({ full: 9999, add4: 9999, invert: 9999, and: 9999 }, ["full", "add4", "invert", "and"]);
    expect(upgradeState(UPGRADES.find((x) => x.id === "up-speed2")!)).toBe("locked");
    buyUpgrade("up-speed1");
    expect(buyUpgrade("up-speed2")).toBe(true);
  });

  it("lane and boost upgrades scale", () => {
    give({ xor: 9999, or: 9999, mux: 9999, half: 9999 }, ["xor", "or", "mux", "half"]);
    expect(extraLanes()).toBe(0);
    buyUpgrade("up-lanes1");
    buyUpgrade("up-boost1");
    expect(extraLanes()).toBe(2);
    expect(boost()).toBe(0.5);
  });

  it("every upgrade is paid in real hub products", () => {
    const ids = new Set(ORDERS.map((o) => o.id));
    for (const u of UPGRADES) for (const p of Object.keys(u.cost)) expect(ids.has(p), `${u.id}:${p}`).toBe(true);
  });
});

describe("endless orders", () => {
  it("are deterministic, non-trivial and grow", () => {
    for (let l = 1; l <= 20; l++) {
      const a = endlessOrder(l);
      const b = endlessOrder(l);
      expect(a.symbol).toBe(b.symbol);
      expect(a.amount).toBeGreaterThan(endlessOrder(Math.max(1, l - 1)).amount - 1);
      const outs = new Set<number>();
      for (let k = 0; k < 256; k++) {
        const ins = a.inputs.map((io, i) => (k >> (i * io.bits)) & ((1 << io.bits) - 1));
        const y = a.fn(ins, k)[0]!;
        expect(y).toBeGreaterThanOrEqual(0);
        expect(y).toBeLessThan(1 << a.outputs[0]!.bits);
        outs.add(y);
      }
      expect(outs.size, a.symbol).toBeGreaterThan(1);
    }
  });
  it("mystery orders expose their truth table as a puzzle", () => {
    const m = mysteryTable(endlessOrder(2))!;
    expect(m).toHaveLength(8);
    expect(m.some((x) => x) && m.some((x) => !x)).toBe(true);
    expect(mysteryTable(ORDERS[0]!)).toBeNull();
  });
});

void readHub;

describe("tiny CPU order", () => {
  it("programs exercise every instruction and both branch outcomes", async () => {
    const { orderById, execTiny } = await import("./hub");
    const o = orderById("cpu")!;
    const seen = new Set<number>();
    let taken = 0;
    let fallthrough = 0;
    let st: number[] = [];
    for (let s = 0; s < 400; s++) {
      const [op, imm] = o.feed!(st, s);
      if (op === 3) {
        if ((st[1] ?? 0) !== 0) taken++;
        else fallthrough++;
      }
      seen.add(op!);
      const [next] = o.stream!(st, [op!, imm!, s === 0 ? 1 : 0]);
      st = next;
    }
    expect([...seen].sort()).toEqual([0, 1, 2, 3]);
    expect(taken).toBeGreaterThan(5);
    expect(fallthrough).toBeGreaterThan(2);
    // a CPU that treats BNZ as JMP would be caught
    expect(execTiny([3, 0], 3, 9)).toEqual([4, 0]);
    expect(execTiny([3, 2], 3, 9)).toEqual([9, 2]);
  });
});
