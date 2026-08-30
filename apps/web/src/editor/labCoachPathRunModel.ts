import { uiText as t, type LocaleId } from "../lib/i18n";

export function toggleBit01(v: 0 | 1): 0 | 1 {
  return v ? 0 : 1;
}

export function nandMatchLabel(match: boolean, locale: LocaleId): string {
  return match ? t("coach.nand.dmOk", locale) : t("coach.nand.mismatch", locale);
}

export function runModeLabel(mode: string, locale: LocaleId): string {
  return mode === "pipe5" ? t("coach.runModePipe5", locale) : t("coach.runModeSingle", locale);
}

export function expectPassLabel(ok: boolean): "PASS" | "FAIL" {
  return ok ? "PASS" : "FAIL";
}

export function suFlagLabel(ok: boolean, locale: LocaleId): string {
  return ok ? t("coach.ok", locale) : t("coach.fail", locale);
}

export function suFlagsLine(setupOk: boolean, holdOk: boolean, locale: LocaleId): string {
  return `su=${suFlagLabel(setupOk, locale)} · h=${suFlagLabel(holdOk, locale)}`;
}

export function synRevealLabel(revealed: boolean, locale: LocaleId): string {
  return revealed ? t("coach.hideModel", locale) : t("coach.revealModel", locale);
}

export function synRevealStatus(revealed: boolean, locale: LocaleId): string {
  return revealed ? t("coach.modelShown", locale) : t("coach.hideModelStatus", locale);
}

export function counterMask(width: number): number {
  return (1 << width) - 1;
}

export function counterNext(q: number, width: number): number {
  return (q + 1) & counterMask(width);
}

export function hexNibble(n: number): string {
  return n.toString(16);
}

export function rippleNextA(v: number): number {
  return (v + 1) & 15;
}

export function rippleNextB(v: number): number {
  return (v + 3) & 15;
}

export function dpBlockOn(active: readonly string[], block: string): boolean {
  return active.includes(block);
}

export const DP_BLOCKS = ["PC", "IMEM", "RF", "ALU", "DMEM", "NPC"] as const;
