import { describe, expect, it } from "vitest";
import {
  clearFanfarePlan,
  isUnderBudgetClear,
  playClearFanfare,
  clearFanfareLabel,
  clearProgressNote,
} from "./clearFanfare";

describe("clear fanfare juice", () => {
  it("plans multi-note clear and richer perfect arpeggio", () => {
    const base = clearFanfarePlan({});
    expect(base.freqs.length).toBeGreaterThanOrEqual(3);
    expect(base.kind).toBe("clear");
    const perfect = clearFanfarePlan({ underBudget: true });
    expect(perfect.freqs.length).toBeGreaterThan(base.freqs.length);
    expect(perfect.kind).toBe("perfect");
  });

  it("under-budget only when mission constrains cost", () => {
    expect(isUnderBudgetClear(undefined, { gates: 1, wires: 1, delay: 1 })).toBe(false);
    expect(isUnderBudgetClear({ maxGates: 4 }, { gates: 3, wires: 2, delay: 1 })).toBe(true);
    expect(isUnderBudgetClear({ maxGates: 2 }, { gates: 3, wires: 1, delay: 1 })).toBe(false);
  });

  it("playClearFanfare respects mute and still returns a plan", () => {
    const plan = playClearFanfare({ muted: true, underBudget: true });
    expect(plan.freqs.length).toBeGreaterThanOrEqual(3);
    expect(clearFanfareLabel("perfect", "en")).toMatch(/budget/i);
    expect(clearFanfareLabel("perfect", "pt-BR")).toMatch(/Orçamento|perfeito/i);
  });

  it("progress note reports cumulative clears, never a streak", () => {
    expect(clearProgressNote(1, "en")).toBe("1 mission cleared");
    expect(clearProgressNote(4, "en")).toBe("4 missions cleared");
    expect(clearProgressNote(1, "pt-BR")).toBe("1 missão concluída");
    expect(clearProgressNote(4, "pt-BR")).toBe("4 missões concluídas");
  });
});
