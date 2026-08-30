import { uiText as t, type LocaleId } from "../lib/i18n";

export const DESIGN_RAIL_TAB_KEYS = [
  ["mission", "tab.quest"],
  ["props", "tab.design"],
  ["code", "tab.code"],
  ["debug", "tab.why"],
  ["arch", "tab.arch"],
  ["research", "tab.tree"],
  ["share", "tab.share"],
] as const;

export type DesignRailTab = (typeof DESIGN_RAIL_TAB_KEYS)[number][0];

export type DesignRailTabItem = Readonly<{
  id: DesignRailTab;
  label: string;
}>;

/**
 * The rail's order and visibility are product policy, not JSX concerns.
 * Keeping the key list here gives the tab bar and keyboard tests one source
 * of truth while leaving panel state and commands in the editor owner.
 */
export function buildDesignRailTabs(
  locale: LocaleId,
  whyEnabled: boolean,
): readonly DesignRailTabItem[] {
  return DESIGN_RAIL_TAB_KEYS.filter(([id]) => id !== "debug" || whyEnabled).map(([id, key]) => ({
    id,
    label: t(key, locale),
  }));
}

export function clampDesignRailTab(active: DesignRailTab, whyEnabled: boolean): DesignRailTab {
  return active === "debug" && !whyEnabled ? "mission" : active;
}
