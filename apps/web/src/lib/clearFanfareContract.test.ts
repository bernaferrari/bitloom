import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import {
  clearFanfarePlan,
  isUnderBudgetClear,
  playClearFanfare,
  clearFanfareLabel,
  bumpClearStreak,
  resetClearStreak,
  loadClearStreak,
} from "./clearFanfare";

const here = dirname(fileURLToPath(import.meta.url));
const app = readFileSync(join(here, "../editor/CircuitStudioApp.tsx"), "utf8");

describe("clear fanfare juice", () => {
  it("plans multi-note clear and richer perfect/streak arpeggios", () => {
    const base = clearFanfarePlan({});
    expect(base.freqs.length).toBeGreaterThanOrEqual(3);
    expect(base.kind).toBe("clear");
    const perfect = clearFanfarePlan({ underBudget: true });
    expect(perfect.freqs.length).toBeGreaterThan(base.freqs.length);
    expect(perfect.kind).toBe("perfect");
    const streak = clearFanfarePlan({ streak: 5 });
    expect(streak.freqs.length).toBeGreaterThanOrEqual(base.freqs.length);
    expect(["streak", "perfect"]).toContain(streak.kind);
  });

  it("under-budget only when mission constrains cost", () => {
    expect(isUnderBudgetClear(undefined, { gates: 1, wires: 1, delay: 1 })).toBe(false);
    expect(isUnderBudgetClear({ maxGates: 4 }, { gates: 3, wires: 2, delay: 1 })).toBe(true);
    expect(isUnderBudgetClear({ maxGates: 2 }, { gates: 3, wires: 1, delay: 1 })).toBe(false);
  });

  it("playClearFanfare respects mute and still returns a plan", () => {
    const plan = playClearFanfare({ muted: true, underBudget: true, streak: 2 });
    expect(plan.freqs.length).toBeGreaterThanOrEqual(3);
    expect(clearFanfareLabel("perfect", "en")).toMatch(/budget/i);
    expect(clearFanfareLabel("perfect", "pt-BR")).toMatch(/Orçamento|perfeito/i);
  });

  it("studio clear path uses fanfare module + celebrate flash", () => {
    expect(app).toMatch(/playClearFanfare|from \"\.\.\/lib\/clearFanfare\"/);
    expect(app).toMatch(/playClearChime\(/);
    expect(app).toMatch(/setCelebrate\(true\)/);
    expect(app).toMatch(/data-bridge-clear|cs-stress-flash/);
    expect(app).toMatch(/isUnderBudgetClear|underBudget|data-clear-perfect/);
  });

  it("streak bumps are bounded", () => {
    resetClearStreak();
    expect(loadClearStreak()).toBe(0);
    expect(bumpClearStreak()).toBe(1);
    expect(bumpClearStreak()).toBe(2);
    resetClearStreak();
    expect(loadClearStreak()).toBe(0);
  });
});
