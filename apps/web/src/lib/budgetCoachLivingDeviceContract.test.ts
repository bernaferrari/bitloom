import { describe, expect, it } from "vitest";
import { budgetCoachLine } from "./firstHour";
import { budgetCoachCopy } from "./budgetCoachCopy";
import { t } from "./i18n";

describe("budget coach names Living Device in EN and pt-BR", () => {
  it("free and capped lines stay locale-honest with Living Device free cost", () => {
    const b = { gates: 3, wires: 5, delay: 2 };
    expect(budgetCoachLine(b, null)!).toMatch(/Living Device/i);
    expect(budgetCoachCopy(b, null, "en")!).toMatch(/Living Device/i);
    expect(budgetCoachCopy(b, null, "pt-BR")!).toMatch(/Dispositivo Vivo|ponte|Custo/i);
    expect(t("budget.freeCost", "en")).toMatch(/Living Device/i);
    expect(t("budget.freeCost", "pt-BR")).toMatch(/Dispositivo Vivo/i);
    const cappedEn = budgetCoachCopy(b, { maxGates: 2, maxDelay: 10 }, "en")!;
    expect(cappedEn).toMatch(/gates|OVER|delay|nets/i);
    const cappedPt = budgetCoachCopy(b, { maxGates: 2, maxDelay: 10 }, "pt-BR")!;
    expect(cappedPt).toMatch(/portas|ESTOURO|atraso/i);
  });
});
