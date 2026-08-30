import { uiText as t, type LocaleId } from "../lib/i18n";

export function recoveryCompletedSet(
  stored: readonly string[],
  live: readonly string[],
): Set<string> {
  return new Set([...stored.map(String), ...live.map(String)]);
}

export function postBossKickerForStage(
  stage: "core" | "first" | "timing" | "register" | number,
  locale: LocaleId,
): string {
  if (stage === "core") return "Core lab";
  if (stage === "first") return t("coach.firstHour", locale);
  if (stage === "timing") return "Timing";
  if (stage === "register") return "Register";
  return t("coach.stageN", locale).replace("{n}", String(stage));
}

export function stuckWhyAvailable(
  lastSig: string | undefined,
  failOutputsLen: number | undefined,
  lastFailureHasOutputs: boolean,
): boolean {
  return lastSig === "oscillation" || !!(failOutputsLen || lastFailureHasOutputs);
}

export function keyboardTipVisible(opts: {
  keyboardTip: boolean;
  gamepadConnected: boolean;
  pausedStudio: boolean;
  celebrate: boolean;
  clearedToast: boolean;
  primaryAssembleCoach: boolean;
}): boolean {
  return (
    opts.keyboardTip &&
    !opts.gamepadConnected &&
    !opts.pausedStudio &&
    !opts.celebrate &&
    !opts.clearedToast &&
    !opts.primaryAssembleCoach
  );
}

export function controllerTipVisible(
  gamepadConnected: boolean,
  controllerTip: boolean,
  pausedStudio: boolean,
): boolean {
  return gamepadConnected && controllerTip && !pausedStudio;
}

export function gamepadHintVisible(
  gamepadConnected: boolean,
  deckMode: boolean,
  pausedStudio: boolean,
): boolean {
  return (gamepadConnected || deckMode) && !pausedStudio;
}
