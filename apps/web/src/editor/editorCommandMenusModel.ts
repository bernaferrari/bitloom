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

export type SelectionCommandVariant = "neutral" | "primary" | "chip" | "danger";

export function commandButtonClass(variant: SelectionCommandVariant = "neutral"): string {
  return `cs-sel-action is-${variant}${variant === "danger" ? " cs-sel-danger" : ""}`;
}

export type SelectionToolbarAnchor = Readonly<{
  left: string;
  top: string;
  placement: "above" | "below";
}>;

/**
 * Keep contextual actions beside the selected geometry without covering its
 * pins. Above is the stable default; near the top edge the surface moves below
 * the selection instead of being clamped back over it.
 */
export function selectionToolbarAnchor(
  input: Readonly<{
    bounds: Readonly<{ left: number; top: number; right: number; bottom: number }>;
    viewport: Readonly<{ width: number; height: number }>;
  }>,
): SelectionToolbarAnchor {
  const edge = 12;
  const toolbarHalfWidth = Math.min(178, Math.max(0, input.viewport.width / 2 - edge));
  const center = (input.bounds.left + input.bounds.right) / 2;
  const left = Math.max(
    edge + toolbarHalfWidth,
    Math.min(input.viewport.width - edge - toolbarHalfWidth, center),
  );
  const spaceAbove = input.bounds.top - edge;
  const spaceBelow = input.viewport.height - input.bounds.bottom - edge;
  const placement = spaceAbove >= 54 || spaceAbove >= spaceBelow ? "above" : "below";
  return {
    left: `${left}px`,
    top: `${placement === "above" ? input.bounds.top : input.bounds.bottom}px`,
    placement,
  };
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
