import type { ComponentDef } from "@signal-foundry/components";
import { componentCopy } from "../lib/componentCopy";
import { uiText as t } from "../lib/i18n";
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
  components: readonly { typeId: string }[];
  onQueryChange: (query: string) => void;
  onFocusChange: (index: number) => void;
  onGroupCollapsedChange: (groupId: string, collapsed: boolean) => void;
  onChoose: (item: ComponentDef) => void;
  onDrop?: (
    item: ComponentDef,
    point: { clientX: number; clientY: number; pointerType: string },
  ) => boolean;
};

export function AssetPalettePanel(props: AssetPalettePanelProps) {
  const chooseFocused = () => {
    const item = props.flatItems[props.focusIndex] ?? props.flatItems[0];
    if (item) props.onChoose(item);
  };
  const activePartName = () =>
    componentCopy(props.placeType, props.locale, { name: props.placeType.replace(/^C-/, "") })
      .name || props.placeType.replace(/^C-/, "");
  const action = () =>
    props.tool === "place"
      ? t("palette.placeAction", props.locale).replace("{name}", activePartName())
      : t("palette.chooseAction", props.locale);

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
      <p
        id="palette-action"
        class="mx-2 mb-1 rounded-md border border-border/70 bg-muted/35 px-2 py-1.5 text-[12px] leading-snug text-muted-foreground"
        data-palette-action
        aria-live="polite"
      >
        {action()}
      </p>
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
          {...(props.onDrop ? { onDrop: props.onDrop } : {})}
        />
      </div>
    </div>
  );
}
