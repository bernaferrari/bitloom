import type { LocaleId } from "../lib/i18n";

export type MoreCommand =
  | "run"
  | "mission"
  | "debug"
  | "vhdl"
  | "verilog"
  | "blif"
  | "ai"
  | "blueprint"
  | "fold"
  | "achievements"
  | "settings"
  | "support"
  | "reset"
  | "checkpoint";

export function menuLocaleLabel(locale: LocaleId, en: string, pt: string): string {
  return locale === "pt-BR" ? pt : en;
}

export function commandButtonClass(danger?: boolean): string {
  return `cs-sel-ico inline-flex size-8 shrink-0 items-center justify-center rounded-[4px] text-[12px] font-semibold focus-visible:outline-2 focus-visible:outline-offset-1 ${
    danger
      ? "cs-sel-danger text-destructive hover:bg-destructive/10"
      : "text-muted-foreground hover:bg-hover hover:text-foreground"
  }`;
}

export function moreMenuItemClass(command: MoreCommand): string {
  return `flex w-full rounded-lg px-2.5 py-1.5 text-left text-[12px] hover:bg-accent ${command === "reset" ? "text-rose-200/90" : ""}`;
}

export function moreMenuFlag(command: MoreCommand, expected: MoreCommand): "" | undefined {
  return command === expected ? "" : undefined;
}

export const MORE_MENU_ITEMS = [
  ["run", "menu.runSim"],
  ["mission", "menu.mission"],
  ["debug", "menu.debugger"],
  ["vhdl", "menu.exportVhdl"],
  ["verilog", "menu.copyVerilog"],
  ["blif", "menu.copyBlif"],
  ["blueprint", "menu.saveBlueprint"],
  ["fold", "menu.foldModule"],
  ["achievements", "menu.achievements"],
  ["settings", "menu.settings"],
  ["support", "menu.supportFaq"],
  ["reset", "menu.resetProgress"],
  ["checkpoint", "menu.checkpoint"],
] as const satisfies ReadonlyArray<readonly [MoreCommand, string]>;

export function toolbarVisible(visible: boolean, position: unknown): boolean {
  return visible && !!position;
}

export function showGroupAlign(selectedCount: number): boolean {
  return selectedCount > 1;
}

export function showDistribute(selectedCount: number): boolean {
  return selectedCount > 2;
}

export function showAddJunction(selectedWireCount: number): boolean {
  return selectedWireCount === 1;
}
