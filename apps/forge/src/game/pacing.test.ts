import { describe, expect, it } from "vitest";
import { LIBRARY } from "../model/library";
import type { Project } from "../model/types";
import { ORDERS, lanesFor } from "./hub";
import { tickMs } from "./hubsim";
import { blueprintCost, blueprintFor } from "./blueprints";
import { UPGRADES } from "./factory";

/**
 * Self-playtest: a player who builds each order's par design and replicates it across every
 * lane. How long does each order take, and can the background lines pay for upgrades in time?
 * Prints the pacing table so difficulty can be tuned by eye.
 */
const all = new Set(Object.keys(LIBRARY));
const empty: Project = { id: "p", name: "p", main: "m", circuits: { m: { id: "m", name: "m", parts: [], wires: [], notes: [] } }, updatedAt: 0 };

function pace() {
  return ORDERS.map((o, i) => {
    const bp = blueprintFor(o, empty, all)!;
    const { critical } = blueprintCost(bp, o, empty);
    const lanes = lanesFor(i);
    // clocked stream orders feed one item per lane per tick; warm-up is a few ticks
    const rate = (lanes * 1000) / tickMs(critical);
    const seconds = o.amount / rate + 1;
    return { id: o.id, lanes, critical, rate, seconds, minRate: o.minRate ?? 0 };
  });
}

describe("pacing (self-playtest)", () => {
  const rows = pace();
  it("prints the pacing table", () => {
    if (process.env.PACING) process.stderr.write(rows.map((r) => `${r.id.padEnd(7)} lanes ${r.lanes}  crit ${r.critical}  ${r.rate.toFixed(1)}/s  ${r.seconds.toFixed(0)}s${r.minRate ? `  rush ${r.minRate}` : ""}`).join("\n") + "\n");
  });

  it("every order is a satisfying run: not instant, never a slog", () => {
    // the first few orders are the tutorial and meant to be quick
    for (const r of rows.slice(4)) {
      // a frame is one screen of pixels — quick by design
      if (r.id !== "frame") expect(r.seconds, `${r.id} too quick`).toBeGreaterThan(8);
      expect(r.seconds, `${r.id} too slow`).toBeLessThan(150);
    }
  });

  it("rush orders are reachable with the par design and full lanes", () => {
    for (const r of rows) if (r.minRate) expect(r.rate, r.id).toBeGreaterThanOrEqual(r.minRate);
  });

  it("each upgrade is affordable within ~5 minutes of background production from its lines", () => {
    const rate = Object.fromEntries(rows.map((r) => [r.id, r.rate * 0.25]));
    for (const u of UPGRADES) {
      for (const [p, n] of Object.entries(u.cost)) {
        // what you made while finishing the order, plus quarter-speed idle production
        const made = ORDERS.find((o) => o.id === p)!.amount;
        const wait = Math.max(0, n - made) / rate[p]!;
        expect(wait, `${u.id} needs ${n} ${p}`).toBeLessThan(300);
      }
    }
  });
});
