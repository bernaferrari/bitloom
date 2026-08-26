import type { ComponentDef } from "@signal-foundry/components";
import type { LocaleId } from "../lib/i18n";
import type { Mission } from "../lib/missions";
import { AssetPaletteGroups, type PaletteGroup } from "./AssetPaletteGroups";
import { AssetPaletteSearch } from "./AssetPaletteSearch";

export type { PaletteGroup };

type AssetPalettePanelProps = {
  locale: LocaleId;
  query: string;
  focusIndex: number;
  groups: readonly PaletteGroup[];
  flatItems: readonly ComponentDef[];
  collapsedGroups: Readonly<Record<string, boolean>>;
  iconOnly: boolean;
  placeType: string;
  tool: string;
  activeMission: Mission | null;
  components: { typeId: string }[];
  onQueryChange: (query: string) => void;
  onFocusChange: (index: number) => void;
  onGroupCollapsedChange: (groupId: string, collapsed: boolean) => void;
  onChoose: (item: ComponentDef) => void;
};

export function AssetPalettePanel(props: AssetPalettePanelProps) {
  const chooseFocused = () => {
    const item = props.flatItems[props.focusIndex] ?? props.flatItems[0];
    if (item) props.onChoose(item);
  };

  return (
    <div class="flex min-h-0 flex-1 flex-col" data-asset-palette>
      <AssetPaletteSearch
        locale={props.locale}
        query={props.query}
        focusIndex={props.focusIndex}
        flatItems={props.flatItems}
        onQueryChange={props.onQueryChange}
        onFocusChange={props.onFocusChange}
        onChooseFocused={chooseFocused}
      />
      <div
        class={`cs-scroll min-h-0 flex-1 overflow-auto px-2 pb-3 ${props.iconOnly ? "cs-assets-icons" : ""}`}
      >
        <AssetPaletteGroups
          locale={props.locale}
          groups={props.groups}
          flatItems={props.flatItems}
          collapsedGroups={props.collapsedGroups}
          focusIndex={props.focusIndex}
          placeType={props.placeType}
          tool={props.tool}
          activeMission={props.activeMission}
          components={props.components}
          query={props.query}
          onGroupCollapsedChange={props.onGroupCollapsedChange}
          onChoose={props.onChoose}
        />
      </div>
    </div>
  );
}
