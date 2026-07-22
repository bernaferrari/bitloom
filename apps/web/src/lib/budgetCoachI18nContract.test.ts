import { describe, expect, it } from "vitest";
import { budgetCoachLine } from "./firstHour";
import { budgetCoachCopy } from "./budgetCoachCopy";
import { t } from "./i18n";

describe("budget coach i18n", () => {
  it("localizes free and capped budget lines", () => {
    const b = { gates: 3, wires: 5, delay: 2 };
    const en = budgetCoachLine(b, null)!;
    const pt = budgetCoachCopy(b, null, "pt-BR")!;
    expect(pt).not.toBe(en);
    expect(pt).toMatch(/ponte|Custo|g/i);
    const capped = budgetCoachCopy(b, { maxGates: 2, maxDelay: 10 }, "pt-BR")!;
    expect(capped).toMatch(/portas|ESTOURO|atraso/i);
    expect(t("budget.over", "pt-BR")).toMatch(/ESTOURO/);
  });
});
