import type { CanvasMetricsHudProps } from "./CanvasMetricsHud";
import { uiText as t } from "../lib/i18n";

/** Visible status must never describe passing vectors as a completed build. */
export function canvasStatus(props: CanvasMetricsHudProps) {
  const { budget, limits, check, locale } = props;
  const over =
    check?.budgetFail ||
    (limits?.maxGates != null && budget.gates > limits.maxGates) ||
    (limits?.maxArea != null && budget.area > limits.maxArea) ||
    (limits?.maxDelay != null && budget.delay > limits.maxDelay);
  if (check?.completionBlocked)
    return {
      tone: "warning",
      label: t("hud.buildRequired", locale),
      hint: t(
        check.completionBlocked === "hierarchy" ? "hud.nextHierarchy" : "hud.nextCmos",
        locale,
      ),
    };
  if (over)
    return {
      tone: "warning",
      label: t("hud.overBudget", locale),
      hint: t("hud.nextBudget", locale),
    };
  if (check?.ok)
    return { tone: "success", label: t("hud.passed", locale), hint: t("hud.nextPassed", locale) };
  if (check)
    return {
      tone: "error",
      label: t("hud.checkFailed", locale),
      hint: t("hud.nextFailed", locale)
        .replace("{passed}", String(check.passed))
        .replace("{total}", String(check.total)),
    };
  if (!props.empty && props.evaluationAvailable === false)
    return {
      tone: "neutral",
      label: t("hud.freeBuild", locale),
      hint: t("hud.nextFreeBuild", locale),
    };
  return {
    tone: "neutral",
    label: t(props.empty ? "hud.empty" : "hud.untested", locale),
    hint: t(props.empty ? "hud.nextEmpty" : "hud.nextTest", locale),
  };
}
