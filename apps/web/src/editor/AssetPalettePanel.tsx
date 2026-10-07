import type { ComponentDef } from "@signal-foundry/components";
import { createEffect, createSignal, createUniqueId, Show } from "solid-js";
import { componentCopy } from "../lib/componentCopy";
import { uiText as t } from "../lib/i18n";
import type { LocaleId } from "../lib/i18n";
import type { Mission } from "../lib/missions";
import { AssetPaletteGroups, type PaletteGroup } from "./AssetPaletteGroups";
import { AssetPaletteSearch } from "./AssetPaletteSearch";
import { palettePartSummary } from "./palettePartSummary";
import { SavedPatternsPanel, type SavedPatternsPorts } from "./SavedPatternsPanel";
import { savedPatternCopy } from "./savedPatternCopy";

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
  savedPatterns?: SavedPatternsPorts;
};

export function AssetPalettePanel(props: AssetPalettePanelProps) {
  let palette!: HTMLDivElement;
  const actionId = createUniqueId();
  const descriptionId = createUniqueId();
  const [keyboardBrowsing, setKeyboardBrowsing] = createSignal(false);
  const [focusedType, setFocusedType] = createSignal<string | null>(null);
  const [savedMode, setSavedMode] = createSignal(false);
  let previousQuery = props.query;
  const focusItem = (index: number, moveFocus = false) => {
    const item = props.flatItems[index];
    if (!item) return;
    setKeyboardBrowsing(true);
    setFocusedType(item.typeId);
    props.onFocusChange(index);
    const group = props.groups.find((entry) =>
      entry.items.some((part) => part.typeId === item.typeId),
    );
    if (group && !props.query.trim()) props.onGroupCollapsedChange(group.id, false);
    queueMicrotask(() => {
      if (!palette.isConnected || focusedType() !== item.typeId) return;
      const tile = [...palette.querySelectorAll<HTMLButtonElement>("[data-place-id]")].find(
        (button) => button.dataset.placeId === item.typeId,
      );
      if (moveFocus) tile?.focus({ preventScroll: true });
      tile?.scrollIntoView?.({ block: "nearest" });
    });
  };
  createEffect(() => {
    const query = props.query;
    const items = props.flatItems;
    if (query !== previousQuery) {
      previousQuery = query;
      setKeyboardBrowsing(false);
      setFocusedType(null);
      return;
    }
    const typeId = focusedType();
    if (!typeId) return;
    const index = items.findIndex((item) => item.typeId === typeId);
    if (index < 0) {
      setFocusedType(null);
      setKeyboardBrowsing(false);
    } else if (index !== props.focusIndex) props.onFocusChange(index);
  });
  const clearSearch = () => {
    setKeyboardBrowsing(false);
    setFocusedType(null);
    props.onQueryChange("");
    palette
      .querySelector<HTMLInputElement>("[data-palette-search]")
      ?.focus({ preventScroll: true });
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
  const focusedItem = () => props.flatItems[props.focusIndex] ?? props.flatItems[0];
  const focusedCopy = () => {
    const item = focusedItem();
    return item ? componentCopy(item.typeId, props.locale, item) : null;
  };

  return (
    <div
      ref={(element) => {
        palette = element;
      }}
      class="flex min-h-0 flex-1 flex-col"
      data-asset-palette
    >
      <Show when={props.onBrowseAllChange || props.savedPatterns}>
        <div
          class="cs-palette-modes mx-2 mb-2"
          role="group"
          aria-label={props.locale === "pt-BR" ? "Explorar peças" : "Browse parts"}
        >
          <Show when={props.onBrowseAllChange}>
            <button
              type="button"
              class="cs-palette-browse"
              aria-pressed={!savedMode() && !props.browseAll}
              onClick={() => {
                setSavedMode(false);
                props.onBrowseAllChange?.(false);
              }}
            >
              {props.locale === "pt-BR" ? "Essenciais" : "Essentials"}
            </button>
            <button
              type="button"
              class="cs-palette-browse"
              aria-pressed={!savedMode() && !!props.browseAll}
              onClick={() => {
                setSavedMode(false);
                props.onBrowseAllChange?.(true);
              }}
            >
              {props.locale === "pt-BR" ? "Todas as peças" : "All parts"}
            </button>
          </Show>
          <Show when={props.savedPatterns}>
            <button
              type="button"
              class="cs-palette-browse"
              aria-pressed={savedMode()}
              data-saved-patterns-mode
              onClick={() => setSavedMode(true)}
            >
              {savedPatternCopy(props.locale).mode}
            </button>
          </Show>
        </div>
      </Show>
      <Show
        when={savedMode() && props.savedPatterns}
        fallback={
          <>
            <AssetPaletteSearch
              locale={props.locale}
              query={props.query}
              focusIndex={props.focusIndex}
              flatItems={props.flatItems}
              browsing={keyboardBrowsing() || !!props.query.trim()}
              {...((props.query.trim() || keyboardBrowsing()) && focusedItem()
                ? { descriptionId }
                : {})}
              onQueryChange={(query) => {
                setKeyboardBrowsing(false);
                setFocusedType(null);
                props.onQueryChange(query);
              }}
              onClearSearch={clearSearch}
              onFocusChange={focusItem}
              onChooseFocused={chooseFocused}
            />
            <p
              id={actionId}
              class="mx-2 mb-1 rounded-md border border-border/70 bg-muted/35 px-2 py-1.5 text-xs leading-snug text-muted-foreground"
              data-palette-action
              aria-live="polite"
            >
              {action()}
            </p>
            <Show when={props.query.trim() || keyboardBrowsing() ? focusedCopy() : null}>
              {(copy) => (
                <div
                  id={descriptionId}
                  class="mx-2 mb-2 px-2 text-xs leading-snug"
                  role="status"
                  aria-live="polite"
                  data-palette-focus-hint
                >
                  <p class="font-medium text-foreground">
                    {t("palette.keyboardChoice", props.locale).replace("{name}", copy().name)}
                  </p>
                  <p class="mt-0.5 text-muted-foreground">{copy().description}</p>
                  <p class="mt-1 text-muted-foreground" data-palette-port-summary>
                    {focusedItem() ? palettePartSummary(focusedItem()!, props.locale) : ""}
                  </p>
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
                actionId={actionId}
                onFocusChange={(index) => focusItem(index)}
                onNavigate={(index) => focusItem(index, true)}
                onGroupCollapsedChange={props.onGroupCollapsedChange}
                onChoose={props.onChoose}
                onClearSearch={clearSearch}
                {...(props.onDrop ? { onDrop: props.onDrop } : {})}
              />
            </div>
          </>
        }
      >
        {(ports) => <SavedPatternsPanel locale={props.locale} {...ports()} />}
      </Show>
    </div>
  );
}
