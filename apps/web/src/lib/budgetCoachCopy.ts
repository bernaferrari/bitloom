import type { LocaleId } from "./i18n";
import { t } from "./i18n";
import { budgetCoachLine, budgetCoachLineParts } from "./firstHour";

/** Localized budget coach line for Mission HUD. Falls back to EN builder. */
export function budgetCoachCopy(
  budget: { gates: number; wires: number; delay: number },
  limits: { maxGates?: number; maxArea?: number; maxDelay?: number } | null | undefined,
  locale: LocaleId,
): string | null {
  if (locale === "en") return budgetCoachLine(budget, limits);
  const p = budgetCoachLineParts(budget, limits);
  if (p.kind === "free") {
    return t("budget.freeCost", locale)
      .replace("{g}", String(p.gates))
      .replace("{w}", String(p.wires))
      .replace("{d}", String(p.delay));
  }
  const over = t("budget.over", locale);
  const parts: string[] = [];
  if (p.maxGates != null) {
    parts.push(
      t("budget.gates", locale)
        .replace("{g}", String(p.gates))
        .replace("{max}", String(p.maxGates))
        .replace("{over}", p.gatesOver ? over : ""),
    );
  }
  if (p.maxDelay != null) {
    parts.push(
      t("budget.delay", locale)
        .replace("{d}", String(p.delay))
        .replace("{max}", String(p.maxDelay))
        .replace("{over}", p.delayOver ? over : ""),
    );
  }
  if (p.maxArea != null) {
    parts.push(t("budget.area", locale).replace("{max}", String(p.maxArea)));
  }
  parts.push(t("budget.nets", locale).replace("{w}", String(p.wires)));
  return parts.join(" · ");
}
