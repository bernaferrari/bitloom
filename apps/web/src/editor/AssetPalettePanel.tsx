import type { ComponentDef } from "@signal-foundry/components";
import { createSignal, Show } from "solid-js";
import { Button } from "@signal-foundry/ui";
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
  browseAll?: boolean;
  onBrowseAllChange?: (all: boolean) => void;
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
  const [keyboardBrowsing, setKeyboardBrowsing] = createSignal(false);
  const focusItem = (index: number) => {
    setKeyboardBrowsing(true);
    props.onFocusChange(index);
    const item = props.flatItems[index];
    const group = props.groups.find((entry) =>
      entry.items.some((part) => part.typeId === item?.typeId),
    );
    if (group) props.onGroupCollapsedChange(group.id, false);
    queueMicrotask(() => {
      const tile = document.querySelector<HTMLButtonElement>(
        "[data-asset-palette] [data-focused=true]",
      );
      tile?.scrollIntoView?.({ block: "nearest" });
    });
  };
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
  const focusedCopy = () => {
    const item = props.flatItems[props.focusIndex] ?? props.flatItems[0];
    return item ? componentCopy(item.typeId, props.locale, item) : null;
  };

  return (
    <div class="flex min-h-0 flex-1 flex-col" data-asset-palette>
      <AssetPaletteSearch
        locale={props.locale}
        query={props.query}
        focusIndex={props.focusIndex}
        flatItems={props.flatItems}
        onQueryChange={props.onQueryChange}
        onFocusChange={focusItem}
        onChooseFocused={chooseFocused}
      />
      <Show when={props.onBrowseAllChange}>
        <div
          class="mx-2 mb-2 flex gap-1"
          role="group"
          aria-label={props.locale === "pt-BR" ? "Explorar peças" : "Browse parts"}
        >
          <Button
            variant={props.browseAll ? "ghost" : "secondary"}
            size="sm"
            class="min-h-11 flex-1"
            aria-pressed={!props.browseAll}
            onClick={() => props.onBrowseAllChange?.(false)}
          >
            {props.locale === "pt-BR" ? "Essenciais" : "Essentials"}
          </Button>
          <Button
            variant={props.browseAll ? "secondary" : "ghost"}
            size="sm"
            class="min-h-11 flex-1"
            aria-pressed={!!props.browseAll}
            onClick={() => props.onBrowseAllChange?.(true)}
          >
            {props.locale === "pt-BR" ? "Todas as peças" : "All parts"}
          </Button>
        </div>
      </Show>
      <p
        id="palette-action"
        class="mx-2 mb-1 rounded-md border border-border/70 bg-muted/35 px-2 py-1.5 text-xs leading-snug text-muted-foreground"
        data-palette-action
        aria-live="polite"
      >
        {action()}
      </p>
      <Show when={props.query.trim() || keyboardBrowsing() ? focusedCopy() : null}>
        {(copy) => (
          <div
            class="mx-2 mb-2 px-2 text-xs leading-snug"
            role="status"
            aria-live="polite"
            data-palette-focus-hint
          >
            <p class="font-medium text-foreground">
              {t("palette.keyboardChoice", props.locale).replace("{name}", copy().name)}
            </p>
            <p class="mt-0.5 text-muted-foreground">{copy().description}</p>
          </div>
        )}
      </Show>
      <div
        class={`cs-scroll min-h-0 flex-1 overflow-auto px-2 pb-3 ${props.iconOnly ? "cs-assets-icons" : ""}`}
      >
        <AssetPaletteGroups
          locale={props.locale}
          groups={props.groups}
          flatItems={props.flatItems}
          collapsedGroups={props.collapsedGroups}
          focusIndex={props.focusIndex}
          showFocus={keyboardBrowsing() || !!props.query.trim()}
          placeType={props.placeType}
          tool={props.tool}
          activeMission={props.activeMission}
          components={props.components}
          query={props.query}
          onGroupCollapsedChange={props.onGroupCollapsedChange}
          onChoose={props.onChoose}
          onClearSearch={() => props.onQueryChange("")}
          {...(props.onDrop ? { onDrop: props.onDrop } : {})}
        />
      </div>
    </div>
  );
}
