import type { DesignRailTab } from "./designRailModel";

export function resolveVisibleRailTab(active: DesignRailTab, tabs: readonly { id: DesignRailTab }[], hiddenTabs: readonly DesignRailTab[] = []): DesignRailTab {
  if (!hiddenTabs.includes(active)) return active;
  return tabs.find((tab) => !hiddenTabs.includes(tab.id))?.id ?? active;
}
